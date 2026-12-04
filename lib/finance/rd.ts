/** Recurring deposit with quarterly compounding (standard Indian bank convention). */
export type RdRow = { month: number; deposited: number; balance: number };
export type RdResult = { invested: number; maturity: number; interest: number; schedule: RdRow[] };

/**
 * Each instalment compounds quarterly for the months it stays deposited:
 *   M = Σ P × (1 + r/4)^(4 × monthsRemaining / 12)
 * The schedule shows the value each month would have if the RD closed then
 * (interest on whole quarters only, as banks credit it).
 */
export function calculateRd(monthly: number, ratePct: number, months: number): RdResult {
  const q = ratePct / 100 / 4;
  let maturity = 0;
  for (let i = 0; i < months; i++) maturity += monthly * Math.pow(1 + q, (months - i) / 3);

  const schedule: RdRow[] = [];
  let balance = 0;
  let accrued = 0;
  for (let m = 1; m <= months; m++) {
    balance += monthly;
    accrued += balance * (q / 3); // simple interest for the month, credited each quarter
    if (m % 3 === 0 || m === months) {
      balance += accrued;
      accrued = 0;
    }
    schedule.push({ month: m, deposited: monthly * m, balance });
  }
  const invested = monthly * months;
  return { invested, maturity, interest: maturity - invested, schedule };
}
