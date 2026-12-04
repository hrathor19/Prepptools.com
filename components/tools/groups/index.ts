import type { ComponentType } from "react";
import type { ToolProps } from "@/lib/tool-types";
import { components as photo } from "./photo";
import { components as textdev } from "./textdev";
import { components as finance } from "./finance";
import { components as media } from "./media";

export const groupComponents: Record<string, ComponentType<ToolProps>> = { ...photo, ...textdev, ...finance, ...media };
