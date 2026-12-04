/** HRA exemption, section 10(13A) — old tax regime only. All amounts per year. */
export type HraInput = { basicDa: number; hraReceived: number; rentPaid: number; metro: boolean };
export type HraResult = {
  rules: { label: string; value: number }[];
  exempt: number;
  taxable: number;
  limitingRule: number; // index into rules
};

export function calculateHra({ basicDa, hraReceived, rentPaid, metro }: HraInput): HraResult {
  const rules = [
    { label: "Actual HRA received", value: hraReceived },
    { label: "Rent paid − 10% of basic + DA", value: Math.max(0, rentPaid - 0.1 * basicDa) },
    { label: `${metro ? "50" : "40"}% of basic + DA (${metro ? "metro" : "non-metro"})`, value: (metro ? 0.5 : 0.4) * basicDa },
  ];
  const exempt = Math.max(0, Math.min(...rules.map((r) => r.value)));
  const limitingRule = rules.findIndex((r) => r.value === Math.min(...rules.map((x) => x.value)));
  return { rules, exempt, taxable: Math.max(0, hraReceived - exempt), limitingRule };
}
