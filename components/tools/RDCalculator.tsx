"use client";

import { useMemo, useState } from "react";
import { calculateRd } from "@/lib/finance/rd";
import { DataTable, Disclaimer, ErrorNote, Hero, NumberField, Segmented, SplitBar, Stat, inr, num } from "./finance/FinanceUI";

export default function RDCalculator() {
  const [monthly, setMonthly] = useState("5000");
  const [rate, setRate] = useState("7");
  const [tenure, setTenure] = useState("24");
  const [unit, setUnit] = useState<"months" | "years">("months");

  const months = Math.round(unit === "years" ? num(tenure) * 12 : num(tenure));
  const error =
    num(monthly) <= 0 ? "Enter a monthly deposit."
    : num(rate) <= 0 || num(rate) > 20 ? "Enter an interest rate between 0 and 20%."
    : months < 3 || months > 120 ? "Tenure must be between 3 months and 10 years."
    : "";

  const result = useMemo(() => (error ? null : calculateRd(num(monthly), num(rate), months)), [error, monthly, rate, months]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <NumberField label="Monthly deposit" prefix="₹" value={monthly} onChange={setMonthly} min={100} />
        <NumberField label="Interest rate" suffix="% p.a." step="0.05" value={rate} onChange={setRate} hint="Check your bank — typically 6–7.5%" />
        <div className="space-y-2">
          <NumberField label={`Tenure (${unit})`} value={tenure} onChange={setTenure} min={1} />
          <Segmented label="Tenure in" value={unit} onChange={(u) => { setUnit(u); setTenure(u === "years" ? String(Math.max(1, Math.round(months / 12))) : String(months)); }}
            options={[{ value: "months", label: "Months" }, { value: "years", label: "Years" }]} />
        </div>
      </div>

      {error && <ErrorNote>{error}</ErrorNote>}

      {result && (
        <div className="space-y-4">
          <Hero label={`Maturity value after ${months} months`} value={inr(result.maturity)} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Stat label="Total deposited" value={inr(result.invested)} tone="blue" />
            <Stat label="Interest earned" value={inr(result.interest)} tone="green" />
          </div>
          <SplitBar a={result.invested} b={result.interest} aLabel="Deposited" bLabel="Interest" />
          <DataTable
            caption="Month-by-month balance"
            head={["Month", "Deposited", "Balance"]}
            rows={result.schedule.map((r) => [r.month, inr(r.deposited), inr(r.balance)])}
          />
          <Disclaimer>
            Uses quarterly compounding, the convention most Indian banks and India Post follow. Interest is taxable and
            TDS applies above ₹40,000 a year (₹50,000 for senior citizens).
          </Disclaimer>
        </div>
      )}
    </div>
  );
}
