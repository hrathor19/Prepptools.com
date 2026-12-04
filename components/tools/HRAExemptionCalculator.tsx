"use client";

import { useMemo, useState } from "react";
import { calculateHra } from "@/lib/finance/hra";
import { Disclaimer, ErrorNote, Hero, NumberField, Segmented, Stat, inr, num } from "./finance/FinanceUI";

export default function HRAExemptionCalculator() {
  const [period, setPeriod] = useState<"monthly" | "yearly">("monthly");
  const [basic, setBasic] = useState("50000");
  const [hra, setHra] = useState("20000");
  const [rent, setRent] = useState("25000");
  const [metro, setMetro] = useState<"metro" | "non-metro">("metro");

  const mult = period === "monthly" ? 12 : 1;
  const error = num(basic) <= 0 ? "Enter your basic salary (plus DA, if any)." : num(hra) < 0 || num(rent) < 0 ? "Amounts can't be negative." : "";

  const result = useMemo(
    () => (error ? null : calculateHra({ basicDa: num(basic) * mult, hraReceived: num(hra) * mult, rentPaid: num(rent) * mult, metro: metro === "metro" })),
    [error, basic, hra, rent, metro, mult],
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Segmented label="Enter amounts" value={period} onChange={setPeriod}
          options={[{ value: "monthly", label: "Per month" }, { value: "yearly", label: "Per year" }]} />
        <Segmented label="City you live in" value={metro} onChange={setMetro}
          options={[{ value: "metro", label: "Metro" }, { value: "non-metro", label: "Non-metro" }]} />
        <NumberField label="Basic salary + DA" prefix="₹" value={basic} onChange={setBasic} />
        <NumberField label="HRA received" prefix="₹" value={hra} onChange={setHra} />
        <NumberField label="Rent paid" prefix="₹" value={rent} onChange={setRent} />
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400">Metro means Delhi, Mumbai, Kolkata or Chennai. Bengaluru, Hyderabad and Pune count as non-metro for HRA.</p>

      {error && <ErrorNote>{error}</ErrorNote>}

      {result && (
        <div className="space-y-4">
          <Hero label="HRA exempt from tax (per year)" value={inr(result.exempt)} sub={`${inr(result.exempt / 12)} a month`} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Stat label="Exempt HRA" value={inr(result.exempt)} tone="green" />
            <Stat label="Taxable HRA" value={inr(result.taxable)} tone={result.taxable > 0 ? "amber" : "gray"} />
          </div>
          <div className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
            <p className="px-4 py-3 text-sm font-semibold text-gray-700 dark:text-gray-200 bg-gray-50 dark:bg-gray-900/40">The exemption is the lowest of these three (per year)</p>
            <ul className="divide-y divide-gray-100 dark:divide-gray-700">
              {result.rules.map((r, i) => (
                <li key={r.label} className={`flex items-center justify-between gap-3 px-4 py-2.5 text-sm ${i === result.limitingRule ? "bg-blue-50 dark:bg-blue-900/20 font-semibold" : ""}`}>
                  <span className="text-gray-600 dark:text-gray-300">{r.label}{i === result.limitingRule && <span className="ml-2 text-xs font-medium text-blue-700 dark:text-blue-300">← applies</span>}</span>
                  <span className="tabular-nums text-gray-900 dark:text-gray-100">{inr(r.value)}</span>
                </li>
              ))}
            </ul>
          </div>
          {num(rent) * mult <= 0.1 * num(basic) * mult && (
            <p className="text-sm text-amber-700 dark:text-amber-300">Your rent is 10% of basic or less, so no HRA is exempt. Paying more rent than that is what creates the exemption.</p>
          )}
          <Disclaimer>
            HRA exemption is available only under the old tax regime. If your annual rent exceeds ₹1 lakh, give your
            employer the landlord&apos;s PAN.
          </Disclaimer>
        </div>
      )}
    </div>
  );
}
