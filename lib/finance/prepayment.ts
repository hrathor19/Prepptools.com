/** Home loan amortisation with prepayments. */
export type PrepayInput = {
  principal: number;
  ratePct: number;
  tenureMonths: number;
  oneTime?: { amount: number; month: number };                          // paid with that month's EMI
  recurring?: { amount: number; every: "monthly" | "yearly"; startMonth: number };
  mode: "tenure" | "emi";
};

export type YearRow = { year: number; interest: number; principal: number; prepaid: number; balance: number };
export type Schedule = { emi: number; finalEmi: number; months: number; totalInterest: number; totalPaid: number; years: YearRow[] };

export function emiFor(principal: number, monthlyRate: number, months: number) {
  if (months <= 0) return 0;
  if (monthlyRate === 0) return principal / months;
  const f = Math.pow(1 + monthlyRate, months);
  return (principal * monthlyRate * f) / (f - 1);
}

function prepaymentAt(m: number, i: PrepayInput) {
  let extra = 0;
  if (i.oneTime && i.oneTime.amount > 0 && m === i.oneTime.month) extra += i.oneTime.amount;
  const rec = i.recurring;
  if (rec && rec.amount > 0 && m >= rec.startMonth) {
    if (rec.every === "monthly" || (m - rec.startMonth) % 12 === 0) extra += rec.amount;
  }
  return extra;
}

export function amortise(i: PrepayInput, withPrepayments = true): Schedule {
  const r = i.ratePct / 100 / 12;
  let emi = emiFor(i.principal, r, i.tenureMonths);
  const firstEmi = emi;
  let balance = i.principal;
  let totalInterest = 0;
  let totalPaid = 0;
  const years: YearRow[] = [];
  let m = 0;
  while (balance > 0.005 && m < i.tenureMonths * 2) {
    m++;
    const interest = balance * r;
    let principalPart = Math.min(emi - interest, balance);
    if (principalPart < 0) principalPart = 0;
    balance -= principalPart;
    let prepaid = 0;
    if (withPrepayments && balance > 0) {
      prepaid = Math.min(prepaymentAt(m, i), balance);
      balance -= prepaid;
      if (prepaid > 0 && i.mode === "emi" && balance > 0) {
        emi = emiFor(balance, r, i.tenureMonths - m); // keep the original end date
      }
    }
    totalInterest += interest;
    totalPaid += interest + principalPart + prepaid;
    const y = Math.ceil(m / 12);
    const row = years[y - 1] ?? (years[y - 1] = { year: y, interest: 0, principal: 0, prepaid: 0, balance: 0 });
    row.interest += interest;
    row.principal += principalPart;
    row.prepaid += prepaid;
    row.balance = Math.max(0, balance);
  }
  return { emi: firstEmi, finalEmi: emi, months: m, totalInterest, totalPaid, years };
}
