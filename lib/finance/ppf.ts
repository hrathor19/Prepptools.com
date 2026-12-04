/** Public Provident Fund. Interest is compounded annually (credited 31 March). */
export const PPF_MIN_YEARLY = 500;
export const PPF_MAX_YEARLY = 150000;

export type PpfInput = {
  amount: number;            // per deposit
  frequency: "yearly" | "monthly";
  ratePct: number;           // annual rate, e.g. 7.1
  extensions: number;        // 5-year blocks after the 15-year term
  depositDuringExtension: boolean;
};

export type PpfYear = { year: number; deposit: number; interest: number; balance: number };
export type PpfResult = { years: PpfYear[]; invested: number; interest: number; maturity: number; yearlyDeposit: number };

export function yearlyDeposit(input: Pick<PpfInput, "amount" | "frequency">) {
  return input.frequency === "yearly" ? input.amount : input.amount * 12;
}

/**
 * Yearly: deposit before 5 April, so it earns the full year's interest.
 * Monthly: deposited before the 5th of each month; interest is calculated on
 * each month's balance at rate/12 and credited at year end (post-office rule).
 */
export function calculatePpf(input: PpfInput): PpfResult {
  const r = input.ratePct / 100;
  const totalYears = 15 + 5 * input.extensions;
  const years: PpfYear[] = [];
  let balance = 0;
  let invested = 0;
  for (let y = 1; y <= totalYears; y++) {
    const depositing = y <= 15 || input.depositDuringExtension;
    let deposit = 0;
    let interest = 0;
    if (input.frequency === "yearly") {
      deposit = depositing ? input.amount : 0;
      interest = (balance + deposit) * r;
    } else {
      let running = balance;
      for (let m = 0; m < 12; m++) {
        if (depositing) {
          running += input.amount;
          deposit += input.amount;
        }
        interest += (running * r) / 12;
      }
    }
    invested += deposit;
    balance += deposit + interest;
    years.push({ year: y, deposit, interest, balance });
  }
  return { years, invested, interest: balance - invested, maturity: balance, yearlyDeposit: yearlyDeposit(input) };
}
