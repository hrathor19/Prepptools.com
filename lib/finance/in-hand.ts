import { NEW_REGIME_STANDARD_DEDUCTION, newRegimeTax, type TaxBreakdown } from "./income-tax";

/** Annual professional tax by state (indicative maximums for salaried employees). */
export const PROFESSIONAL_TAX: { state: string; annual: number }[] = [
  { state: "Karnataka", annual: 2400 },
  { state: "Maharashtra", annual: 2500 },
  { state: "Tamil Nadu", annual: 2500 },
  { state: "Telangana", annual: 2400 },
  { state: "Andhra Pradesh", annual: 2400 },
  { state: "West Bengal", annual: 2400 },
  { state: "Gujarat", annual: 2400 },
  { state: "Kerala", annual: 2500 },
  { state: "Madhya Pradesh", annual: 2500 },
  { state: "Odisha", annual: 2400 },
  { state: "Assam", annual: 2500 },
  { state: "Punjab", annual: 2400 },
  { state: "Delhi", annual: 0 },
  { state: "Haryana", annual: 0 },
  { state: "Uttar Pradesh", annual: 0 },
  { state: "Rajasthan", annual: 0 },
];

export type InHandInput = {
  ctc: number;                  // annual
  basicPct: number;             // basic as % of CTC
  employerPfInCtc: boolean;
  gratuityInCtc: boolean;       // 4.81% of basic
  capPf: boolean;               // PF on ₹15,000 wage ceiling → ₹1,800/month
  professionalTax: number;      // annual
  otherMonthlyDeductions: number;
};

export type InHandResult = {
  basic: number;
  employerPf: number;
  gratuity: number;
  grossSalary: number;
  employeePf: number;
  professionalTax: number;
  other: number;
  tax: TaxBreakdown;
  standardDeduction: number;
  annualInHand: number;
  monthlyInHand: number;
};

const PF_CAP_ANNUAL = 1800 * 12;

export function calculateInHand(i: InHandInput): InHandResult {
  const basic = (i.ctc * i.basicPct) / 100;
  const pf = i.capPf ? Math.min(basic * 0.12, PF_CAP_ANNUAL) : basic * 0.12;
  const employerPf = i.employerPfInCtc ? pf : 0;
  const gratuity = i.gratuityInCtc ? basic * 0.0481 : 0;
  const grossSalary = Math.max(0, i.ctc - employerPf - gratuity);
  // New regime: no deduction for employee PF or professional tax — only the standard deduction.
  const tax = newRegimeTax(grossSalary - NEW_REGIME_STANDARD_DEDUCTION);
  const other = i.otherMonthlyDeductions * 12;
  const annualInHand = grossSalary - pf - i.professionalTax - tax.total - other;
  return {
    basic, employerPf, gratuity, grossSalary, employeePf: pf, professionalTax: i.professionalTax, other,
    tax, standardDeduction: NEW_REGIME_STANDARD_DEDUCTION, annualInHand, monthlyInHand: annualInHand / 12,
  };
}
