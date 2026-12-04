import type { LucideIcon } from "lucide-react";
import type { Tool } from "./tools-data";
import type { FAQ } from "./faq-data";

/**
 * Optional preset a tool component can accept. Keyword landing pages
 * (lib/tool-variants.ts) reuse an existing tool with a preset, e.g.
 * { targetKB: 50 } for "Compress image to 50KB".
 */
export type ToolPreset = Record<string, string | number | boolean>;
export type ToolProps = { preset?: ToolPreset };

/** A group of tools registered outside the original tools-data.ts. */
export type ToolGroup = {
  tools: Tool[];
  descriptions: Record<string, { howItWorks: string; whyUse: string }>;
  faqs: Record<string, FAQ[]>;
  /** Lucide icons referenced by `tool.icon` in this group. */
  icons: Record<string, LucideIcon>;
  /** "People also used" suggestions for this group's tools. */
  alsoUsed?: Record<string, string[]>;
};
