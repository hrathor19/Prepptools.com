"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth, getAuthClient } from "@/components/AuthProvider";
import { ShoppingCart, Loader2, Eye, Tag, X } from "lucide-react";
import { track } from "@/lib/track";

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    Razorpay: any;
  }
}

type Props = {
  cheatsheetId: string;
  slug: string;
  title: string;
  price: number;
  isFree: boolean;
};

export default function BuyButton({ cheatsheetId, slug, title, price, isFree }: Props) {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [isPurchased, setIsPurchased] = useState(false);
  const [checkingPurchase, setCheckingPurchase] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Coupon
  const [couponOpen, setCouponOpen] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [couponBusy, setCouponBusy] = useState(false);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [coupon, setCoupon] = useState<{ code: string; discount: number; finalAmount: number; label: string } | null>(null);

  const rupees = (paise: number) => `₹${(paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

  const applyCoupon = async () => {
    const code = couponInput.trim();
    if (!code) return;
    setCouponBusy(true);
    setCouponError(null);
    const res = await fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cheatsheetId, code }),
    }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : {};
    setCouponBusy(false);
    if (!res) { setCouponError("Couldn't check the code. Please try again."); return; }
    if (!res.ok) { setCouponError(data.error ?? "That coupon code isn't valid."); return; }
    setCoupon(data);
    setCouponOpen(false);
  };

  const removeCoupon = () => { setCoupon(null); setCouponInput(""); setCouponError(null); };

  useEffect(() => {
    if (authLoading) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resets/loads state when auth or fetch status changes
    if (!user || isFree) { setCheckingPurchase(false); return; }

    const client = getAuthClient();
    client
      .from("purchases")
      .select("id")
      .eq("user_id", user.id)
      .eq("cheatsheet_id", cheatsheetId)
      .eq("status", "completed")
      .maybeSingle()
      .then(({ data }) => {
        setIsPurchased(!!data);
        setCheckingPurchase(false);
      });
  }, [user, authLoading, cheatsheetId, isFree]);

  const handleView = () => {
    if (!user) { router.push("/login"); return; }
    router.push(`/courses/${slug}/view`);
  };

  const handleBuy = async () => {
    if (!user) { router.push("/login"); return; }
    setLoading(true);
    setError(null);
    track("checkout_start", { ref: slug });

    try {
      const client = getAuthClient();
      const { data: { session } } = await client.auth.getSession();
      if (!session) { router.push("/login"); return; }

      const orderRes = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ cheatsheetId, couponCode: coupon?.code }),
      });
      let order: { error?: string; orderId?: string; amount?: number; currency?: string; free?: boolean };
      try {
        order = await orderRes.json();
      } catch {
        setError("Something went wrong. Please try again.");
        setLoading(false);
        return;
      }
      if (!orderRes.ok) {
        setError(order.error ?? "Failed to create order");
        // A coupon that just expired or ran out shouldn't block buying at full price.
        if (coupon && /coupon/i.test(order.error ?? "")) setCoupon(null);
        setLoading(false);
        return;
      }

      // 100%-off coupon: access is granted without a payment.
      if (order.free) {
        router.push(`/courses/${slug}/view`);
        router.refresh();
        return;
      }

      // Always load a fresh Razorpay script to avoid stale instance issues
      await new Promise<void>((resolve, reject) => {
        const existing = document.querySelector('script[src*="checkout.razorpay"]');
        if (existing) existing.remove();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        delete (window as any).Razorpay;
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = () => resolve();
        script.onerror = () => reject(new Error("Failed to load Razorpay SDK"));
        document.body.appendChild(script);
      });

      const rzp = new window.Razorpay({
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: "PreppTools",
        description: title,
        order_id: order.orderId,
        // Close checkout after 25 min — inside the 30-min coupon reservation window.
        timeout: 1500,
        prefill: { email: user.email },
        theme: { color: "#38525a" },
        handler: async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          try {
            const verifyRes = await fetch("/api/razorpay/verify", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${session.access_token}`,
              },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verify = await verifyRes.json().catch(() => ({}));
            if (verify.success) {
              router.push(`/courses/${slug}/view`);
              router.refresh();
            } else {
              setError(verify.error ?? "Payment verification failed. Please contact support.");
              setLoading(false);
            }
          } catch {
            setError("Could not verify payment. Please contact support.");
            setLoading(false);
          }
        },
        modal: {
          ondismiss: () => setLoading(false),
          // Suppress Razorpay's native alert and handle failure in-page
          escape: true,
        },
      });

      // Handle payment failure event to show in-page error instead of alert
      rzp.on("payment.failed", (response: { error: { description?: string; reason?: string } }) => {
        const msg = response?.error?.description ?? response?.error?.reason ?? "Payment failed. Please try again.";
        setError(msg);
        setLoading(false);
        rzp.close();
      });

      rzp.open();
    } catch (err) {
      console.error("BuyButton error:", err);
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  if (authLoading || checkingPurchase) {
    return <div className="h-[52px] bg-gray-100 animate-pulse" />;
  }

  if (isFree || isPurchased) {
    return (
      <button
        onClick={handleView}
        className="w-full h-[52px] flex items-center justify-center gap-2 px-6 text-white font-bold transition-colors"
        style={{ backgroundColor: "#38525a" }}>
        <Eye className="w-5 h-5" />
        {isPurchased ? "Go to course" : "View Free PDF"}
      </button>
    );
  }

  return (
    <div>
      {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
      <button
        onClick={handleBuy}
        disabled={loading}
        className="w-full h-[52px] flex items-center justify-center gap-2 px-6 text-white font-bold transition-colors disabled:opacity-60"
        style={{ backgroundColor: "#38525a" }}>
        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ShoppingCart className="w-5 h-5" />}
        {loading
          ? "Processing…"
          : coupon
            ? coupon.finalAmount === 0 ? "Get it free" : `Buy now · ${rupees(coupon.finalAmount)}`
            : `Buy now · ₹${(price / 100).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`}
      </button>

      {coupon ? (
        <div className="mt-2 flex items-center justify-between gap-2 border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm">
          <span className="flex min-w-0 items-center gap-1.5 text-emerald-800">
            <Tag className="h-3.5 w-3.5 shrink-0" />
            <span className="font-mono font-semibold">{coupon.code}</span>
            <span className="truncate">· {coupon.label}</span>
          </span>
          <span className="flex shrink-0 items-center gap-2">
            <span className="text-gray-400 line-through">{rupees(price)}</span>
            <span className="font-semibold text-emerald-800">−{rupees(coupon.discount)}</span>
            <button onClick={removeCoupon} disabled={loading} aria-label="Remove coupon" className="text-gray-400 hover:text-gray-700">
              <X className="h-4 w-4" />
            </button>
          </span>
        </div>
      ) : couponOpen ? (
        <div className="mt-2">
          <form
            onSubmit={(e) => { e.preventDefault(); applyCoupon(); }}
            className="flex gap-2"
          >
            <input
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
              placeholder="Coupon code"
              aria-label="Coupon code"
              autoFocus
              maxLength={32}
              className="min-w-0 flex-1 border border-gray-300 bg-white px-3 py-2 font-mono text-sm uppercase text-gray-900 placeholder:normal-case placeholder:font-sans focus:border-[#38525a] focus:outline-none"
            />
            <button
              type="submit"
              disabled={couponBusy || !couponInput.trim()}
              className="px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              style={{ backgroundColor: "#38525a" }}
            >
              {couponBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Apply"}
            </button>
          </form>
          {couponError && <p className="mt-1.5 text-xs text-red-500">{couponError}</p>}
        </div>
      ) : (
        <button onClick={() => setCouponOpen(true)} className="mt-2 text-xs font-medium text-gray-500 underline-offset-2 hover:text-gray-800 hover:underline">
          Have a coupon code?
        </button>
      )}
      {!user && (
        <p className="text-xs text-gray-400 mt-2 text-center">Sign in required to purchase</p>
      )}
    </div>
  );
}
