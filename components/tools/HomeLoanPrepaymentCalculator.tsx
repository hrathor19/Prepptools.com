"use client";

import { useMemo, useState } from "react";
import { amortise } from "@/lib/finance/prepayment";
import { Checkbox, DataTable, Disclaimer, ErrorNote, Hero, NumberField, Segmented, SelectField, Stat, inr, inrShort, num } from "./finance/FinanceUI";

const ym = (months: number) => {
  const y = Math.floor(months / 12);
  const m = months % 12;
  return [y && `${y} yr${y === 1 ? "" : "s"}`, m && `${m} mo`].filter(Boolean).join(" ") || "0 mo";
};

export default function HomeLoanPrepaymentCalculator() {
  const [principal, setPrincipal] = useState("5000000");
  const [rate, setRate] = useState("8.5");
  const [tenure, setTenure] = useState("20");
  const [useOneTime, setUseOneTime] = useState(true);
  const [oneTime, setOneTime] = useState("500000");
  const [oneTimeMonth, setOneTimeMonth] = useState("12");
  const [useRecurring, setUseRecurring] = useState(false);
  const [recurring, setRecurring] = useState("100000");
  const [every, setEvery] = useState<"yearly" | "monthly">("yearly");
  const [recurringStart, setRecurringStart] = useState("12");
  const [mode, setMode] = useState<"tenure" | "emi">("tenure");

  const months = Math.round(num(tenure) * 12);
  const error =
    num(principal) <= 0 ? "Enter the loan amount."
    : num(rate) <= 0 || num(rate) > 25 ? "Enter an interest rate between 0 and 25%."
    : months < 12 || months > 360 ? "Tenure must be between 1 and 30 years."
    : (useOneTime && (num(oneTimeMonth) < 1 || num(oneTimeMonth) > months)) || (useRecurring && (num(recurringStart) < 1 || num(recurringStart) > months))
      ? `Prepayment month must be between 1 and ${months}.`
    : !useOneTime && !useRecurring ? "Add a one-time or recurring prepayment to compare."
    : "";

  const data = useMemo(() => {
    if (error) return null;
    const input = {
      principal: num(principal), ratePct: num(rate), tenureMonths: months, mode,
      oneTime: useOneTime ? { amount: num(oneTime), month: Math.round(num(oneTimeMonth)) } : undefined,
      recurring: useRecurring ? { amount: num(recurring), every, startMonth: Math.round(num(recurringStart)) } : undefined,
    };
    return { base: amortise(input, false), withPrepay: amortise(input, true) };
  }, [error, principal, rate, months, mode, useOneTime, oneTime, oneTimeMonth, useRecurring, recurring, every, recurringStart]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <NumberField label="Loan outstanding" prefix="₹" value={principal} onChange={setPrincipal} hint={inrShort(num(principal))} />
        <NumberField label="Interest rate" suffix="% p.a." step="0.05" value={rate} onChange={setRate} />
        <NumberField label="Remaining tenure" suffix="years" value={tenure} onChange={setTenure} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-3 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
          <Checkbox label="One-time prepayment" checked={useOneTime} onChange={setUseOneTime} />
          {useOneTime && (
            <div className="grid grid-cols-2 gap-3">
              <NumberField label="Amount" prefix="₹" value={oneTime} onChange={setOneTime} />
              <NumberField label="In month no." value={oneTimeMonth} onChange={setOneTimeMonth} min={1} hint="Counted from now" />
            </div>
          )}
        </div>
        <div className="space-y-3 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
          <Checkbox label="Recurring prepayment" checked={useRecurring} onChange={setUseRecurring} />
          {useRecurring && (
            <div className="grid grid-cols-3 gap-3">
              <NumberField label="Amount" prefix="₹" value={recurring} onChange={setRecurring} />
              <SelectField label="Every" value={every} onChange={(v) => setEvery(v as "yearly" | "monthly")}
                options={[{ value: "yearly", label: "Year" }, { value: "monthly", label: "Month" }]} />
              <NumberField label="From month" value={recurringStart} onChange={setRecurringStart} min={1} />
            </div>
          )}
        </div>
      </div>

      <Segmented label="After prepaying, reduce my…" value={mode} onChange={setMode}
        options={[{ value: "tenure", label: "Tenure (keep EMI)" }, { value: "emi", label: "EMI (keep end date)" }]} />

      {error && <ErrorNote>{error}</ErrorNote>}

      {data && (
        <div className="space-y-4">
          <Hero label="Interest you save" value={inr(data.base.totalInterest - data.withPrepay.totalInterest)}
            sub={mode === "tenure"
              ? `Loan closes ${ym(data.base.months - data.withPrepay.months)} earlier`
              : `EMI drops from ${inr(data.base.emi)} to ${inr(data.withPrepay.finalEmi)}`} />
          <div className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-x-auto">
            <table className="w-full text-sm">
              <caption className="sr-only">Without vs with prepayment</caption>
              <thead className="bg-gray-50 dark:bg-gray-900/40">
                <tr>
                  <th scope="col" className="px-4 py-2.5 text-left text-xs font-semibold uppercase text-gray-500 dark:text-gray-400"> </th>
                  <th scope="col" className="px-4 py-2.5 text-right text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">Without prepayment</th>
                  <th scope="col" className="px-4 py-2.5 text-right text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">With prepayment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700 tabular-nums">
                {[
                  ["EMI", inr(data.base.emi), mode === "emi" ? `${inr(data.withPrepay.finalEmi)} (after last prepayment)` : inr(data.withPrepay.emi)],
                  ["Tenure", ym(data.base.months), ym(data.withPrepay.months)],
                  ["Total interest", inr(data.base.totalInterest), inr(data.withPrepay.totalInterest)],
                  ["Total paid (incl. prepayments)", inr(data.base.totalPaid), inr(data.withPrepay.totalPaid)],
                ].map(([k, a, b]) => (
                  <tr key={k}>
                    <th scope="row" className="px-4 py-2.5 text-left font-medium text-gray-600 dark:text-gray-300">{k}</th>
                    <td className="px-4 py-2.5 text-right text-gray-800 dark:text-gray-100">{a}</td>
                    <td className="px-4 py-2.5 text-right font-semibold text-gray-900 dark:text-white">{b}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Stat label="Interest saved" value={inrShort(data.base.totalInterest - data.withPrepay.totalInterest)} tone="green" />
            <Stat label="Months saved" value={String(data.base.months - data.withPrepay.months)} tone="blue" />
          </div>
          <DataTable
            caption="Year-by-year schedule (with prepayment)"
            head={["Year", "Interest", "Principal", "Prepaid", "Balance"]}
            rows={data.withPrepay.years.map((y) => [y.year, inr(y.interest), inr(y.principal), inr(y.prepaid), inr(y.balance)])}
          />
          <Disclaimer>
            Assumes a constant rate. Banks can&apos;t charge prepayment penalties on floating-rate home loans taken by individuals
            (RBI rule); fixed-rate loans may carry a fee.
          </Disclaimer>
        </div>
      )}
    </div>
  );
}
