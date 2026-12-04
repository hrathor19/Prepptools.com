/** Gratuity under the Payment of Gratuity Act, 1972. */
export const GRATUITY_TAX_FREE_LIMIT = 2000000; // ₹20 lakh (private sector)

export type GratuityInput = {
  monthlySalary: number; // last drawn basic + DA (average of last 10 months if not covered)
  years: number;
  months: number;
  covered: boolean;      // employer covered under the Act (10+ employees)
};

export type GratuityResult = {
  eligible: boolean;
  serviceYearsCounted: number;
  gratuity: number;
  taxFree: number;
  taxable: number;
  formula: string;
};

export function calculateGratuity({ monthlySalary, years, months, covered }: GratuityInput): GratuityResult {
  // Covered: a part-year over 6 months counts as a full year. Not covered: completed years only.
  const counted = covered ? years + (months > 6 ? 1 : 0) : years;
  const eligible = years >= 5 || (covered && years === 4 && months >= 8); // 4 yrs 240 days, per several court rulings
  const factor = covered ? 15 / 26 : 15 / 30;
  const gratuity = eligible ? monthlySalary * factor * counted : 0;
  const taxFree = Math.min(gratuity, GRATUITY_TAX_FREE_LIMIT);
  return {
    eligible,
    serviceYearsCounted: counted,
    gratuity,
    taxFree,
    taxable: gratuity - taxFree,
    formula: covered ? "Last drawn salary × 15/26 × years of service" : "Average salary × 15/30 × completed years",
  };
}

/** Years and months between two dates (whole months). */
export function serviceBetween(from: Date, to: Date) {
  let months = (to.getFullYear() - from.getFullYear()) * 12 + (to.getMonth() - from.getMonth());
  if (to.getDate() < from.getDate()) months -= 1;
  months = Math.max(0, months);
  return { years: Math.floor(months / 12), months: months % 12 };
}
