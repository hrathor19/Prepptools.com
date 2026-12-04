// Shared, server-safe building blocks for admin pages.
import Link from "next/link";
import { ArrowUpRight, ArrowDownRight, ChevronRight, ChevronLeft, Star } from "lucide-react";

const surface = "rounded-xl border border-gray-200 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]";

export function PageHeader({ title, description, children }: { title: string; description?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">{title}</h1>
        {description && <p className="mt-1 text-sm text-gray-500">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`overflow-hidden ${surface} ${className}`}>{children}</section>;
}

export function CardHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-gray-100 px-5 py-4">
      <div>
        <h2 className="text-sm font-semibold text-gray-900">{title}</h2>
        {subtitle && <p className="mt-0.5 text-xs text-gray-500">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

export function Empty({ text, hint }: { text: string; hint?: string }) {
  return (
    <div className="px-5 py-12 text-center">
      <p className="text-sm font-medium text-gray-500">{text}</p>
      {hint && <p className="mt-1 text-xs text-gray-400">{hint}</p>}
    </div>
  );
}

export function ViewAll({ href, label = "View all" }: { href: string; label?: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-0.5 text-xs font-medium text-blue-600 hover:text-blue-700">
      {label} <ChevronRight className="h-3.5 w-3.5" />
    </Link>
  );
}

export function Status({ live }: { live: boolean }) {
  return <Badge tone={live ? "success" : "neutral"} dot>{live ? "Live" : "Draft"}</Badge>;
}

type Tone = "success" | "warning" | "danger" | "info" | "neutral";
const toneCls: Record<Tone, { bg: string; dot: string }> = {
  success: { bg: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500" },
  warning: { bg: "bg-amber-50 text-amber-700", dot: "bg-amber-500" },
  danger: { bg: "bg-red-50 text-red-700", dot: "bg-red-500" },
  info: { bg: "bg-blue-50 text-blue-700", dot: "bg-blue-500" },
  neutral: { bg: "bg-gray-100 text-gray-600", dot: "bg-gray-400" },
};

export function Badge({ tone = "neutral", dot, children }: { tone?: Tone; dot?: boolean; children: React.ReactNode }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ${toneCls[tone].bg}`}>
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${toneCls[tone].dot}`} />}
      {children}
    </span>
  );
}

export function StatTile({ label, period, value, delta, foot, icon: Icon, href, tone = "default" }: {
  label: string; period?: string; value: string; delta?: number | null | "new"; foot?: string;
  icon: React.ElementType; href?: string; tone?: "default" | "warning";
}) {
  const body = (
    <>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{label}</p>
          {period && <p className="text-xs text-gray-400">{period}</p>}
        </div>
        <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${tone === "warning" ? "bg-amber-50 text-amber-600" : "bg-gray-100 text-gray-500"}`}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <div className="mt-4 flex items-baseline gap-2">
        <p className="text-3xl font-semibold tracking-tight tabular-nums text-gray-900">{value}</p>
        {delta !== undefined && delta !== null && <Delta value={delta} />}
      </div>
      {foot && <p className="mt-1 text-xs text-gray-500">{foot}</p>}
    </>
  );
  return href ? (
    <Link href={href} className={`block p-5 ${surface} transition hover:border-gray-300 hover:shadow-sm`}>{body}</Link>
  ) : (
    <div className={`p-5 ${surface}`}>{body}</div>
  );
}

export function Delta({ value }: { value: number | "new" }) {
  if (value === "new") return <Badge tone="info">New</Badge>;
  const up = value >= 0;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-xs font-medium tabular-nums ${up ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}
      title="Compared with the previous 30 days"
    >
      <Icon className="h-3 w-3" aria-hidden="true" />
      {Math.abs(value)}%
      <span className="sr-only">{up ? "increase" : "decrease"} vs previous 30 days</span>
    </span>
  );
}

export function Avatar({ src, label, size = "sm" }: { src?: string | null; label: string; size?: "sm" | "lg" }) {
  const initials = label.replace(/@.*/, "").split(/[\s._-]+/).filter(Boolean).slice(0, 2).map((s) => s[0]?.toUpperCase()).join("") || "?";
  const dim = size === "lg" ? "h-14 w-14 text-lg" : "h-8 w-8 text-xs";
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element -- remote OAuth avatars from arbitrary hosts
    <img src={src} alt="" referrerPolicy="no-referrer" className={`${dim} shrink-0 rounded-full bg-gray-100 object-cover`} />
  ) : (
    <span className={`${dim} flex shrink-0 items-center justify-center rounded-full bg-gray-100 font-semibold text-gray-600`}>{initials}</span>
  );
}

export function Stars({ value, size = "sm" }: { value: number; size?: "sm" | "md" }) {
  const cls = size === "md" ? "h-4 w-4" : "h-3.5 w-3.5";
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={`${value.toFixed(1)} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={`${cls} ${value >= i - 0.25 ? "fill-amber-400 text-amber-400" : "fill-gray-200 text-gray-200"}`} aria-hidden="true" />
      ))}
    </span>
  );
}

/** Table shell with consistent header styling. */
export function Table({ head, children }: { head: { label: string; align?: "left" | "right"; className?: string }[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-gray-100 bg-gray-50/60">
          <tr>
            {head.map((h) => (
              <th key={h.label} scope="col" className={`whitespace-nowrap px-5 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500 ${h.align === "right" ? "text-right" : ""} ${h.className ?? ""}`}>
                {h.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">{children}</tbody>
      </table>
    </div>
  );
}

export function Pagination({ page, pageCount, total, perPage, hrefFor }: {
  page: number; pageCount: number; total: number; perPage: number; hrefFor: (p: number) => string;
}) {
  if (total === 0) return null;
  const from = (page - 1) * perPage + 1;
  const to = Math.min(page * perPage, total);
  const btn = "inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-700";
  return (
    <div className="flex items-center justify-between gap-3 border-t border-gray-100 px-5 py-3">
      <p className="text-xs text-gray-500">
        Showing <span className="font-medium text-gray-700">{from}–{to}</span> of <span className="font-medium text-gray-700">{total.toLocaleString("en-IN")}</span>
      </p>
      <div className="flex gap-2">
        {page > 1 ? (
          <Link href={hrefFor(page - 1)} className={`${btn} hover:bg-gray-50`}><ChevronLeft className="h-4 w-4" />Prev</Link>
        ) : (
          <span className={`${btn} opacity-40`} aria-disabled="true"><ChevronLeft className="h-4 w-4" />Prev</span>
        )}
        {page < pageCount ? (
          <Link href={hrefFor(page + 1)} className={`${btn} hover:bg-gray-50`}>Next<ChevronRight className="h-4 w-4" /></Link>
        ) : (
          <span className={`${btn} opacity-40`} aria-disabled="true">Next<ChevronRight className="h-4 w-4" /></span>
        )}
      </div>
    </div>
  );
}

/** Plain GET form — filters live in the URL, so views are shareable and work without JS. */
export function FilterBar({ action, children, resetHref, active }: { action: string; children: React.ReactNode; resetHref: string; active: boolean }) {
  return (
    <form action={action} method="get" className="flex flex-wrap items-end gap-3 border-b border-gray-100 px-5 py-4">
      {children}
      <div className="flex items-center gap-2">
        <button type="submit" className="rounded-lg bg-gray-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-gray-800">Apply</button>
        {active && <Link href={resetHref} className="rounded-lg px-3 py-2 text-sm font-medium text-gray-500 hover:bg-gray-100 hover:text-gray-700">Reset</Link>}
      </div>
    </form>
  );
}

export const inputCls =
  "h-9 rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20";

export function Field({ label, children, grow }: { label: string; children: React.ReactNode; grow?: boolean }) {
  return (
    <label className={`flex flex-col gap-1 ${grow ? "min-w-[200px] flex-1" : ""}`}>
      <span className="text-xs font-medium text-gray-500">{label}</span>
      {children}
    </label>
  );
}

/** True when a Supabase error means a table/column/function from the admin migration doesn't exist yet. */
export const isMissingSchema = (err: { message?: string; code?: string } | null | undefined) =>
  !!err && (err.code === "42P01" || err.code === "42703" || err.code === "PGRST202" || err.code === "PGRST204" || err.code === "PGRST205" ||
    /does not exist|could not find|schema cache/i.test(err.message ?? ""));

/** Shown in place of a feature whose database tables haven't been created yet. */
export function MigrationNotice({ feature }: { feature: string }) {
  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">
      <p className="font-semibold">One-time setup needed for {feature}</p>
      <p className="mt-1 text-amber-800">
        Run <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-xs">supabase/migrations/20261204000000_admin_features.sql</code> in
        Supabase → SQL Editor, then refresh this page.
      </p>
    </div>
  );
}
