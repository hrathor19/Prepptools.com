/**
 * Income tax — NEW regime, FY 2025-26 (AY 2026-27), as per Finance Act 2025.
 * Slabs on taxable income after the ₹75,000 standard deduction (salaried).
 */
export const NEW_REGIME_FY = "FY 2025-26";
export const NEW_REGIME_STANDARD_DEDUCTION = 75000;
const REBATE_LIMIT = 1200000;

const SLABS: { upto: number; rate: number }[] = [
  { upto: 400000, rate: 0 },
  { upto: 800000, rate: 0.05 },
  { upto: 1200000, rate: 0.1 },
  { upto: 1600000, rate: 0.15 },
  { upto: 2000000, rate: 0.2 },
  { upto: 2400000, rate: 0.25 },
  { upto: Infinity, rate: 0.3 },
];

export function slabTax(taxable: number) {
  let tax = 0;
  let prev = 0;
  for (const s of SLABS) {
    if (taxable <= prev) break;
    tax += (Math.min(taxable, s.upto) - prev) * s.rate;
    prev = s.upto;
  }
  return tax;
}

// New regime surcharge is capped at 25%.
const SURCHARGE: { above: number; rate: number }[] = [
  { above: 20000000, rate: 0.25 },
  { above: 10000000, rate: 0.15 },
  { above: 5000000, rate: 0.1 },
];

export type TaxBreakdown = { taxable: number; slabTax: number; rebate: number; surcharge: number; cess: number; total: number };

/** Tax on taxable income (already net of the standard deduction). */
export function newRegimeTax(taxable: number): TaxBreakdown {
  taxable = Math.max(0, taxable);
  const base = slabTax(taxable);
  // Section 87A: full rebate up to ₹12L; marginal relief just above it so
  // tax never exceeds the income earned over ₹12L.
  let afterRebate = base;
  if (taxable <= REBATE_LIMIT) afterRebate = 0;
  else afterRebate = Math.min(base, taxable - REBATE_LIMIT);
  const rebate = base - afterRebate;

  // Surcharge with marginal relief at each threshold.
  let surcharge = 0;
  const band = SURCHARGE.find((s) => taxable > s.above);
  if (band) {
    surcharge = afterRebate * band.rate;
    const lower = SURCHARGE.find((s) => s.above < band.above);
    const taxAtThreshold = slabTax(band.above) * (1 + (lower?.rate ?? 0));
    const maxTotal = taxAtThreshold + (taxable - band.above);
    if (afterRebate + surcharge > maxTotal) surcharge = Math.max(0, maxTotal - afterRebate);
  }
  const cess = (afterRebate + surcharge) * 0.04;
  return { taxable, slabTax: base, rebate, surcharge, cess, total: afterRebate + surcharge + cess };
}

// ── Old regime (individuals below 60), FY 2025-26 ─────────────────────────
const OLD_SLABS: { upto: number; rate: number }[] = [
  { upto: 250000, rate: 0 },
  { upto: 500000, rate: 0.05 },
  { upto: 1000000, rate: 0.2 },
  { upto: Infinity, rate: 0.3 },
];
const OLD_SURCHARGE: { above: number; rate: number }[] = [
  { above: 50000000, rate: 0.37 },
  { above: 20000000, rate: 0.25 },
  { above: 10000000, rate: 0.15 },
  { above: 5000000, rate: 0.1 },
];

export function oldSlabTax(taxable: number) {
  let tax = 0;
  let prev = 0;
  for (const s of OLD_SLABS) {
    if (taxable <= prev) break;
    tax += (Math.min(taxable, s.upto) - prev) * s.rate;
    prev = s.upto;
  }
  return tax;
}

/** Old-regime tax on taxable income (after deductions): 87A rebate up to ₹12,500 when taxable ≤ ₹5L, surcharge with marginal relief, 4% cess. */
export function oldRegimeTax(taxable: number): TaxBreakdown {
  taxable = Math.max(0, taxable);
  const base = oldSlabTax(taxable);
  const afterRebate = taxable <= 500000 ? Math.max(0, base - 12500) : base;
  const rebate = base - afterRebate;

  let surcharge = 0;
  const band = OLD_SURCHARGE.find((s) => taxable > s.above);
  if (band) {
    surcharge = afterRebate * band.rate;
    const lower = OLD_SURCHARGE.find((s) => s.above < band.above);
    const taxAtThreshold = oldSlabTax(band.above) * (1 + (lower?.rate ?? 0));
    const maxTotal = taxAtThreshold + (taxable - band.above);
    if (afterRebate + surcharge > maxTotal) surcharge = Math.max(0, maxTotal - afterRebate);
  }
  const cess = (afterRebate + surcharge) * 0.04;
  return { taxable, slabTax: base, rebate, surcharge, cess, total: afterRebate + surcharge + cess };
}
