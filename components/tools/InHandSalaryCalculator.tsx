"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { calculateInHand, PROFESSIONAL_TAX } from "@/lib/finance/in-hand";
import { NEW_REGIME_FY } from "@/lib/finance/income-tax";
import { Checkbox, Disclaimer, ErrorNote, Hero, NumberField, SelectField, Stat, inr, inrShort, num } from "./finance/FinanceUI";

export default function InHandSalaryCalculator() {
  const [ctc, setCtc] = useState("1200000");
  const [basicPct, setBasicPct] = useState("50");
  const [employerPf, setEmployerPf] = useState(true);
  const [gratuity, setGratuity] = useState(false);
  const [capPf, setCapPf] = useState(false);
  const [state, setState] = useState("Karnataka");
  const [customPt, setCustomPt] = useState("2400");
  const [other, setOther] = useState("0");

  const pt = state === "custom" ? num(customPt) : PROFESSIONAL_TAX.find((s) => s.state === state)?.annual ?? 0;
  const error =
    num(ctc) <= 0 ? "Enter your annual CTC."
    : num(basicPct) < 10 || num(basicPct) > 100 ? "Basic is usually 40–50% of CTC; enter a value between 10 and 100."
    : "";

  const r = useMemo(
    () => (error ? null : calculateInHand({
      ctc: num(ctc), basicPct: num(basicPct), employerPfInCtc: employerPf, gratuityInCtc: gratuity, capPf,
      professionalTax: pt, otherMonthlyDeductions: num(other),
    })),
    [error, ctc, basicPct, employerPf, gratuity, capPf, pt, other],
  );

  const rows = r ? [
    { label: "CTC", annual: num(ctc), strong: true },
    ...(r.employerPf ? [{ label: "− Employer PF (part of CTC)", annual: -r.employerPf }] : []),
    ...(r.gratuity ? [{ label: "− Gratuity (4.81% of basic)", annual: -r.gratuity }] : []),
    { label: "Gross salary", annual: r.grossSalary, strong: true },
    { label: "− Employee PF (12% of basic)", annual: -r.employeePf },
    { label: "− Professional tax", annual: -r.professionalTax },
    { label: "− Income tax (incl. 4% cess)", annual: -r.tax.total },
    ...(r.other ? [{ label: "− Other deductions", annual: -r.other }] : []),
    { label: "In-hand salary", annual: r.annualInHand, strong: true, highlight: true },
  ] : [];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <NumberField label="Annual CTC" prefix="₹" value={ctc} onChange={setCtc} hint={inrShort(num(ctc)) + " per year"} />
        <NumberField label="Basic salary" suffix="% of CTC" value={basicPct} onChange={setBasicPct} hint="Check your offer letter — commonly 40–50%" />
        <SelectField label="State (professional tax)" value={state} onChange={setState}
          options={[...PROFESSIONAL_TAX.map((s) => ({ value: s.state, label: `${s.state} — ${s.annual ? inr(s.annual) + "/yr" : "none"}` })), { value: "custom", label: "Other / custom" }]} />
        {state === "custom" ? (
          <NumberField label="Professional tax (yearly)" prefix="₹" value={customPt} onChange={setCustomPt} />
        ) : (
          <NumberField label="Other monthly deductions" prefix="₹" value={other} onChange={setOther} hint="e.g. meal card, insurance, loan recovery" />
        )}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Checkbox label="Employer PF is part of CTC" checked={employerPf} onChange={setEmployerPf} hint="True for most private companies" />
        <Checkbox label="Gratuity is part of CTC" checked={gratuity} onChange={setGratuity} hint="If your offer letter lists it" />
        <Checkbox label="PF capped at ₹1,800/month" checked={capPf} onChange={setCapPf} hint="PF on the ₹15,000 wage ceiling" />
      </div>

      {error && <ErrorNote>{error}</ErrorNote>}

      {r && (
        <div className="space-y-4">
          <Hero label="Monthly in-hand salary" value={inr(r.monthlyInHand)} sub={`${inr(r.annualInHand)} a year · New tax regime, ${NEW_REGIME_FY}`} />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Stat label="Income tax / month" value={inr(r.tax.total / 12)} tone={r.tax.total ? "amber" : "green"} note={r.tax.total ? undefined : "Nil — 87A rebate"} />
            <Stat label="Your PF / month" value={inr(r.employeePf / 12)} tone="blue" note="Goes to your EPF account" />
            <Stat label="Take-home share of CTC" value={`${((r.annualInHand / num(ctc)) * 100).toFixed(1)}%`} tone="gray" />
          </div>

          <div className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-x-auto">
            <table className="w-full text-sm">
              <caption className="sr-only">CTC to in-hand breakdown</caption>
              <thead className="bg-gray-50 dark:bg-gray-900/40">
                <tr>
                  <th scope="col" className="px-4 py-2.5 text-left text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">Component</th>
                  <th scope="col" className="px-4 py-2.5 text-right text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">Monthly</th>
                  <th scope="col" className="px-4 py-2.5 text-right text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">Yearly</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700 tabular-nums">
                {rows.map((row) => (
                  <tr key={row.label} className={row.highlight ? "bg-blue-50 dark:bg-blue-900/20" : ""}>
                    <th scope="row" className={`px-4 py-2.5 text-left ${row.strong ? "font-semibold text-gray-900 dark:text-white" : "font-normal text-gray-600 dark:text-gray-300"}`}>{row.label}</th>
                    <td className={`px-4 py-2.5 text-right ${row.strong ? "font-semibold" : ""} text-gray-800 dark:text-gray-100`}>{inr(row.annual / 12)}</td>
                    <td className={`px-4 py-2.5 text-right ${row.strong ? "font-semibold" : ""} text-gray-800 dark:text-gray-100`}>{inr(row.annual)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <details className="border border-gray-200 dark:border-gray-700 rounded-xl">
            <summary className="cursor-pointer list-none px-4 py-3 text-sm font-semibold text-gray-700 dark:text-gray-200">How the income tax is worked out</summary>
            <ul className="px-4 pb-4 space-y-1.5 text-sm text-gray-600 dark:text-gray-300 tabular-nums">
              <li>Gross salary {inr(r.grossSalary)} − standard deduction {inr(r.standardDeduction)} = taxable {inr(r.tax.taxable)}</li>
              <li>Tax on slabs: {inr(r.tax.slabTax)}</li>
              {r.tax.rebate > 0 && <li>− Section 87A rebate{r.tax.taxable > 1200000 ? " (marginal relief)" : ""}: {inr(r.tax.rebate)}</li>}
              {r.tax.surcharge > 0 && <li>+ Surcharge: {inr(r.tax.surcharge)}</li>}
              <li>+ Health &amp; education cess (4%): {inr(r.tax.cess)}</li>
              <li className="font-semibold text-gray-800 dark:text-gray-100">= Income tax {inr(r.tax.total)}</li>
              <li className="pt-1 text-xs text-gray-500 dark:text-gray-400">New-regime slabs: up to ₹4L nil · 4–8L 5% · 8–12L 10% · 12–16L 15% · 16–20L 20% · 20–24L 25% · above 24L 30%. Income up to ₹12L (₹12.75L for salaried, after the standard deduction) pays no tax.</li>
            </ul>
          </details>

          <Disclaimer>
            Uses the new tax regime, where employee PF and professional tax aren&apos;t deductible. Bonuses, variable pay and
            reimbursements change the actual figure. Compare regimes with the{" "}
            <Link href="/tools/tax-regime-calculator" className="text-blue-600 dark:text-blue-400 hover:underline">tax regime calculator</Link>.
          </Disclaimer>
        </div>
      )}
    </div>
  );
}
