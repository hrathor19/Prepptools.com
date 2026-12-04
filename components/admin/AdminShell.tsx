"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  LayoutDashboard, PenSquare, BookMarked, Tag, MessageCircle,
  Receipt, Users, Star, Lightbulb, ExternalLink, LogOut, Menu, X, Plus, ChevronRight, ChevronDown,
  BarChart3, TicketPercent, CreditCard, SearchCheck, Images, UserCog, History,
} from "lucide-react";
import { ROLE_LABEL, canAccessPath, type AdminRole } from "@/lib/admin-roles";

type NavItem = { href: string; label: string; icon: React.ElementType; badge?: number };

const SEGMENT_LABELS: Record<string, string> = {
  posts: "Blog Posts",
  cheatsheets: "Courses",
  categories: "Categories",
  qa: "Q&A",
  orders: "Orders",
  users: "Users",
  reviews: "Reviews",
  suggestions: "Suggestions",
  analytics: "Analytics",
  coupons: "Coupons",
  payments: "Payments",
  seo: "SEO",
  media: "Media",
  team: "Team",
  audit: "Audit log",
  new: "New",
  edit: "Edit",
};

export default function AdminShell({ children, pendingQa, role, email }: {
  children: React.ReactNode; pendingQa: number; role: AdminRole; email: string | null;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Close the mobile drawer whenever the route changes.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setDrawerOpen(false);
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const allSections: { title: string; items: NavItem[] }[] = [
    {
      title: "Overview",
      items: [
        { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
        { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
      ],
    },
    {
      title: "Commerce",
      items: [
        { href: "/admin/orders", label: "Orders", icon: Receipt },
        { href: "/admin/payments", label: "Payments", icon: CreditCard },
        { href: "/admin/coupons", label: "Coupons", icon: TicketPercent },
        { href: "/admin/users", label: "Users", icon: Users },
      ],
    },
    {
      title: "Content",
      items: [
        { href: "/admin/posts", label: "Blog Posts", icon: PenSquare },
        { href: "/admin/cheatsheets", label: "Courses", icon: BookMarked },
        { href: "/admin/categories", label: "Categories", icon: Tag },
        { href: "/admin/media", label: "Media", icon: Images },
        { href: "/admin/seo", label: "SEO", icon: SearchCheck },
      ],
    },
    {
      title: "Community",
      items: [
        { href: "/admin/qa", label: "Q&A", icon: MessageCircle, badge: pendingQa },
        { href: "/admin/reviews", label: "Reviews", icon: Star },
        { href: "/admin/suggestions", label: "Suggestions", icon: Lightbulb },
      ],
    },
    {
      title: "Settings",
      items: [
        { href: "/admin/team", label: "Team", icon: UserCog },
        { href: "/admin/audit", label: "Audit log", icon: History },
      ],
    },
  ];
  const sections = allSections
    .map((s) => ({ ...s, items: s.items.filter((i) => canAccessPath(role, i.href)) }))
    .filter((s) => s.items.length > 0);

  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  // Breadcrumbs from the URL; skip opaque ids (uuids / numbers).
  const crumbs = pathname
    .split("/")
    .filter(Boolean)
    .slice(1)
    .reduce<{ href: string; label: string }[]>((acc, seg, i, arr) => {
      const label = SEGMENT_LABELS[seg];
      if (label) acc.push({ href: "/admin/" + arr.slice(0, i + 1).join("/"), label });
      return acc;
    }, []);

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2 px-5 border-b border-gray-100">
        <Link href="/admin" className="flex items-center gap-2">
          <Image src="/logo.png" alt="PreppTools" width={120} height={0} className="w-[120px] h-auto" priority />
        </Link>
        <span className="rounded-md bg-gray-900 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
          Admin
        </span>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6" aria-label="Admin">
        {sections.map((section) => (
          <div key={section.title}>
            <p className="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-gray-400">{section.title}</p>
            <ul className="space-y-0.5">
              {section.items.map(({ href, label, icon: Icon, badge }) => {
                const active = isActive(href);
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={active ? "page" : undefined}
                      className={`group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                        active ? "bg-blue-50 text-blue-700" : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                      }`}
                    >
                      <Icon className={`h-4 w-4 shrink-0 ${active ? "text-blue-600" : "text-gray-400 group-hover:text-gray-600"}`} />
                      <span className="flex-1">{label}</span>
                      {!!badge && (
                        <span className="min-w-5 rounded-full bg-amber-100 px-1.5 py-0.5 text-center text-[11px] font-semibold text-amber-700">
                          {badge}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-gray-100 p-3 space-y-0.5">
        <div className="mb-1 flex items-center gap-2 rounded-lg px-3 py-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs font-semibold text-gray-600">
            {(email ?? ROLE_LABEL[role])[0].toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-gray-900" title={email ?? undefined}>{email ?? "Owner"}</p>
            <p className="text-[11px] text-gray-500">{ROLE_LABEL[role]}</p>
          </div>
        </div>
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
        >
          <ExternalLink className="h-4 w-4 text-gray-400" /> View site
        </Link>
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors"
        >
          <LogOut className="h-4 w-4 text-gray-400" /> Log out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-gray-200 bg-white lg:block">{sidebar}</aside>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-gray-900/40" onClick={() => setDrawerOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-white shadow-xl">
            <button
              onClick={() => setDrawerOpen(false)}
              className="absolute right-3 top-4 rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebar}
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-gray-200 bg-white/85 px-4 backdrop-blur sm:px-6 lg:px-8">
          <button
            onClick={() => setDrawerOpen(true)}
            className="-ml-1 rounded-lg p-2 text-gray-500 hover:bg-gray-100 lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
            <Link href="/admin" className={crumbs.length ? "text-gray-500 hover:text-gray-900" : "font-semibold text-gray-900"}>
              Dashboard
            </Link>
            {crumbs.map((c, i) => (
              <span key={c.href} className="flex min-w-0 items-center gap-1.5">
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-gray-300" />
                {i === crumbs.length - 1 ? (
                  <span className="truncate font-semibold text-gray-900">{c.label}</span>
                ) : (
                  <Link href={c.href} className="truncate text-gray-500 hover:text-gray-900">{c.label}</Link>
                )}
              </span>
            ))}
          </nav>

          <div className="ml-auto">
            <CreateMenu role={role} />
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}

function CreateMenu({ role }: { role: AdminRole }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
      >
        <Plus className="h-4 w-4" /> Create
        <ChevronDown className={`h-3.5 w-3.5 opacity-80 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full mt-2 w-56 overflow-hidden rounded-xl border border-gray-200 bg-white p-1 shadow-lg">
          <MenuLink href="/admin/posts/new" icon={PenSquare} title="Blog post" desc="Write a new article" onClick={() => setOpen(false)} />
          <MenuLink href="/admin/cheatsheets/new" icon={BookMarked} title="Course" desc="Publish a course or PDF" onClick={() => setOpen(false)} />
          <MenuLink href="/admin/categories" icon={Tag} title="Category" desc="Organise courses" onClick={() => setOpen(false)} />
          {role === "admin" && (
            <MenuLink href="/admin/coupons?new=1" icon={TicketPercent} title="Coupon" desc="Discount code for checkout" onClick={() => setOpen(false)} />
          )}
        </div>
      )}
    </div>
  );
}

function MenuLink({ href, icon: Icon, title, desc, onClick }: {
  href: string; icon: React.ElementType; title: string; desc: string; onClick: () => void;
}) {
  return (
    <Link href={href} role="menuitem" onClick={onClick} className="flex items-start gap-3 rounded-lg px-3 py-2.5 hover:bg-gray-50">
      <Icon className="mt-0.5 h-4 w-4 text-gray-400" />
      <span>
        <span className="block text-sm font-medium text-gray-900">{title}</span>
        <span className="block text-xs text-gray-500">{desc}</span>
      </span>
    </Link>
  );
}
