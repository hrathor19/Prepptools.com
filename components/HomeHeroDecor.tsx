import { Palette, QrCode, Scissors, WandSparkles } from "lucide-react";
import { Doodle, FileSticker, FloatingTile } from "@/components/decor/FloatingDecor";

/**
 * Decorative tools-themed layer for the homepage hero: a dashed path, floating
 * file stickers (PDF, JPG, …), tool tiles and faint snippet doodles. Purely
 * visual. Render it inside a `relative` box the size of the hero's content area.
 */
export default function HomeHeroDecor() {
  return (
    <div className="pointer-events-none absolute inset-0 select-none" aria-hidden="true">
      <svg className="absolute inset-0 h-full w-full text-cyan-200/25" viewBox="0 0 1200 600" preserveAspectRatio="none" fill="none">
        <path
          d="M -20 590 C 160 560, 300 600, 470 520 S 560 300, 640 220 S 820 90, 1000 110 S 1160 60, 1240 20"
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray="2 10"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* Snippets from the kinds of things the tools do */}
      <Doodle className="left-[30%] top-[9%] hidden lg:block -rotate-6">{'{ "json": "valid" }'}</Doodle>
      <Doodle className="bottom-[6%] left-[30%] hidden lg:block rotate-3">1 kg ≈ 2.205 lb</Doodle>
      <Doodle className="right-[32%] top-[5%] hidden xl:block rotate-6">#3B82F6</Doodle>
      <Doodle className="bottom-[5%] right-[8%] hidden lg:block -rotate-3">25% of 80 = 20</Doodle>
      <Doodle className="-left-28 top-[10%] hidden 2xl:block -rotate-12">BMI = kg / m²</Doodle>
      <Doodle className="-right-24 bottom-[10%] hidden 2xl:block rotate-12">{"<svg />"}</Doodle>

      {/* Gap between the pitch and the tools grid (wide screens) */}
      <FloatingTile icon={Scissors} tint="text-pink-300" className="left-[39%] top-[15%] -rotate-12 hidden xl:block" delay={0} />
      <FloatingTile icon={WandSparkles} tint="text-amber-300" glow="shadow-amber-400/20" className="left-[44.5%] top-[41%] rotate-6 hidden xl:block" delay={1.5} small />
      <FloatingTile icon={Palette} tint="text-emerald-300" className="bottom-[13%] left-[44%] -rotate-6 hidden xl:block" delay={2.7} />

      {/* Outer margins (very wide screens) */}
      <FileSticker label="PDF" color="bg-rose-500" className="-left-20 top-[30%] -rotate-12 hidden 2xl:block" delay={0.6} />
      <FileSticker label="JPG" color="bg-amber-500" className="-left-14 bottom-[20%] rotate-6 hidden 2xl:block" delay={2.2} />
      <FileSticker label="DOCX" color="bg-blue-600" className="-right-16 top-[24%] rotate-12 hidden 2xl:block" delay={1.3} />
      <FloatingTile icon={QrCode} tint="text-cyan-300" className="-right-20 bottom-[26%] -rotate-6 hidden 2xl:block" delay={3.1} small />

      {/* Narrower screens: stickers in the free space beside the heading */}
      <FileSticker label="PDF" color="bg-rose-500" className="right-5 top-6 rotate-12 sm:right-[8%] sm:top-[12%] lg:hidden" delay={0.4} />
      <FileSticker label="JPG" color="bg-amber-500" className="right-[16%] top-[27%] -rotate-6 hidden sm:block lg:hidden" delay={1.9} />
      <FloatingTile icon={Scissors} tint="text-pink-300" className="right-[6%] top-[40%] rotate-6 hidden md:block lg:hidden" delay={1} small />
    </div>
  );
}
