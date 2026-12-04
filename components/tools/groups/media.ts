import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { ToolProps } from "@/lib/tool-types";

export const components: Record<string, ComponentType<ToolProps>> = {
  "barcode-generator": dynamic(() => import("../BarcodeGenerator")),
  "qr-code-scanner": dynamic(() => import("../QRCodeScanner")),
  stopwatch: dynamic(() => import("../Stopwatch")),
  "text-to-speech": dynamic(() => import("../TextToSpeech")),
  "speech-to-text": dynamic(() => import("../SpeechToText")),
};
