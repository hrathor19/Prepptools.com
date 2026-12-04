"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { A4, type TemplateMeta } from "./templates";
import type { ResumeData } from "@/lib/resume/types";

/**
 * A resume page scaled to fit its container's width. Used for gallery
 * thumbnails (onePage) and the editor's live preview (with page-break guides).
 */
export function ResumeSheet({ template, data, accent, onePage = false, className = "" }: {
  template: TemplateMeta; data: ResumeData; accent: string; onePage?: boolean; className?: string;
}) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const [height, setHeight] = useState(A4.height);

  useEffect(() => {
    const o = outer.current;
    const i = inner.current;
    if (!o || !i) return;
    const ro = new ResizeObserver(() => {
      setScale(o.clientWidth / A4.width);
      setHeight(Math.max(A4.height, i.scrollHeight));
    });
    ro.observe(o);
    ro.observe(i);
    return () => ro.disconnect();
  }, []);

  const shownHeight = onePage ? A4.height : height;
  const pages = Math.ceil(height / A4.height);
  const T = template.Component;

  return (
    <div ref={outer} className={className} style={{ height: shownHeight * scale, position: "relative", overflow: "hidden" }}>
      <div
        ref={inner}
        aria-hidden={onePage || undefined}
        style={{ width: A4.width, transform: `scale(${scale})`, transformOrigin: "top left", visibility: scale ? "visible" : "hidden" }}
      >
        <T data={data} accent={accent} />
      </div>
      {!onePage && Array.from({ length: pages - 1 }, (_, n) => (
        <div
          key={n}
          className="pointer-events-none absolute inset-x-0 border-t-2 border-dashed border-rose-300"
          style={{ top: (n + 1) * A4.height * scale }}
        >
          <span className="absolute right-2 -top-5 rounded bg-rose-50 px-1.5 text-[10px] font-semibold text-rose-500">Page {n + 2}</span>
        </div>
      ))}
    </div>
  );
}

/**
 * An unscaled copy of the resume rendered straight into <body>, hidden on
 * screen. window.print() shows only this element (see globals.css), so the PDF
 * is vector text that matches the preview exactly and stays ATS-readable.
 */
export function PrintRoot({ template, data, accent }: { template: TemplateMeta; data: ResumeData; accent: string }) {
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- portals need document.body, which exists only after mount
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  const T = template.Component;
  return createPortal(<div id="resume-print-root"><T data={data} accent={accent} /></div>, document.body);
}

/** Opens the browser print dialog for the PrintRoot, suggesting a file name. */
export function printResume(fileTitle: string) {
  const previous = document.title;
  document.title = fileTitle; // Chrome and Edge use the title as the PDF file name
  const restore = () => {
    document.title = previous;
    window.removeEventListener("afterprint", restore);
  };
  window.addEventListener("afterprint", restore);
  window.print();
  setTimeout(restore, 60_000);
}
