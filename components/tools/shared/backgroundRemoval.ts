"use client";

// In-browser background removal with transformers.js + MODNet (Apache-2.0).
// The model (~25 MB) downloads from the Hugging Face CDN on first use and is
// cached by the browser; images are processed locally and never uploaded.

export type ModelProgress = { loaded: number; total: number; done: boolean };

type Segmenter = (input: string) => Promise<{ data: Uint8ClampedArray | Uint8Array; width: number; height: number; channels: number } | Array<{ data: Uint8ClampedArray | Uint8Array; width: number; height: number; channels: number }>>;

let segmenterPromise: Promise<Segmenter> | null = null;

export function loadSegmenter(onProgress?: (p: ModelProgress) => void): Promise<Segmenter> {
  if (!segmenterPromise) {
    segmenterPromise = (async () => {
      const { pipeline, env } = await import("@huggingface/transformers");
      env.allowLocalModels = false;
      const files = new Map<string, { loaded: number; total: number }>();
      const progress_callback = (e: { status: string; file?: string; loaded?: number; total?: number }) => {
        if (!onProgress || !e.file) return;
        if (e.status === "progress" && e.total) files.set(e.file, { loaded: e.loaded ?? 0, total: e.total });
        if (e.status === "done" || e.status === "progress") {
          let loaded = 0, total = 0;
          for (const f of files.values()) { loaded += f.loaded; total += f.total; }
          onProgress({ loaded, total, done: e.status === "done" && loaded >= total });
        }
      };
      const hasWebGPU = typeof navigator !== "undefined" && "gpu" in navigator;
      const make = (device: "webgpu" | "wasm") =>
        pipeline("background-removal", "Xenova/modnet", { device, dtype: "fp32", progress_callback }) as unknown as Promise<Segmenter>;
      if (hasWebGPU) {
        try { return await make("webgpu"); } catch { /* fall back to wasm */ }
      }
      return make("wasm");
    })();
    // Allow a retry after a network failure.
    segmenterPromise.catch(() => { segmenterPromise = null; });
  }
  return segmenterPromise;
}

/** Returns a canvas the size of the original image with a transparent background. */
export async function removeBackground(image: Blob, onProgress?: (p: ModelProgress) => void): Promise<HTMLCanvasElement> {
  const segmenter = await loadSegmenter(onProgress);
  const url = URL.createObjectURL(image);
  try {
    const out = await segmenter(url);
    const img = Array.isArray(out) ? out[0] : out;
    const { width, height, channels } = img;
    const rgba = new Uint8ClampedArray(width * height * 4);
    if (channels === 4) {
      rgba.set(img.data);
    } else {
      for (let i = 0, j = 0; i < width * height; i++, j += channels) {
        rgba[i * 4] = img.data[j];
        rgba[i * 4 + 1] = img.data[j + (channels > 1 ? 1 : 0)];
        rgba[i * 4 + 2] = img.data[j + (channels > 2 ? 2 : 0)];
        rgba[i * 4 + 3] = 255;
      }
    }
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    canvas.getContext("2d")!.putImageData(new ImageData(rgba, width, height), 0, 0);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Composite a transparent cut-out onto a solid colour. */
export function fillBackground(cutout: HTMLCanvasElement, color: string): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = cutout.width;
  c.height = cutout.height;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(cutout, 0, 0);
  return c;
}

export function canvasToBlob(canvas: HTMLCanvasElement, type = "image/png", quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not create image"))), type, quality)
  );
}

export function formatMB(bytes: number) {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
