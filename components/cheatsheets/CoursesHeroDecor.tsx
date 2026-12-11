import { Atom, BookOpen, Brain, Calculator, ChartColumn, CodeXml, Lightbulb, Pencil } from "lucide-react";
import { Doodle, FloatingTile as Tile } from "@/components/decor/FloatingDecor";

/**
 * Decorative study-themed layer for the Courses hero: graph-paper grid, a dashed
 * "learning path", floating icon tiles and faint formula doodles. Purely visual.
 * Render it inside the hero's max-width container (which must be `relative`).
 */
export default function CoursesHeroDecor() {
  return (
    <div className="pointer-events-none absolute inset-0 select-none" aria-hidden="true">
      {/* Learning path with milestone dots, from bottom-left up to the featured course */}
      <svg className="absolute inset-0 h-full w-full text-cyan-200/25" viewBox="0 0 1200 600" preserveAspectRatio="none" fill="none">
        <path
          d="M -20 560 C 180 520, 260 600, 420 540 S 640 420, 700 330 S 760 140, 1000 60 S 1180 20, 1240 -10"
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray="2 10"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* Formula doodles */}
      <Doodle className="left-[40%] top-[7%] hidden lg:block -rotate-6">f(x) = ax + b</Doodle>
      <Doodle className="bottom-[7%] left-[36%] hidden md:block rotate-3">a² + b² = c²</Doodle>
      <Doodle className="right-[4%] top-[3%] hidden lg:block rotate-6">π ≈ 3.14159</Doodle>
      <Doodle className="bottom-[3%] right-[6%] hidden lg:block -rotate-3">Σ xᵢ / n</Doodle>
      <Doodle className="right-6 top-4 md:hidden rotate-6">a² + b² = c²</Doodle>
      <Doodle className="-left-24 top-[12%] hidden 2xl:block -rotate-12">E = mc²</Doodle>
      <Doodle className="-right-24 bottom-[14%] hidden 2xl:block rotate-12">{"{ x => x² }"}</Doodle>

      {/* Floating tiles in the gap between the copy and the featured course (wide screens) */}
      <Tile icon={Brain} tint="text-pink-300" className="left-[49%] top-[13%] -rotate-12 hidden xl:block" delay={0} />
      <Tile icon={Lightbulb} tint="text-amber-300" glow="shadow-amber-400/20" className="left-[50%] top-[57%] rotate-6 hidden xl:block" delay={1.4} />
      <Tile icon={BookOpen} tint="text-emerald-300" className="bottom-[14%] left-[50%] -rotate-6 hidden xl:block" delay={2.6} small />

      {/* Outer margins (very wide screens) */}
      <Tile icon={Pencil} tint="text-pink-300" className="-left-20 top-[26%] rotate-12 hidden 2xl:block" delay={0.8} small />
      <Tile icon={Calculator} tint="text-violet-300" className="-left-16 bottom-[22%] -rotate-6 hidden 2xl:block" delay={2} />
      <Tile icon={Atom} tint="text-cyan-300" className="-right-16 top-[24%] -rotate-12 hidden 2xl:block" delay={1.1} />
      <Tile icon={ChartColumn} tint="text-emerald-300" className="-right-20 bottom-[30%] rotate-6 hidden 2xl:block" delay={3} small />

      {/* Tablet: a couple of tiles around the centred featured card */}
      <Tile icon={Lightbulb} tint="text-amber-300" className="bottom-[22%] left-[6%] -rotate-6 hidden sm:block lg:hidden" delay={0.5} small />
      <Tile icon={CodeXml} tint="text-cyan-300" className="bottom-[34%] right-[6%] rotate-6 hidden sm:block lg:hidden" delay={1.8} small />
    </div>
  );
}
