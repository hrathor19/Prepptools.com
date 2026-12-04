"use client";

import { useMemo, useState } from "react";
import { calculateGratuity, serviceBetween, GRATUITY_TAX_FREE_LIMIT } from "@/lib/finance/gratuity";
import { Disclaimer, ErrorNote, Hero, NumberField, Segmented, Stat, inr, num } from "./finance/FinanceUI";

const inputCls = "w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400";

export default function GratuityCalculator() {
  const [salary, setSalary] = useState("50000");
  const [mode, setMode] = useState<"duration" | "dates">("duration");
  const [years, setYears] = useState("7");
  const [months, setMonths] = useState("0");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [covered, setCovered] = useState<"yes" | "no">("yes");

  const service = useMemo(
    () => mode === "duration"
      ? { years: Math.floor(num(years)), months: Math.min(11, Math.floor(num(months))) }
      : from && to ? serviceBetween(new Date(from), new Date(to)) : null,
    [mode, years, months, from, to],
  );

  const error =
    num(salary) <= 0 ? "Enter your last drawn monthly basic salary + DA."
    : !service ? "Pick your joining and leaving dates."
    : mode === "dates" && new Date(to) <= new Date(from) ? "Leaving date must be after the joining date."
    : "";

  const result = useMemo(
    () => (error || !service ? null : calculateGratuity({ monthlySalary: num(salary), years: service.years, months: service.months, covered: covered === "yes" })),
    [error, salary, service, covered],
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <NumberField label="Last drawn basic + DA (monthly)" prefix="₹" value={salary} onChange={setSalary} />
        <Segmented label="Employer covered by the Gratuity Act?" value={covered} onChange={setCovered}
          options={[{ value: "yes", label: "Yes (10+ staff)" }, { value: "no", label: "No" }]} />
        <Segmented label="Service period" value={mode} onChange={setMode}
          options={[{ value: "duration", label: "Years & months" }, { value: "dates", label: "Dates" }]} />
        {mode === "duration" ? (
          <div className="grid grid-cols-2 gap-3">
            <NumberField label="Years" value={years} onChange={setYears} min={0} />
            <NumberField label="Months" value={months} onChange={setMonths} min={0} max={11} />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Joined
              <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={`${inputCls} mt-1.5`} />
            </label>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Leaving
              <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className={`${inputCls} mt-1.5`} />
            </label>
          </div>
        )}
      </div>

      {error && <ErrorNote>{error}</ErrorNote>}

      {result && service && (
        <div className="space-y-4">
          {!result.eligible ? (
            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-5 text-sm text-amber-800 dark:text-amber-200">
              <p className="font-semibold">Not eligible yet: {service.years} years {service.months} months of service</p>
              <p className="mt-1">Gratuity needs 5 years of continuous service (several courts count 4 years and 240 working days). The 5-year rule doesn&apos;t apply on death or disablement.</p>
            </div>
          ) : (
            <>
              <Hero label="Gratuity payable" value={inr(result.gratuity)} sub={`${service.years} years ${service.months} months → ${result.serviceYearsCounted} years counted`} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Stat label="Tax-free (up to ₹20 lakh)" value={inr(result.taxFree)} tone="green" />
                <Stat label="Taxable portion" value={inr(result.taxable)} tone={result.taxable > 0 ? "amber" : "gray"} />
              </div>
              <div className="bg-gray-50 dark:bg-gray-900/40 border border-gray-200 dark:border-gray-700 rounded-xl p-4 text-sm text-gray-600 dark:text-gray-300">
                <p className="font-semibold text-gray-800 dark:text-gray-100">{result.formula}</p>
                <p className="mt-1 tabular-nums">{inr(num(salary))} × {covered === "yes" ? "15/26" : "15/30"} × {result.serviceYearsCounted} = {inr(result.gratuity)}</p>
                {covered === "yes" && service.months > 0 && (
                  <p className="mt-1 text-xs text-gray-500">{service.months > 6 ? "More than 6 months, so the part year counts as a full year." : "6 months or less, so the part year isn't counted."}</p>
                )}
              </div>
            </>
          )}
          <Disclaimer>
            Private-sector employees get up to {inr(GRATUITY_TAX_FREE_LIMIT)} tax-free over their career; government employees&apos; gratuity is fully exempt.
          </Disclaimer>
        </div>
      )}
    </div>
  );
}
