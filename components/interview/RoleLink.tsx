"use client";

import { SELECT_ROLE_EVENT } from "./roleMeta";

/**
 * Hero "popular role" card. A real link (works without JS and for crawlers),
 * but on click it switches the question bank in place and scrolls to it, so
 * the server-rendered page never needs to re-render.
 */
export default function RoleLink({ roleId, className, children }: { roleId: string; className?: string; children: React.ReactNode }) {
  return (
    <a
      href={`/interview-prep?role=${roleId}#questions`}
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // let "open in new tab" work
        e.preventDefault();
        window.dispatchEvent(new CustomEvent(SELECT_ROLE_EVENT, { detail: roleId }));
        document.getElementById("questions")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }}
    >
      {children}
    </a>
  );
}
