import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Info, ArrowRight, CheckCircle2 } from "lucide-react";
import { EXAM_SPECS, type DocSpec } from "@/components/tools/shared/examSpecs";

const URL = "https://www.prepptools.com/exam-photo-size";

export const metadata: Metadata = {
  title: "Photo & Signature Size for Government Exams (2026) — SSC, UPSC, IBPS",
  description: "Photo and signature size in pixels and KB for SSC, UPSC, IBPS, SBI, RRB, NEET, JEE and state PSC forms, with a free tool to resize yours to the exact requirement.",
  alternates: { canonical: URL },
  openGraph: {
    title: "Photo & Signature Size for Government Exams (2026)",
    description: "Pixel and KB requirements for SSC, UPSC, IBPS, SBI, RRB, NEET and JEE uploads — plus a free resizer.",
    url: URL,
    type: "article",
  },
};

/** Exam id → its preset page of the resizer tool. */
const TOOL_LINK: Record<string, string> = {
  ssc: "/tools/ssc-photo-signature-resizer",
  upsc: "/tools/upsc-photo-signature-resizer",
  ibps: "/tools/ibps-photo-signature-resizer",
  rrb: "/tools/rrb-photo-signature-resizer",
  nta: "/tools/neet-jee-photo-signature-resizer",
  psc: "/tools/exam-photo-signature-resizer",
};

const px = (d: DocSpec) => `${d.width} × ${d.height} px${d.exactPixels ? "" : " (recommended)"}`;

const FAQS = [
  { q: "What is the standard passport-size photo for Indian exam forms?", a: "Most forms want a recent colour photo about 3.5 × 4.5 cm on a light background, saved as JPG. The pixel size and KB range differ by exam — see the table for yours." },
  { q: "Why is my photo rejected even though it looks fine?", a: "Portals check the file size in KB, the pixel dimensions and the format automatically. Being even 1 KB over the limit or a few pixels off causes a rejection." },
  { q: "Is 1 KB 1000 bytes or 1024 bytes?", a: "Portals differ. To be safe, our resizer aims slightly under the maximum so the file passes either way." },
  { q: "How should I scan my signature?", a: "Sign in black ink on plain white paper, photograph it from directly above in good light, and crop tightly. Don't sign in capital letters unless the notification allows it." },
  { q: "Are these requirements official?", a: "They summarise recent notifications, but commissions change their rules. The official notification for your exam always takes priority." },
];

export default function ExamPhotoSizePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <nav className="flex items-center gap-1.5 text-sm text-gray-400 mb-6">
        <Link href="/" className="hover:text-gray-600 dark:hover:text-gray-300">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/tools?category=image" className="hover:text-gray-600 dark:hover:text-gray-300">Image Tools</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-gray-600 dark:text-gray-300 font-medium">Exam photo size</span>
      </nav>

      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Photo &amp; Signature Size for Government Exams (2026)</h1>
      <p className="text-gray-500 dark:text-gray-400 mt-2 leading-relaxed">
        The pixel size, file size (KB) and format each exam portal expects for your photograph and signature — and a free tool that resizes yours to match, right in your browser.
      </p>

      <div className="flex items-start gap-2 mt-5 rounded-xl border border-amber-200 bg-amber-50 dark:bg-amber-900/20 dark:border-amber-800 px-4 py-3 text-sm text-amber-900 dark:text-amber-200">
        <Info className="w-4 h-4 mt-0.5 shrink-0" />
        <p>These values summarise recent notifications and are a guide, not a substitute for the rules. <strong>Always check the official notification for your exam</strong> — limits change from year to year.</p>
      </div>

      <Link href="/tools/exam-photo-signature-resizer"
        className="mt-6 flex items-center justify-between gap-3 rounded-2xl bg-violet-600 hover:bg-violet-700 text-white px-5 py-4 transition-colors">
        <span>
          <span className="block font-semibold">Resize your photo &amp; signature now</span>
          <span className="block text-sm text-violet-100">Exact pixels, KB range and pass/fail checks — free, nothing uploaded</span>
        </span>
        <ArrowRight className="w-5 h-5 shrink-0" />
      </Link>

      <div className="mt-10 space-y-8">
        {EXAM_SPECS.map((exam) => (
          <section key={exam.id} id={exam.id} className="scroll-mt-20">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">{exam.name} photo &amp; signature size</h2>
              <Link href={TOOL_LINK[exam.id] ?? "/tools/exam-photo-signature-resizer"} className="inline-flex items-center gap-1 text-sm font-medium text-violet-600 hover:text-violet-700 dark:text-violet-400">
                Resize for {exam.name} <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">{exam.covers}</p>
            <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
                  <tr>
                    <th scope="col" className="px-4 py-2.5 font-semibold">Document</th>
                    <th scope="col" className="px-4 py-2.5 font-semibold">Dimensions</th>
                    <th scope="col" className="px-4 py-2.5 font-semibold">File size</th>
                    <th scope="col" className="px-4 py-2.5 font-semibold">Format</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {Object.values(exam.docs).map((d) => (
                    <tr key={d.label} className="bg-white dark:bg-gray-900">
                      <th scope="row" className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100">
                        {d.label}
                        {d.note && <span className="block text-xs font-normal text-gray-500 dark:text-gray-400 mt-0.5">{d.note}</span>}
                      </th>
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300 whitespace-nowrap">{px(d)}</td>
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300 whitespace-nowrap">{d.minKB}–{d.maxKB} KB</td>
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">JPG / JPEG</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2"><span className="font-medium">Photo background:</span> {exam.background}</p>
            {exam.notes?.map((n) => <p key={n} className="text-sm text-gray-500 dark:text-gray-400 mt-1">{n}</p>)}
          </section>
        ))}
      </div>

      <section className="mt-12 rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 p-6">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">Photo checklist that avoids most rejections</h2>
        <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
          {[
            "Recent colour photo, face straight to the camera, eyes open, neutral expression.",
            "Plain light or white background with no shadows behind you.",
            "Face covers most of the frame; no cap, dark glasses or filters (religious headwear is usually allowed if the face is visible).",
            "Signature in black ink on white paper, cropped tightly, in your normal handwriting.",
            "Saved as JPG at exactly the size the notification asks for.",
          ].map((t) => (
            <li key={t} className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 shrink-0" />{t}</li>
          ))}
        </ul>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
          Need a printed photo too? Use the <Link href="/tools/passport-photo-maker" className="text-violet-600 hover:underline dark:text-violet-400">Passport Photo Maker</Link> to create a 4 × 6 print sheet, or <Link href="/tools/background-remover" className="text-violet-600 hover:underline dark:text-violet-400">remove the background</Link> from an existing photo.
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Frequently asked questions</h2>
        <div className="space-y-3">
          {FAQS.map((f) => (
            <details key={f.q} className="group bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
              <summary className="px-5 py-4 cursor-pointer list-none font-medium text-sm text-gray-800 dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-700/50">{f.q}</summary>
              <div className="px-5 pb-4 pt-3 text-sm text-gray-600 dark:text-gray-300 border-t border-gray-100 dark:border-gray-700">{f.a}</div>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
