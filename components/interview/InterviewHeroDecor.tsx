import { Award, Briefcase, Handshake, MessagesSquare, Mic, Target, UserCheck } from "lucide-react";
import { Doodle, FloatingTile } from "@/components/decor/FloatingDecor";

/**
 * Decorative interview-themed layer for the Interview Prep hero: a dashed path,
 * floating tiles (handshake, mic, briefcase, …) and faint interview-question
 * doodles. Purely visual. Render it inside the hero's `relative` container.
 */
export default function InterviewHeroDecor() {
  return (
    <div className="pointer-events-none absolute inset-0 select-none" aria-hidden="true">
      <svg className="absolute inset-0 h-full w-full text-cyan-200/25" viewBox="0 0 1200 600" preserveAspectRatio="none" fill="none">
        <path
          d="M -20 580 C 200 560, 330 600, 470 500 S 560 260, 660 180 S 860 80, 1020 100 S 1170 50, 1240 10"
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray="2 10"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* Questions every candidate hears */}
      <Doodle className="left-[36%] top-[3%] hidden lg:block -rotate-3">&ldquo;Tell me about yourself&hellip;&rdquo;</Doodle>
      <Doodle className="bottom-[4%] left-[24%] hidden lg:block rotate-2">S · T · A · R</Doodle>
      <Doodle className="bottom-[4%] right-[6%] hidden lg:block -rotate-3">&ldquo;Why this role?&rdquo;</Doodle>
      <Doodle className="-left-36 top-[5%] hidden 2xl:block -rotate-12">&ldquo;Your biggest strength?&rdquo;</Doodle>
      <Doodle className="right-5 top-3 md:hidden rotate-3">S · T · A · R</Doodle>

      {/* Gap between the pitch and the roles grid (wide screens) */}
      <FloatingTile icon={Handshake} tint="text-amber-300" glow="shadow-amber-400/20" className="left-[42%] top-[9%] -rotate-12 hidden xl:block" delay={0} />
      <FloatingTile icon={Mic} tint="text-pink-300" className="left-[44%] top-[66%] rotate-6 hidden xl:block" delay={1.6} small />
      <FloatingTile icon={Target} tint="text-emerald-300" className="bottom-[12%] left-[47%] -rotate-6 hidden xl:block" delay={2.8} small />

      {/* Outer margins (very wide screens) */}
      <FloatingTile icon={Briefcase} tint="text-sky-300" className="-left-20 top-[34%] rotate-12 hidden 2xl:block" delay={0.7} />
      <FloatingTile icon={UserCheck} tint="text-emerald-300" className="-left-14 bottom-[22%] -rotate-6 hidden 2xl:block" delay={2.2} small />
      <FloatingTile icon={Award} tint="text-amber-300" className="-right-16 top-[30%] -rotate-12 hidden 2xl:block" delay={1.2} />
      <FloatingTile icon={MessagesSquare} tint="text-cyan-300" className="-right-20 bottom-[24%] rotate-6 hidden 2xl:block" delay={3} small />

      {/* Tablet: free space beside the heading */}
      <FloatingTile icon={Handshake} tint="text-amber-300" className="right-[6%] top-[5%] rotate-12 hidden md:block lg:hidden" delay={0.4} />
      <FloatingTile icon={Mic} tint="text-pink-300" className="right-[14%] top-[17%] -rotate-6 hidden md:block lg:hidden" delay={1.8} small />
    </div>
  );
}
