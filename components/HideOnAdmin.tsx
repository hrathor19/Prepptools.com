"use client";

import { usePathname } from "next/navigation";

/** Renders its children everywhere except /admin routes, which have their own shell. */
export default function HideOnAdmin({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;
  return <>{children}</>;
}
