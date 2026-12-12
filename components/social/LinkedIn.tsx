import { ArrowUpRight } from "lucide-react";
import { LINKEDIN_URL } from "@/lib/social";

/** LinkedIn "in" logo (lucide-react no longer ships brand icons). */
export function LinkedInIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}

const linkProps = { href: LINKEDIN_URL, target: "_blank", rel: "noopener noreferrer" } as const;

/** Compact "Follow on LinkedIn" button (footer). */
export function LinkedInFollowButton() {
  return (
    <a
      {...linkProps}
      className="inline-flex items-center gap-2 rounded-lg bg-[#0A66C2] px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#004182]"
    >
      <LinkedInIcon className="h-4 w-4" />
      Follow on LinkedIn
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

/** Small round icon link (footer bottom bar). */
export function LinkedInIconLink() {
  return (
    <a
      {...linkProps}
      aria-label="PreppTools on LinkedIn (opens in a new tab)"
      className="flex h-8 w-8 items-center justify-center rounded-full text-gray-400 transition hover:bg-[#0A66C2]/10 hover:text-[#0A66C2] dark:text-gray-500 dark:hover:text-[#70B5F9]"
    >
      <LinkedInIcon className="h-4 w-4" />
    </a>
  );
}

/** Call-to-action card for the end of blog posts and the About page. */
export function LinkedInFollowCard({
  title = "Follow PreppTools on LinkedIn",
  body = "Get new free tools, guides and career tips in your feed as soon as we publish them.",
}: {
  title?: string;
  body?: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#0A66C2]/20 bg-gradient-to-br from-[#0A66C2]/[0.06] to-sky-50 p-5 sm:p-6 dark:border-[#70B5F9]/20 dark:from-[#0A66C2]/15 dark:to-gray-900">
      <div className="pointer-events-none absolute -right-6 -top-6 text-[#0A66C2]/[0.07] dark:text-[#70B5F9]/[0.08]" aria-hidden="true">
        <LinkedInIcon className="h-32 w-32" />
      </div>
      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#0A66C2] text-white shadow-lg shadow-[#0A66C2]/25">
          <LinkedInIcon className="h-6 w-6" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-bold text-gray-900 dark:text-white">{title}</p>
          <p className="mt-0.5 text-sm leading-relaxed text-gray-600 dark:text-gray-400">{body}</p>
        </div>
        <a
          {...linkProps}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#0A66C2] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#004182]"
        >
          Follow
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only">PreppTools on LinkedIn (opens in a new tab)</span>
        </a>
      </div>
    </div>
  );
}
