import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { ToolProps } from "@/lib/tool-types";

export const components: Record<string, ComponentType<ToolProps>> = {
  "fancy-text-generator": dynamic(() => import("../FancyTextGenerator")),
  "spin-the-wheel": dynamic(() => import("../SpinTheWheel")),
  "json-to-csv": dynamic(() => import("../JSONToCSV")),
  "sql-formatter": dynamic(() => import("../SQLFormatter")),
  "yaml-json-converter": dynamic(() => import("../YAMLJSONConverter")),
  "word-frequency-counter": dynamic(() => import("../WordFrequencyCounter")),
};
