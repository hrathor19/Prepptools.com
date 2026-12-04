import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import { getAdminClient } from "@/lib/supabase";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "crypto";
import { applyCoupon, claimCoupon, redeemCoupon, releaseCoupon, type AppliedCoupon } from "@/lib/coupons-server";

export async function POST(request: NextRequest) {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    return NextResponse.json({ error: "Razorpay keys not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to .env.local" }, { status: 500 });
  }

  const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID.trim(),
    key_secret: process.env.RAZORPAY_KEY_SECRET.trim(),
  });
  const authHeader = request.headers.get("authorization");
  const token = authHeader?.replace("Bearer ", "");
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
  const { data: { user }, error: authError } = await userClient.auth.getUser(token);
  if (authError || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let cheatsheetId: string;
  let couponCode: unknown;
  try {
    ({ cheatsheetId, couponCode } = await request.json());
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
  if (!cheatsheetId) return NextResponse.json({ error: "Missing cheatsheetId" }, { status: 400 });

  const admin = getAdminClient();

  const { data: sheet, error } = await admin
    .from("cheatsheets")
    .select("id, title, price, is_free")
    .eq("id", cheatsheetId)
    .eq("is_published", true)
    .single();

  if (error || !sheet) return NextResponse.json({ error: "Course not found" }, { status: 404 });
  if (sheet.is_free) return NextResponse.json({ error: "This course is free" }, { status: 400 });

  const amount = Number(sheet.price);
  if (!amount || amount < 100) {
    return NextResponse.json({ error: "This course is not available for purchase right now." }, { status: 400 });
  }

  const { data: existing } = await admin
    .from("purchases")
    .select("id")
    .eq("user_id", user.id)
    .eq("cheatsheet_id", cheatsheetId)
    .eq("status", "completed")
    .maybeSingle();

  if (existing) return NextResponse.json({ error: "Already purchased" }, { status: 400 });

  // Coupons are always re-validated here; the client only sends the code.
  let coupon: AppliedCoupon | null = null;
  if (couponCode) {
    const res = await applyCoupon(admin, couponCode, String(sheet.id), amount);
    if (!res.ok) return NextResponse.json({ error: res.error }, { status: 400 });
    coupon = res.coupon;
  }

  // Reserve one use so simultaneous buyers can't push past max_uses.
  let reservationId: string | null = null;
  if (coupon) {
    const claim = await claimCoupon(admin, coupon.code, user.id);
    if (!claim.ok) return NextResponse.json({ error: claim.error }, { status: 400 });
    reservationId = claim.reservationId;
  }

  // 100%-off coupon: nothing to charge, so grant access directly.
  if (coupon && coupon.finalAmount === 0) {
    const row = {
      user_id: user.id,
      cheatsheet_id: cheatsheetId,
      razorpay_order_id: `free_${randomUUID()}`,
      razorpay_payment_id: null,
      amount: 0,
      status: "completed",
      coupon_code: coupon.code,
      discount_amount: coupon.discount,
    };
    let { error: insErr } = await admin.from("purchases").insert(row);
    if (insErr?.code === "23505") {
      // Earlier refunded purchase with a unique (user, course) constraint: reactivate it.
      ({ error: insErr } = await admin.from("purchases")
        .update({ ...row, created_at: new Date().toISOString(), refunded_at: null, refund_id: null })
        .eq("user_id", user.id).eq("cheatsheet_id", cheatsheetId));
    }
    if (insErr) {
      if (reservationId) await releaseCoupon(admin, reservationId);
      console.error("Free coupon purchase failed:", insErr.message);
      return NextResponse.json({ error: "Could not apply coupon. Please try again." }, { status: 500 });
    }
    await redeemCoupon(admin, coupon.code, reservationId ?? undefined);
    return NextResponse.json({ free: true });
  }

  const chargeAmount = coupon ? coupon.finalAmount : amount;

  let order;
  try {
    order = await razorpay.orders.create({
      amount: chargeAmount,
      currency: "INR",
      receipt: `cs_${Date.now()}`,
      notes: {
        cheatsheetId: String(cheatsheetId),
        userId: String(user.id),
        title: String(sheet.title ?? ""),
        ...(coupon ? { couponCode: coupon.code, discount: String(coupon.discount), couponReservation: reservationId ?? "" } : {}),
      },
    });
  } catch (err: unknown) {
    if (reservationId) await releaseCoupon(admin, reservationId);
    const rzpErr = err as { statusCode?: number; error?: { description?: string } };
    const detail = rzpErr?.error?.description ?? (err instanceof Error ? err.message : String(err));
    console.error("Razorpay order creation failed:", detail, err);
    return NextResponse.json(
      { error: `Payment gateway error: ${detail}` },
      { status: 502 }
    );
  }

  return NextResponse.json({ orderId: order.id, amount: chargeAmount, currency: "INR", name: sheet.title });
}
