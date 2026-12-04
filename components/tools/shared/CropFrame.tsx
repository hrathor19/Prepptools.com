"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ZoomIn, ZoomOut, RotateCcw } from "lucide-react";

/** Source-pixel rectangle to draw from the original image. */
export type CropRect = { sx: number; sy: number; sw: number; sh: number };

type Props = {
  image: HTMLImageElement;
  /** Output aspect ratio, width / height. */
  aspect: number;
  onChange: (rect: CropRect) => void;
  /**
   * "face": head-and-shoulders guides for ID photos — an oval for the face and
   * lines for the top of the head and the chin (head ≈ 50–69% of the height).
   */
  guides?: "face" | "none";
  maxWidth?: number;
};

/**
 * Pan (drag) and zoom an image inside a fixed-aspect frame. The crop is kept
 * as a centre point in source pixels plus a zoom factor, so it survives
 * resizes of the on-screen frame.
 */
export default function CropFrame({ image, aspect, onChange, guides = "none", maxWidth = 320 }: Props) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [frameW, setFrameW] = useState(maxWidth);
  const [zoom, setZoom] = useState(1);
  const [center, setCenter] = useState({ x: image.naturalWidth / 2, y: image.naturalHeight / 2 });
  const drag = useRef<{ px: number; py: number; cx: number; cy: number } | null>(null);

  // Reset when the image or aspect changes (adjust-during-render pattern).
  const [key, setKey] = useState(`${image.src}|${aspect}`);
  if (key !== `${image.src}|${aspect}`) {
    setKey(`${image.src}|${aspect}`);
    setZoom(1);
    setCenter({ x: image.naturalWidth / 2, y: image.naturalHeight / 2 });
  }

  useEffect(() => {
    const el = frameRef.current?.parentElement;
    if (!el) return;
    const ro = new ResizeObserver(() => setFrameW(Math.min(maxWidth, el.clientWidth)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [maxWidth]);

  const frameH = frameW / aspect;
  const iw = image.naturalWidth, ih = image.naturalHeight;
  const baseScale = Math.max(frameW / iw, frameH / ih); // "cover" at zoom 1
  const scale = baseScale * zoom;
  const visW = frameW / scale, visH = frameH / scale;   // visible area in source px

  const clampCenter = useCallback((c: { x: number; y: number }, vw: number, vh: number) => ({
    x: Math.min(iw - vw / 2, Math.max(vw / 2, c.x)),
    y: Math.min(ih - vh / 2, Math.max(vh / 2, c.y)),
  }), [iw, ih]);

  const c = clampCenter(center, visW, visH);
  const rect: CropRect = { sx: c.x - visW / 2, sy: c.y - visH / 2, sw: visW, sh: visH };

  // Report the crop whenever it changes.
  const { sx, sy, sw, sh } = rect;
  useEffect(() => { onChange({ sx, sy, sw, sh }); }, [sx, sy, sw, sh, onChange]);

  function onPointerDown(e: React.PointerEvent) {
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { px: e.clientX, py: e.clientY, cx: c.x, cy: c.y };
  }
  function onPointerMove(e: React.PointerEvent) {
    if (!drag.current) return;
    const dx = (e.clientX - drag.current.px) / scale;
    const dy = (e.clientY - drag.current.py) / scale;
    setCenter(clampCenter({ x: drag.current.cx - dx, y: drag.current.cy - dy }, visW, visH));
  }
  function onPointerUp() { drag.current = null; }

  function onKeyDown(e: React.KeyboardEvent) {
    const step = 10 / scale;
    const moves: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (moves[e.key]) {
      e.preventDefault();
      setCenter(clampCenter({ x: c.x + moves[e.key][0], y: c.y + moves[e.key][1] }, visW, visH));
    } else if (e.key === "+" || e.key === "=") setZoom((z) => Math.min(5, z + 0.1));
    else if (e.key === "-") setZoom((z) => Math.max(1, z - 0.1));
  }

  return (
    <div className="space-y-3">
      <div
        ref={frameRef}
        role="application"
        aria-label="Crop area. Drag or use arrow keys to move, plus and minus to zoom."
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="relative mx-auto overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-900 cursor-grab active:cursor-grabbing touch-none select-none ring-1 ring-gray-300 dark:ring-gray-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
        style={{ width: frameW, height: frameH }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image.src}
          alt=""
          draggable={false}
          className="absolute max-w-none pointer-events-none"
          style={{ width: iw * scale, height: ih * scale, left: -rect.sx * scale, top: -rect.sy * scale }}
        />
        {guides === "face" && (
          <svg className="absolute inset-0 pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <line x1="0" x2="100" y1="10" y2="10" stroke="#22c55e" strokeWidth="0.6" strokeDasharray="2 2" vectorEffect="non-scaling-stroke" />
            <line x1="0" x2="100" y1="72" y2="72" stroke="#22c55e" strokeWidth="0.6" strokeDasharray="2 2" vectorEffect="non-scaling-stroke" />
            <ellipse cx="50" cy="41" rx="21" ry="31" fill="none" stroke="#ffffff" strokeWidth="1" vectorEffect="non-scaling-stroke" opacity="0.9" />
            <ellipse cx="50" cy="41" rx="21" ry="31" fill="none" stroke="#7c3aed" strokeWidth="1" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
          </svg>
        )}
      </div>
      {guides === "face" && (
        <p className="text-xs text-center text-gray-500 dark:text-gray-400">
          Fit the face inside the oval: top of the hair near the upper green line, chin near the lower one.
        </p>
      )}
      <div className="flex items-center gap-3 max-w-xs mx-auto">
        <button type="button" onClick={() => setZoom((z) => Math.max(1, +(z - 0.1).toFixed(2)))} aria-label="Zoom out" className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700">
          <ZoomOut className="w-4 h-4" />
        </button>
        <input type="range" min={1} max={5} step={0.01} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} aria-label="Zoom" className="flex-1 accent-violet-600" />
        <button type="button" onClick={() => setZoom((z) => Math.min(5, +(z + 0.1).toFixed(2)))} aria-label="Zoom in" className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700">
          <ZoomIn className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => { setZoom(1); setCenter({ x: iw / 2, y: ih / 2 }); }} aria-label="Reset crop" className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700">
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

/** Loads a File into an HTMLImageElement (object URL stays alive while in use). */
export function loadImageFile(file: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not read this image"));
    img.src = URL.createObjectURL(file);
  });
}

/** Draws the crop at an exact output size, optionally on a background colour. */
export function renderCrop(img: CanvasImageSource, rect: CropRect, outW: number, outH: number, background = "#ffffff"): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, outW, outH);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, rect.sx, rect.sy, rect.sw, rect.sh, 0, 0, outW, outH);
  return canvas;
}
