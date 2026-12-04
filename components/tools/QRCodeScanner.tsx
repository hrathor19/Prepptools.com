"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import jsQR from "jsqr";
import { Camera, CameraOff, ImageUp, ExternalLink, AlertTriangle } from "lucide-react";
import { CopyButton, ErrorNote, btnPrimary, btnSecondary, panelCls } from "./ToolKit";

// Minimal typing for the BarcodeDetector API (Chrome/Edge/Android, Safari 17+ partially).
type DetectedCode = { rawValue: string };
type BarcodeDetectorLike = { detect: (src: CanvasImageSource) => Promise<DetectedCode[]> };
type BarcodeDetectorCtor = new (opts: { formats: string[] }) => BarcodeDetectorLike;

function getDetector(): BarcodeDetectorLike | null {
  const Ctor = (globalThis as unknown as { BarcodeDetector?: BarcodeDetectorCtor }).BarcodeDetector;
  if (!Ctor) return null;
  try {
    return new Ctor({ formats: ["qr_code"] });
  } catch {
    return null;
  }
}

/** Decodes a QR code from pixels with jsQR (fallback when BarcodeDetector is missing). */
function decodeCanvas(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const img = ctx.getImageData(0, 0, w, h);
  return jsQR(img.data, w, h, { inversionAttempts: "attemptBoth" })?.data ?? null;
}

const isUrl = (s: string) => /^https?:\/\/\S+$/i.test(s.trim());

function describe(text: string) {
  const t = text.trim();
  if (isUrl(t)) return "Website link";
  if (/^upi:\/\//i.test(t)) return "UPI payment request";
  if (/^WIFI:/i.test(t)) return "Wi-Fi network";
  if (/^BEGIN:VCARD/i.test(t)) return "Contact card";
  if (/^mailto:/i.test(t)) return "Email";
  if (/^tel:/i.test(t)) return "Phone number";
  return "Text";
}

export default function QRCodeScanner() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const detectorRef = useRef<BarcodeDetectorLike | null>(null);
  const busyRef = useRef(false);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);

  const stop = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setScanning(false);
  }, []);

  useEffect(() => stop, [stop]); // stop the camera when leaving the page

  const found = useCallback((text: string) => {
    setResult(text);
    setConfirmOpen(false);
    navigator.vibrate?.(60);
    stop();
  }, [stop]);

  const tick = useCallback(async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !streamRef.current) return;
    if (video.readyState >= 2 && !busyRef.current) {
      busyRef.current = true;
      try {
        if (detectorRef.current) {
          const codes = await detectorRef.current.detect(video);
          if (codes[0]?.rawValue) return found(codes[0].rawValue);
        } else {
          const w = video.videoWidth;
          const h = video.videoHeight;
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
          ctx.drawImage(video, 0, 0, w, h);
          const text = decodeCanvas(ctx, w, h);
          if (text) return found(text);
        }
      } catch {
        /* transient decode errors — keep scanning */
      } finally {
        busyRef.current = false;
      }
    }
    rafRef.current = requestAnimationFrame(tick);
  }, [found]);

  async function start() {
    setError("");
    setResult("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Your browser can't access the camera here. Upload a screenshot or photo of the QR code instead.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
      streamRef.current = stream;
      detectorRef.current = getDetector();
      const video = videoRef.current!;
      video.srcObject = stream;
      await video.play();
      setScanning(true);
      rafRef.current = requestAnimationFrame(tick);
    } catch (e) {
      const name = (e as DOMException).name;
      setError(
        name === "NotAllowedError"
          ? "Camera permission was denied. Allow camera access in your browser's site settings, or upload an image instead."
          : name === "NotFoundError"
            ? "No camera was found on this device. Upload an image of the QR code instead."
            : "Couldn't start the camera. It may be in use by another app — close it and try again, or upload an image.",
      );
      stop();
    }
  }

  async function onFile(file: File) {
    setError("");
    setResult("");
    stop();
    try {
      const bitmap = await createImageBitmap(file);
      const detector = getDetector();
      if (detector) {
        const codes = await detector.detect(bitmap);
        if (codes[0]?.rawValue) return found(codes[0].rawValue);
      }
      // jsQR works best around 1000px; scale large photos down.
      const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
      const w = Math.round(bitmap.width * scale);
      const h = Math.round(bitmap.height * scale);
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
      ctx.drawImage(bitmap, 0, 0, w, h);
      const text = decodeCanvas(ctx, w, h);
      if (text) found(text);
      else setError("No QR code found in that image. Try a sharper, closer crop with the whole code visible.");
    } catch {
      setError("Couldn't read that file. Use a PNG, JPG or WEBP image.");
    }
  }

  function onPaste(e: React.ClipboardEvent) {
    const file = Array.from(e.clipboardData.files).find((f) => f.type.startsWith("image/"));
    if (file) onFile(file);
  }

  return (
    <div className="space-y-5" onPaste={onPaste}>
      <div className="flex flex-wrap gap-2">
        {scanning ? (
          <button onClick={stop} className={btnSecondary}><CameraOff className="w-4 h-4" />Stop camera</button>
        ) : (
          <button onClick={start} className={btnPrimary}><Camera className="w-4 h-4" />Scan with camera</button>
        )}
        <label className={`${btnSecondary} cursor-pointer`}>
          <ImageUp className="w-4 h-4" />Upload image
          <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = ""; }} />
        </label>
      </div>
      <p className="text-xs text-gray-400">Tip: you can also paste a screenshot here (Ctrl/⌘ + V). Everything is decoded on your device — nothing is uploaded.</p>

      <div className={`relative overflow-hidden rounded-xl bg-black ${scanning ? "" : "hidden"}`}>
        <video ref={videoRef} playsInline muted className="w-full max-h-[420px] object-cover" aria-label="Camera preview" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-56 w-56 rounded-2xl border-4 border-white/80 shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]" />
        </div>
        <p className="absolute bottom-3 left-0 right-0 text-center text-sm text-white/90">Point the camera at a QR code</p>
      </div>
      <canvas ref={canvasRef} className="hidden" />

      {error && <ErrorNote>{error}</ErrorNote>}

      <div aria-live="polite">
        {result && (
          <div className={`${panelCls} p-4 space-y-3`}>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">{describe(result)}</p>
            <p className="font-mono text-sm text-gray-900 dark:text-gray-100 break-all whitespace-pre-wrap">{result}</p>
            <div className="flex flex-wrap gap-2">
              <CopyButton text={result} />
              {isUrl(result) && !confirmOpen && (
                <button onClick={() => setConfirmOpen(true)} className={btnSecondary}><ExternalLink className="w-4 h-4" />Open link</button>
              )}
              <button onClick={start} className={btnSecondary}><Camera className="w-4 h-4" />Scan another</button>
            </div>
            {confirmOpen && (
              <div className="rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 p-3 text-sm text-amber-800 dark:text-amber-200">
                <p className="flex items-center gap-1.5 font-medium"><AlertTriangle className="w-4 h-4" />Check the address before opening</p>
                <p className="mt-1 break-all">You&apos;re about to visit <strong>{new URL(result.trim()).hostname}</strong>. QR codes on posters and parcels are sometimes used for scams — don&apos;t enter passwords or payment details unless you trust this site.</p>
                <div className="mt-2 flex gap-2">
                  <a href={result.trim()} target="_blank" rel="noopener noreferrer nofollow" className={btnPrimary}>Open in new tab</a>
                  <button onClick={() => setConfirmOpen(false)} className={btnSecondary}>Cancel</button>
                </div>
              </div>
            )}
            {/^upi:\/\//i.test(result) && (
              <p className="text-xs text-gray-500">This is a UPI payment request. Pay only through your UPI app after checking the payee name and amount.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
