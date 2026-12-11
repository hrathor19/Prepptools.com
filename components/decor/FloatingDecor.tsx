import type { LucideIcon } from "lucide-react";

/** Building blocks for the decorative, purely visual layers in the dark page heroes. */

/** A frosted-glass icon tile that bobs gently. Position it with `className` (absolute offsets, rotation, visibility). */
export function FloatingTile({
  icon: Icon,
  tint,
  glow = "shadow-black/20",
  className,
  delay,
  small,
}: {
  icon: LucideIcon;
  tint: string;
  glow?: string;
  className: string;
  delay: number;
  small?: boolean;
}) {
  return (
    <div className={`absolute ${className}`}>
      <div
        className={`animate-study-float rounded-2xl bg-white/[0.08] ring-1 ring-white/15 shadow-xl backdrop-blur-md ${glow} ${small ? "p-2.5" : "p-3.5"}`}
        style={{ animationDelay: `-${delay}s` }}
      >
        <Icon className={`${tint} ${small ? "h-5 w-5" : "h-7 w-7"}`} strokeWidth={1.75} />
      </div>
    </div>
  );
}

/** A file "sticker" (page with a folded corner and a coloured type label), e.g. PDF, JPG. */
export function FileSticker({
  label,
  color,
  className,
  delay,
}: {
  label: string;
  color: string;
  className: string;
  delay: number;
}) {
  return (
    <div className={`absolute ${className}`}>
      <div className="animate-study-float relative h-14 w-11 drop-shadow-xl" style={{ animationDelay: `-${delay}s` }}>
        <div className="absolute inset-0 rounded-md bg-white/90 [clip-path:polygon(0_0,68%_0,100%_24%,100%_100%,0_100%)]" />
        <div className="absolute right-0 top-0 h-[24%] w-[32%] rounded-bl-md bg-slate-300" />
        <div className="absolute left-2 right-3 top-3 space-y-1">
          <div className="h-0.5 rounded bg-slate-300" />
          <div className="h-0.5 w-2/3 rounded bg-slate-300" />
        </div>
        <span className={`absolute -left-1.5 bottom-2 rounded px-1 py-px text-[9px] font-extrabold tracking-wide text-white shadow ${color}`}>
          {label}
        </span>
      </div>
    </div>
  );
}

/** Faint handwritten-style text (formulas, snippets) scattered in the background. */
export function Doodle({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <span className={`absolute whitespace-nowrap font-mono text-sm italic tracking-wide text-blue-100/[0.18] ${className}`}>
      {children}
    </span>
  );
}

/** Hand-drawn highlighter underline that draws itself in. Place inside a `relative inline-block` span. */
export function Squiggle({ className = "text-amber-300/90" }: { className?: string }) {
  return (
    <svg className={`absolute -bottom-2 left-0 h-3 w-full ${className}`} viewBox="0 0 200 12" preserveAspectRatio="none" fill="none" aria-hidden="true">
      <path className="animate-squiggle" pathLength="1" d="M3 8.5 C 35 3, 70 11, 102 6.5 S 165 3, 197 7" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}
