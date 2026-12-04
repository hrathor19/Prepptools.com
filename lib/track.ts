"use client";

// Client-side, privacy-friendly analytics beacon. No cookies, no IP stored,
// no user id: just a random per-tab session id. Respects Do Not Track.

export type TrackType = "view" | "search" | "checkout_start" | "tool_error";

const SID_KEY = "pt_sid";

function sessionId(): string {
  try {
    let sid = sessionStorage.getItem(SID_KEY);
    if (!sid) {
      sid = crypto.randomUUID();
      sessionStorage.setItem(SID_KEY, sid);
    }
    return sid;
  } catch {
    return "anon";
  }
}

export function track(type: TrackType, data: { path?: string; ref?: string; results?: number } = {}) {
  if (typeof window === "undefined") return;
  if (navigator.doNotTrack === "1") return;
  const body = JSON.stringify({
    type,
    path: data.path ?? window.location.pathname,
    ref: data.ref,
    results: data.results,
    sid: sessionId(),
    referrer: document.referrer || undefined,
  });
  try {
    const blob = new Blob([body], { type: "application/json" });
    if (navigator.sendBeacon?.("/api/track", blob)) return;
  } catch { /* fall through */ }
  fetch("/api/track", { method: "POST", body, headers: { "Content-Type": "application/json" }, keepalive: true }).catch(() => {});
}
