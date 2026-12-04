"use client";

import { useMemo, useState } from "react";
import { calculatePpf, PPF_MAX_YEARLY, PPF_MIN_YEARLY } from "@/lib/finance/ppf";
import { Checkbox, DataTable, Disclaimer, ErrorNote, Hero, NumberField, Segmented, SelectField, SplitBar, Stat, inr, inrShort, num } from "./finance/FinanceUI";

export default function PPFCalculator() {
  const [frequency, setFrequency] = useState<"yearly" | "monthly">("yearly");
  const [amount, setAmount] = useState("150000");
  const [rate, setRate] = useState("7.1");
  const [extensions, setExtensions] = useState("0");
  const [depositInExt, setDepositInExt] = useState(true);

  const yearly = frequency === "yearly" ? num(amount) : num(amount) * 12;
  const error =
    num(amount) <= 0 ? "Enter a deposit amount."
    : yearly < PPF_MIN_YEARLY ? `PPF needs at least ${inr(PPF_MIN_YEARLY)} a year.`
    : yearly > PPF_MAX_YEARLY ? `PPF deposits are capped at ${inr(PPF_MAX_YEARLY)} a year (${frequency === "monthly" ? inr(12500) + " a month" : "per financial year"}).`
    : num(rate) <= 0 || num(rate) > 20 ? "Enter an interest rate between 0 and 20%."
    : "";

  const result = useMemo(
    () => (error ? null : calculatePpf({ amount: num(amount), frequency, ratePct: num(rate), extensions: num(extensions), depositDuringExtension: depositInExt })),
    [error, amount, frequency, rate, extensions, depositInExt],
  );

  const changeFrequency = (f: "yearly" | "monthly") => {
    setFrequency(f);
    setAmount(f === "monthly" ? String(Math.min(12500, Math.round(num(amount) / 12))) : String(Math.min(PPF_MAX_YEARLY, num(amount) * 12)));
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Segmented label="Deposit frequency" value={frequency} onChange={changeFrequency}
          options={[{ value: "yearly", label: "Yearly" }, { value: "monthly", label: "Monthly" }]} />
        <NumberField label={frequency === "yearly" ? "Yearly deposit" : "Monthly deposit"} prefix="₹" value={amount} onChange={setAmount}
          min={frequency === "yearly" ? PPF_MIN_YEARLY : 1} max={frequency === "yearly" ? PPF_MAX_YEARLY : 12500}
          hint={frequency === "yearly" ? "₹500 – ₹1,50,000 per financial year" : "Up to ₹12,500 a month (₹1.5 lakh a year)"} />
        <NumberField label="Interest rate" suffix="% p.a." step="0.1" value={rate} onChange={setRate}
          hint="7.1% has applied since April 2020. The Govt. reviews it every quarter, so check the current rate." />
        <SelectField label="Extend after 15 years" value={extensions} onChange={setExtensions}
          options={[0, 1, 2, 3, 4].map((n) => ({ value: String(n), label: n === 0 ? "No extension (15 years)" : `${n} × 5 years (${15 + 5 * n} years)` }))} />
      </div>
      {num(extensions) > 0 && (
        <Checkbox label="Keep depositing during the extension" checked={depositInExt} onChange={setDepositInExt}
          hint="Unchecked: the balance keeps earning interest with no new deposits." />
      )}

      {error && <ErrorNote>{error}</ErrorNote>}

      {result && (
        <div className="space-y-4">
          <Hero label={`Maturity value after ${result.years.length} years`} value={inr(result.maturity)} sub={inrShort(result.maturity)} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Stat label="Total invested" value={inr(result.invested)} tone="blue" />
            <Stat label="Total interest (tax-free)" value={inr(result.interest)} tone="green" />
          </div>
          <SplitBar a={result.invested} b={result.interest} aLabel="Invested" bLabel="Interest" />
          <DataTable
            caption="Year-by-year balance"
            head={["Year", "Deposit", "Interest", "Balance"]}
            rows={result.years.map((y) => [y.year, inr(y.deposit), inr(y.interest), inr(y.balance)])}
          />
          <Disclaimer>
            Assumes deposits are made before the 5th (monthly) or 5 April (yearly) and the rate stays constant.
            Interest is compounded and credited every 31 March.
          </Disclaimer>
        </div>
      )}
    </div>
  );
}
