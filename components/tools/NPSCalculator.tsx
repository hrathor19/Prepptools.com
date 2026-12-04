"use client";

import { useMemo, useState } from "react";
import { calculateNps, NPS_MIN_ANNUITY_PCT } from "@/lib/finance/nps";
import { Disclaimer, ErrorNote, Hero, NumberField, SplitBar, Stat, inr, inrShort, num } from "./finance/FinanceUI";

export default function NPSCalculator() {
  const [monthly, setMonthly] = useState("5000");
  const [employer, setEmployer] = useState("0");
  const [age, setAge] = useState("30");
  const [retireAge, setRetireAge] = useState("60");
  const [ret, setRet] = useState("10");
  const [annuityPct, setAnnuityPct] = useState("40");
  const [annuityRate, setAnnuityRate] = useState("6");

  const error =
    num(monthly) < 0 || num(employer) < 0 ? "Contributions can't be negative."
    : num(monthly) + num(employer) <= 0 ? "Enter a monthly contribution."
    : num(age) < 18 || num(age) >= num(retireAge) ? "Current age must be at least 18 and below your retirement age."
    : num(retireAge) > 75 ? "NPS lets you stay invested up to age 75."
    : num(annuityPct) < NPS_MIN_ANNUITY_PCT || num(annuityPct) > 100 ? `At least ${NPS_MIN_ANNUITY_PCT}% of the corpus must buy an annuity.`
    : num(ret) <= 0 || num(ret) > 20 ? "Enter an expected return between 0 and 20%."
    : "";

  const r = useMemo(
    () => (error ? null : calculateNps({
      monthly: num(monthly), employerMonthly: num(employer), currentAge: num(age), retirementAge: num(retireAge),
      returnPct: num(ret), annuityPct: num(annuityPct), annuityRatePct: num(annuityRate),
    })),
    [error, monthly, employer, age, retireAge, ret, annuityPct, annuityRate],
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <NumberField label="Your monthly contribution" prefix="₹" value={monthly} onChange={setMonthly} />
        <NumberField label="Employer contribution (monthly)" prefix="₹" value={employer} onChange={setEmployer} hint="Optional — up to 14% of basic + DA is deductible under 80CCD(2)" />
        <NumberField label="Current age" suffix="years" value={age} onChange={setAge} />
        <NumberField label="Retirement age" suffix="years" value={retireAge} onChange={setRetireAge} hint="Normal exit is at 60" />
        <NumberField label="Expected return" suffix="% p.a." step="0.5" value={ret} onChange={setRet} hint="Equity-heavy mixes have historically returned 9–12%; not guaranteed" />
        <NumberField label="Annuity share of corpus" suffix="%" value={annuityPct} onChange={setAnnuityPct} min={40} max={100} hint="Minimum 40%; the rest can be withdrawn as a lump sum" />
        <NumberField label="Expected annuity rate" suffix="% p.a." step="0.1" value={annuityRate} onChange={setAnnuityRate} hint="Insurers currently offer about 5.5–7%" />
      </div>

      {error && <ErrorNote>{error}</ErrorNote>}

      {r && (
        <div className="space-y-4">
          <Hero label="Estimated monthly pension" value={inr(r.monthlyPension)} sub={`from age ${retireAge}, before tax`} />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Stat label="Corpus at retirement" value={inrShort(r.corpus)} tone="blue" note={inr(r.corpus)} />
            <Stat label="Tax-free lump sum" value={inrShort(r.lumpSum)} tone="green" note={`${100 - Math.max(40, num(annuityPct))}% of corpus`} />
            <Stat label="Used for annuity" value={inrShort(r.annuityCorpus)} tone="gray" note={`${Math.max(40, num(annuityPct))}% of corpus`} />
          </div>
          <SplitBar a={r.invested} b={r.gains} aLabel={`Invested ${inrShort(r.invested)}`} bLabel={`Growth ${inrShort(r.gains)}`} />
          <Disclaimer>
            Assumes the same contribution every month for {Math.round(r.months / 12)} years and a constant return. The pension is
            taxable as income; the lump sum (up to 60%) is tax-free.
          </Disclaimer>
        </div>
      )}
    </div>
  );
}
