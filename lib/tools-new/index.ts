// Aggregates tool groups added after the original catalogue. Each group
// file is owned independently so new tools never conflict in one big file.
import type { ToolGroup } from "../tool-types";
import { group as photo } from "./photo";
import { group as textdev } from "./textdev";
import { group as finance } from "./finance";
import { group as media } from "./media";

const groups: ToolGroup[] = [photo, textdev, finance, media];

export const newTools = groups.flatMap((g) => g.tools);
export const newToolDescriptions = Object.assign({}, ...groups.map((g) => g.descriptions)) as ToolGroup["descriptions"];
export const newToolFaqs = Object.assign({}, ...groups.map((g) => g.faqs)) as ToolGroup["faqs"];
export const newToolIcons = Object.assign({}, ...groups.map((g) => g.icons)) as ToolGroup["icons"];
export const newToolAlsoUsed = Object.assign({}, ...groups.map((g) => g.alsoUsed ?? {})) as Record<string, string[]>;
