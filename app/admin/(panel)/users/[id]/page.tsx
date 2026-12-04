import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, Mail, Phone, CalendarDays, LogIn, ShieldCheck } from "lucide-react";
import { getAuthUser, requireAdminPage, userLabel } from "@/lib/admin-users";
import { isRefundable, razorpayPaymentUrl } from "@/lib/admin-commerce";
import RefundButton from "@/components/admin/RefundButton";
import { getAdminClient } from "@/lib/supabase";
import { fmtDate, inr, requestNow, timeAgo } from "@/lib/admin-format";
import { Avatar, Badge, Card, CardHeader, Empty, Stars } from "@/components/admin/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "User" };

type Joined = { title: string; slug: string } | { title: string; slug: string }[] | null;
const course = (c: Joined) => (Array.isArray(c) ? c[0] : c) ?? { title: "Deleted course", slug: "" };

export default async function UserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const { id } = await params;
  const user = await getAuthUser(id);
  if (!user) notFound();
  const now = requestNow();
  const admin = getAdminClient();

  const [purchasesRes, wishlistRes, ratingsRes, profileRes, coursesRes] = await Promise.all([
    admin.from("purchases").select("*, cheatsheets(title, slug)").eq("user_id", id).order("created_at", { ascending: false }),
    admin.from("course_wishlists").select("id, created_at, cheatsheet_id").eq("user_id", id).order("created_at", { ascending: false }),
    admin.from("course_ratings").select("*").eq("user_id", id),
    admin.from("profiles").select("phone").eq("user_id", id).maybeSingle(),
    admin.from("cheatsheets").select("id, title"),
  ]);
  const titleById = new Map(((coursesRes.data ?? []) as { id: string; title: string }[]).map((c) => [c.id, c.title]));
  const titleOf = (cid: string) => titleById.get(cid) ?? "Deleted course";

  type P = { id: string; amount: number; refunded_amount?: number | null; status: string; created_at: string; razorpay_payment_id: string | null; cheatsheets: Joined };
  type W = { id: string; created_at: string; cheatsheet_id: string };
  type R = { rating: number; cheatsheet_id: string };
  // amount = net of partial refunds, matching revenue elsewhere.
  const purchases = ((purchasesRes.data ?? []) as unknown as P[]).map((p) => ({
    ...p, refunded: p.refunded_amount ?? 0, amount: Math.max(0, (p.amount ?? 0) - (p.refunded_amount ?? 0)),
  }));
  const wishlist = (wishlistRes.data ?? []) as unknown as W[];
  const ratings = (ratingsRes.data ?? []) as unknown as R[];
  const phone = (profileRes.data as { phone?: string | null } | null)?.phone ?? null;

  const paid = purchases.filter((p) => p.status === "completed");
  const totalSpent = paid.reduce((a, p) => a + (p.amount ?? 0), 0);

  return (
    <div className="space-y-6">
      <Link href="/admin/users" className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-gray-900">
        <ArrowLeft className="h-4 w-4" /> All users
      </Link>

      {/* Profile */}
      <Card>
        <div className="flex flex-wrap items-start gap-5 p-6">
          <Avatar src={user.avatar} label={user.name || user.email} size="lg" />
          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-bold tracking-tight text-gray-900">{userLabel(user)}</h1>
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-gray-600">
              {user.email && <a href={`mailto:${user.email}`} className="inline-flex items-center gap-1.5 hover:text-blue-700"><Mail className="h-4 w-4 text-gray-400" />{user.email}</a>}
              {phone && <a href={`tel:${phone}`} className="inline-flex items-center gap-1.5 hover:text-blue-700"><Phone className="h-4 w-4 text-gray-400" />{phone}</a>}
              <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-4 w-4 text-gray-400" />Joined {fmtDate(user.createdAt)}</span>
              <span className="inline-flex items-center gap-1.5"><LogIn className="h-4 w-4 text-gray-400" />Last sign-in {timeAgo(user.lastSignInAt, now)}</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge>{user.provider[0].toUpperCase() + user.provider.slice(1)}</Badge>
              {user.emailConfirmed ? <Badge tone="success"><ShieldCheck className="h-3 w-3" />Email verified</Badge> : <Badge tone="warning">Email not verified</Badge>}
              {paid.length > 0 && <Badge tone="info">Customer</Badge>}
            </div>
          </div>
          <dl className="grid grid-cols-3 gap-6 text-right">
            <div><dt className="text-xs text-gray-500">Spent</dt><dd className="text-lg font-semibold tabular-nums text-gray-900">{inr(totalSpent)}</dd></div>
            <div><dt className="text-xs text-gray-500">Orders</dt><dd className="text-lg font-semibold tabular-nums text-gray-900">{paid.length}</dd></div>
            <div><dt className="text-xs text-gray-500">Wishlist</dt><dd className="text-lg font-semibold tabular-nums text-gray-900">{wishlist.length}</dd></div>
          </dl>
        </div>
        <div className="border-t border-gray-100 bg-gray-50/60 px-6 py-2.5 text-xs text-gray-500">
          User ID <span className="font-mono text-gray-700 select-all">{user.id}</span>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Purchases" subtitle={`${purchases.length} order${purchases.length === 1 ? "" : "s"}`} />
          {purchases.length === 0 ? <Empty text="No purchases" /> : (
            <ul className="divide-y divide-gray-100">
              {purchases.map((p) => (
                <li key={p.id} className="flex items-center gap-4 px-5 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-gray-900">{course(p.cheatsheets).title}</p>
                    <p className="text-xs text-gray-500">{fmtDate(p.created_at, true)}</p>
                  </div>
                  {p.razorpay_payment_id && (
                    <a href={razorpayPaymentUrl(p.razorpay_payment_id)} target="_blank" rel="noopener noreferrer" className="hidden items-center gap-1 font-mono text-xs text-gray-500 hover:text-blue-700 sm:inline-flex">
                      {p.razorpay_payment_id} <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  <Badge tone={p.status === "completed" ? "success" : p.status === "refunded" ? "neutral" : "warning"} dot>{p.status}</Badge>
                  <span className="w-20 text-right text-sm font-semibold tabular-nums text-gray-900">{inr(p.amount)}</span>
                  {isRefundable(p) && <RefundButton purchaseId={p.id} amount={p.amount} course={course(p.cheatsheets).title} />}
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Wishlist" />
            {wishlist.length === 0 ? <Empty text="Nothing saved" /> : (
              <ul className="divide-y divide-gray-100">
                {wishlist.map((w) => (
                  <li key={w.id} className="px-5 py-3">
                    <p className="truncate text-sm text-gray-900">{titleOf(w.cheatsheet_id)}</p>
                    <p className="text-xs text-gray-500">Saved {timeAgo(w.created_at, now)}</p>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card>
            <CardHeader title="Ratings given" />
            {ratings.length === 0 ? <Empty text="No ratings" /> : (
              <ul className="divide-y divide-gray-100">
                {ratings.map((r) => (
                  <li key={r.cheatsheet_id} className="flex items-center justify-between gap-3 px-5 py-3">
                    <p className="min-w-0 truncate text-sm text-gray-900">{titleOf(r.cheatsheet_id)}</p>
                    <Stars value={r.rating} />
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
