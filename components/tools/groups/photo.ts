import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { ToolProps } from "@/lib/tool-types";

export const components: Record<string, ComponentType<ToolProps>> = {
  "passport-photo-maker": dynamic(() => import("../PassportPhotoMaker")),
  "exam-photo-signature-resizer": dynamic(() => import("../ExamPhotoResizer")),
  "background-remover": dynamic(() => import("../BackgroundRemover")),
  "image-to-text": dynamic(() => import("../ImageToText")),
  "heic-to-jpg": dynamic(() => import("../HeicToJpg")),
};
