import { Atom, BookOpen, Brain, Lightbulb, Pencil } from "lucide-react";
import { Doodle, FloatingTile } from "@/components/decor/FloatingDecor";

/**
 * Decorative study-themed layer for a course page hero. Purely visual.
 * Render it inside the hero's max-width container (which must be `relative`).
 * The right ~370px is where the purchase card overlaps the hero on desktop,
 * so only the top of that area is used.
 */
export default function CourseDetailHeroDecor() {
  return (
    <div className="pointer-events-none absolute inset-0 select-none" aria-hidden="true">
      <svg className="absolute inset-0 h-full w-full text-cyan-200/20" viewBox="0 0 1200 400" preserveAspectRatio="none" fill="none">
        <path
          d="M -20 380 C 200 360, 380 400, 560 330 S 760 140, 900 90 S 1120 40, 1240 10"
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray="2 10"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <Doodle className="right-[4%] top-[8%] hidden lg:block rotate-6">a² + b² = c²</Doodle>
      <Doodle className="bottom-[6%] left-[46%] hidden xl:block -rotate-3">f(x) = ax + b</Doodle>
      <Doodle className="right-4 top-4 lg:hidden rotate-6">π ≈ 3.14159</Doodle>
      <Doodle className="-left-24 top-[30%] hidden 2xl:block -rotate-12">E = mc²</Doodle>

      {/* Between the text and the purchase card */}
      <FloatingTile icon={Lightbulb} tint="text-amber-300" glow="shadow-amber-400/20" className="left-[62%] top-[56%] rotate-6 hidden xl:block" delay={0.6} />
      <FloatingTile icon={Brain} tint="text-pink-300" className="bottom-[8%] left-[67%] -rotate-6 hidden xl:block" delay={2.2} small />

      {/* Above the purchase card */}
      <FloatingTile icon={Atom} tint="text-cyan-300" className="right-[20%] top-[7%] -rotate-12 hidden lg:block" delay={1.3} small />

      {/* Outer margins (very wide screens) */}
      <FloatingTile icon={Pencil} tint="text-emerald-300" className="-left-20 top-[58%] rotate-12 hidden 2xl:block" delay={0.2} small />
      <FloatingTile icon={BookOpen} tint="text-sky-300" className="-right-20 top-[16%] rotate-6 hidden 2xl:block" delay={2.8} />
    </div>
  );
}
