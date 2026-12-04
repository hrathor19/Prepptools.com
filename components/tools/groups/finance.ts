import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { ToolProps } from "@/lib/tool-types";

export const components: Record<string, ComponentType<ToolProps>> = {
  "ppf-calculator": dynamic(() => import("../PPFCalculator")),
  "rd-calculator": dynamic(() => import("../RDCalculator")),
  "hra-exemption-calculator": dynamic(() => import("../HRAExemptionCalculator")),
  "gratuity-calculator": dynamic(() => import("../GratuityCalculator")),
  "nps-calculator": dynamic(() => import("../NPSCalculator")),
  "home-loan-prepayment-calculator": dynamic(() => import("../HomeLoanPrepaymentCalculator")),
  "in-hand-salary-calculator": dynamic(() => import("../InHandSalaryCalculator")),
};
