import { Flame } from "lucide-react";

/** Marks tools with high everyday search demand (see isMostUsed in lib/tools-data). */
export default function MostUsedBadge({ size = "sm" }: { size?: "sm" | "md" }) {
  const cls = size === "md"
    ? "gap-1 px-2.5 py-1 text-xs"
    : "gap-0.5 px-1.5 py-0.5 text-[10px]";
  return (
    <span
      title="One of the most used and searched tools"
      className={`inline-flex shrink-0 items-center rounded-full border border-orange-200 bg-orange-50 font-semibold text-orange-700 dark:border-orange-800 dark:bg-orange-900/30 dark:text-orange-300 ${cls}`}
    >
      <Flame className={size === "md" ? "h-3.5 w-3.5" : "h-3 w-3"} aria-hidden="true" />
      Most used
    </span>
  );
}
