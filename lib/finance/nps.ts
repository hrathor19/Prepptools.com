/** National Pension System (Tier I) projection. */
export const NPS_MIN_ANNUITY_PCT = 40;

export type NpsInput = {
  monthly: number;          // your contribution
  employerMonthly: number;  // optional employer contribution
  currentAge: number;
  retirementAge: number;    // 60 by default
  returnPct: number;        // expected annual return
  annuityPct: number;       // share of corpus used to buy an annuity (≥ 40)
  annuityRatePct: number;   // annuity rate
};

export type NpsResult = {
  months: number;
  invested: number;
  corpus: number;
  gains: number;
  lumpSum: number;
  annuityCorpus: number;
  monthlyPension: number;
};

export function calculateNps(i: NpsInput): NpsResult {
  const months = Math.max(0, (i.retirementAge - i.currentAge) * 12);
  const P = i.monthly + i.employerMonthly;
  const r = i.returnPct / 100 / 12;
  // Contributions at the start of each month.
  const corpus = r === 0 ? P * months : P * ((Math.pow(1 + r, months) - 1) / r) * (1 + r);
  const invested = P * months;
  const annuityPct = Math.min(100, Math.max(NPS_MIN_ANNUITY_PCT, i.annuityPct));
  const annuityCorpus = corpus * (annuityPct / 100);
  return {
    months,
    invested,
    corpus,
    gains: corpus - invested,
    lumpSum: corpus - annuityCorpus,
    annuityCorpus,
    monthlyPension: (annuityCorpus * (i.annuityRatePct / 100)) / 12,
  };
}
