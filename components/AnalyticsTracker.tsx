"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { track } from "@/lib/track";

/** Sends one page-view beacon per client-side navigation. */
export default function AnalyticsTracker() {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname) track("view", { path: pathname });
  }, [pathname]);
  return null;
}
