"use client";

export type FitResult = {
  blob: Blob;
  quality: number;
  /** Bytes of JPEG comment padding added to reach the minimum size (image unchanged). */
  padded: number;
  /** True if the maximum couldn't be reached even at the lowest quality. */
  overMax: boolean;
};

function toJpeg(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not encode JPEG"))), "image/jpeg", quality)
  );
}

/**
 * Inserts a JPEG comment (COM) segment right after the start-of-image marker.
 * Viewers ignore it; it only increases the file size. Used when a portal
 * demands a minimum size that a small, simple image can't reach on its own.
 */
async function padJpeg(blob: Blob, extraBytes: number): Promise<Blob> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const segments: Uint8Array[] = [bytes.slice(0, 2)];
  let remaining = extraBytes;
  while (remaining > 0) {
    const payload = Math.min(65533, Math.max(1, remaining - 4));
    const seg = new Uint8Array(4 + payload);
    seg[0] = 0xff; seg[1] = 0xfe;                       // COM marker
    seg[2] = ((payload + 2) >> 8) & 0xff; seg[3] = (payload + 2) & 0xff; // length incl. length bytes
    seg.fill(0x20, 4);                                    // spaces
    segments.push(seg);
    remaining -= seg.length;
  }
  segments.push(bytes.slice(2));
  return new Blob(segments as BlobPart[], { type: "image/jpeg" });
}

/**
 * Encodes a canvas as a JPEG whose size lands inside [minKB, maxKB]:
 * the highest quality that fits under max; if even top quality is under min,
 * pad with a comment segment so the upload passes the size check.
 */
export async function fitJpeg(canvas: HTMLCanvasElement, minKB: number, maxKB: number): Promise<FitResult> {
  const max = maxKB * 1024;
  // Aim slightly under the limit — portals differ on whether 1 KB = 1000 or 1024 bytes.
  const target = Math.min(max, maxKB * 1000) - 256;
  const min = minKB * 1024 + 256;

  let best = await toJpeg(canvas, 0.95);
  let bestQ = 0.95;
  if (best.size > target) {
    let lo = 0.05, hi = 0.95;
    let found: Blob | null = null, foundQ = 0;
    for (let i = 0; i < 9; i++) {
      const q = (lo + hi) / 2;
      const b = await toJpeg(canvas, q);
      if (b.size <= target) { found = b; foundQ = q; lo = q; } else { hi = q; }
    }
    if (!found) {
      const smallest = await toJpeg(canvas, 0.05);
      return { blob: smallest, quality: 0.05, padded: 0, overMax: smallest.size > max };
    }
    best = found; bestQ = foundQ;
  }

  if (best.size < min) {
    const extra = min - best.size;
    return { blob: await padJpeg(best, extra), quality: bestQ, padded: extra, overMax: false };
  }
  return { blob: best, quality: bestQ, padded: 0, overMax: false };
}
