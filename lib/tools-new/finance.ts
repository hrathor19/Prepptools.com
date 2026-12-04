import { CalendarSync, HandCoins, House, HousePlus, PiggyBank, Sunset, Wallet } from "lucide-react";
import type { ToolGroup } from "../tool-types";

export const group: ToolGroup = {
  tools: [
    {
      slug: "ppf-calculator",
      name: "PPF Calculator",
      description: "Calculate PPF maturity, interest and year-by-year balance for yearly or monthly deposits, including 5-year extensions.",
      category: "finance",
      icon: "PiggyBank",
      tags: ["ppf calculator", "public provident fund calculator", "ppf interest calculator", "ppf maturity calculator", "ppf calculator sbi", "ppf extension calculator"],
    },
    {
      slug: "rd-calculator",
      name: "RD Calculator",
      description: "Find the maturity value and interest on a recurring deposit with quarterly compounding, plus a month-by-month schedule.",
      category: "finance",
      icon: "CalendarSync",
      tags: ["rd calculator", "recurring deposit calculator", "rd interest calculator", "post office rd calculator", "sbi rd calculator", "rd maturity calculator"],
    },
    {
      slug: "hra-exemption-calculator",
      name: "HRA Exemption Calculator",
      description: "Work out how much of your HRA is tax-exempt under section 10(13A) for metro and non-metro cities, with each rule shown.",
      category: "finance",
      icon: "House",
      tags: ["hra calculator", "hra exemption calculator", "hra tax exemption", "house rent allowance calculator", "hra calculation", "section 10(13a)"],
    },
    {
      slug: "gratuity-calculator",
      name: "Gratuity Calculator",
      description: "Calculate gratuity under the Payment of Gratuity Act using the 15/26 formula, with eligibility, rounding and the ₹20 lakh tax-free limit.",
      category: "finance",
      icon: "HandCoins",
      tags: ["gratuity calculator", "gratuity calculation formula", "gratuity calculator india", "gratuity eligibility", "gratuity amount", "15/26 gratuity"],
    },
    {
      slug: "nps-calculator",
      name: "NPS Calculator",
      description: "Estimate your NPS corpus, tax-free lump sum and monthly pension at retirement from your contribution, age and expected returns.",
      category: "finance",
      icon: "Sunset",
      tags: ["nps calculator", "national pension scheme calculator", "nps pension calculator", "nps return calculator", "nps annuity calculator", "retirement calculator india"],
    },
    {
      slug: "home-loan-prepayment-calculator",
      name: "Home Loan Prepayment Calculator",
      description: "See how much interest and time a one-time or recurring home loan prepayment saves — reduce your tenure or your EMI.",
      category: "finance",
      icon: "HousePlus",
      tags: ["home loan prepayment calculator", "loan prepayment calculator", "part payment calculator", "home loan part payment", "reduce emi or tenure", "prepay home loan"],
    },
    {
      slug: "in-hand-salary-calculator",
      name: "In-Hand Salary Calculator",
      description: "Convert CTC to monthly take-home salary under the new tax regime (FY 2025-26), with PF, professional tax and income tax.",
      category: "finance",
      icon: "Wallet",
      tags: ["in hand salary calculator", "ctc to in hand salary", "take home salary calculator", "salary calculator new regime", "ctc calculator", "net salary calculator india"],
    },
  ],

  descriptions: {
    "ppf-calculator": {
      howItWorks:
        "Enter your yearly or monthly deposit, the PPF interest rate and whether you'll extend the account after 15 years. The calculator compounds interest annually, as India Post and banks do: yearly deposits made before 5 April earn the full year's interest, and monthly deposits earn interest on each month's balance, credited every 31 March. You get the maturity value, total interest and a year-by-year balance table.",
      whyUse:
        "PPF is one of the few EEE investments in India — your deposit, the interest and the maturity amount are all tax-free. Seeing the year-by-year growth helps you decide how much to deposit, whether to deposit as a lump sum before 5 April, and whether a 5-year extension is worth it.",
    },
    "rd-calculator": {
      howItWorks:
        "Enter your monthly deposit, the bank's RD interest rate and the tenure. Each instalment earns interest compounded every quarter for as long as it stays in the account — the method used by most Indian banks and India Post. The tool adds up every instalment to give the maturity value, and shows how the balance grows month by month.",
      whyUse:
        "A recurring deposit builds a savings habit with a guaranteed return. Comparing tenures and rates across banks before you open an RD shows exactly how much interest you'll earn, so you can match the maturity date to a goal like a holiday, a gadget or an emergency fund.",
    },
    "hra-exemption-calculator": {
      howItWorks:
        "Enter your basic salary plus DA, the HRA you receive, the rent you pay and whether you live in a metro. Under section 10(13A), the exempt HRA is the lowest of three amounts: the actual HRA received, rent paid minus 10% of basic + DA, and 50% (metro) or 40% (non-metro) of basic + DA. The tool shows all three, highlights the one that applies, and gives your exempt and taxable HRA.",
      whyUse:
        "HRA is often the biggest tax saving for salaried renters under the old regime. Knowing your exempt amount helps you submit the right rent proof, decide between the old and new regimes, and see how a rent change affects your tax.",
    },
    "gratuity-calculator": {
      howItWorks:
        "Enter your last drawn basic salary plus DA and your length of service, as years and months or as joining and leaving dates. For employers covered by the Payment of Gratuity Act, gratuity = last drawn salary × 15/26 × years of service, with more than 6 months counted as a full year. For employers not covered, it's average salary × 15/30 × completed years. The tool checks the 5-year eligibility rule and splits the amount into tax-free and taxable parts.",
      whyUse:
        "Gratuity can be a large part of what you receive when you leave a job, but the formula and rounding rules are easy to get wrong. Checking it before you resign or negotiate a full-and-final settlement means you know what you're owed — and whether staying a few more months pushes you into the next year.",
    },
    "nps-calculator": {
      howItWorks:
        "Enter your monthly contribution, any employer contribution, your age, retirement age, expected return and the share of the corpus you'll use to buy an annuity (at least 40%). The calculator grows your contributions monthly until retirement, then splits the corpus into a tax-free lump sum and an annuity, and estimates the monthly pension that annuity pays.",
      whyUse:
        "NPS is a low-cost retirement product with extra tax benefits — ₹50,000 under 80CCD(1B) in the old regime, and employer contributions under 80CCD(2) in both regimes. Projecting the pension shows whether your current contribution is enough and how much starting earlier or raising it changes the outcome.",
    },
    "home-loan-prepayment-calculator": {
      howItWorks:
        "Enter your outstanding loan, interest rate and remaining tenure, then add a one-time prepayment, a recurring one (monthly or yearly), or both. Choose whether the bank should keep your EMI and shorten the loan, or keep the end date and lower the EMI. The tool runs the full amortisation month by month with and without prepayment and shows the interest saved, the new tenure or EMI, and a yearly schedule.",
      whyUse:
        "Prepaying even a small amount early in a home loan saves a surprising amount of interest, because most of each early EMI goes to interest. Comparing 'reduce tenure' with 'reduce EMI' shows which suits you — reducing tenure almost always saves more interest.",
    },
    "in-hand-salary-calculator": {
      howItWorks:
        "Enter your annual CTC, the basic salary percentage from your offer letter and your state. The calculator removes employer PF and gratuity (if they're part of your CTC), then deducts employee PF, professional tax and income tax under the new regime for FY 2025-26 — including the ₹75,000 standard deduction, the section 87A rebate with marginal relief, surcharge and 4% cess. You get monthly and yearly take-home pay with a line-by-line breakdown.",
      whyUse:
        "An offer letter's CTC is not what reaches your bank account. Knowing your real monthly take-home helps you compare job offers, negotiate salary, plan rent and EMIs, and understand exactly where the difference goes.",
    },
  },

  faqs: {
    "ppf-calculator": [
      { q: "How is PPF interest calculated?", a: "Interest is calculated monthly on the lowest balance between the 5th and the last day of the month, and credited once a year on 31 March. Depositing before the 5th of a month (or before 5 April for a yearly deposit) earns interest for that full month." },
      { q: "What is the current PPF interest rate?", a: "The Government sets the PPF rate every quarter. It has been 7.1% per annum since April 2020 — check the latest notification from the Ministry of Finance or India Post, and enter it in the calculator." },
      { q: "What are the minimum and maximum PPF deposits?", a: "At least ₹500 and at most ₹1,50,000 per financial year, in a lump sum or instalments. Deposits above ₹1.5 lakh don't earn interest and aren't eligible for the section 80C deduction." },
      { q: "Is PPF maturity tax-free?", a: "Yes. PPF has EEE status: deposits qualify for the section 80C deduction (old regime), and the interest and maturity amount are fully tax-free." },
      { q: "Can I extend my PPF account after 15 years?", a: "Yes, in blocks of 5 years, with or without fresh deposits. To keep depositing you must submit Form H within one year of maturity; without it, the balance keeps earning interest but you can't add money." },
      { q: "Can I withdraw from PPF before 15 years?", a: "Partial withdrawals are allowed from the 7th financial year — up to 50% of the balance at the end of the 4th year before, or of the previous year, whichever is lower. Premature closure is allowed after 5 years for specific reasons, with 1% less interest." },
    ],
    "rd-calculator": [
      { q: "How is RD interest calculated in India?", a: "Most banks and India Post compound RD interest quarterly. Each instalment earns interest for the months it stays deposited: maturity = Σ P × (1 + r/4)^(months remaining ÷ 3), where P is the monthly deposit and r the annual rate." },
      { q: "Is RD interest taxable?", a: "Yes. It's added to your income and taxed at your slab rate. Banks deduct 10% TDS if interest from all your deposits there exceeds ₹40,000 in a year (₹50,000 for senior citizens); submit Form 15G/15H if your income is below the taxable limit." },
      { q: "What happens if I miss an RD instalment?", a: "Banks usually charge a small penalty per missed instalment, and after several missed months the RD may be closed early. India Post charges a default fee and allows up to 4 defaults." },
      { q: "RD or FD — which earns more?", a: "For the same rate and total amount, an FD earns more because the whole amount is invested from day one; in an RD, later instalments earn interest for fewer months. An RD suits you when you're saving from monthly income." },
      { q: "Can I break an RD early?", a: "Yes, most banks allow premature closure, usually paying interest at a rate 0.5–1% lower than the applicable rate for the period the money actually stayed deposited." },
    ],
    "hra-exemption-calculator": [
      { q: "How is HRA exemption calculated?", a: "The exemption is the lowest of: (1) actual HRA received, (2) rent paid minus 10% of basic salary + DA, and (3) 50% of basic + DA in Delhi, Mumbai, Kolkata or Chennai, or 40% elsewhere. Any HRA above that is taxable." },
      { q: "Can I claim HRA under the new tax regime?", a: "No. HRA exemption under section 10(13A) is available only under the old regime. Under the new regime, the whole HRA is taxable." },
      { q: "Which cities count as metro for HRA?", a: "Only Delhi, Mumbai, Kolkata and Chennai get the 50% limit. Bengaluru, Hyderabad, Pune and other cities use 40%, even though they're large." },
      { q: "Do I need my landlord's PAN?", a: "Yes, if the rent you pay exceeds ₹1 lakh in a year (about ₹8,333 a month). You'll also need rent receipts or a rent agreement as proof for your employer." },
      { q: "Can I claim HRA if I pay rent to my parents?", a: "Yes, if you genuinely pay rent and your parent owns the house and declares the rent as income. You can't claim HRA for rent paid to your spouse." },
      { q: "I don't get HRA from my employer. Can I still save tax on rent?", a: "Under the old regime, section 80GG allows a deduction of the lowest of ₹5,000 a month, 25% of total income, or rent paid minus 10% of total income — if you don't receive HRA and don't own a house where you work." },
    ],
    "gratuity-calculator": [
      { q: "What is the gratuity formula?", a: "If your employer is covered by the Payment of Gratuity Act: last drawn basic + DA × 15/26 × years of service. If not covered: average basic + DA of the last 10 months × 15/30 × completed years. 15/26 reflects 15 days' wages for each year, with 26 working days a month." },
      { q: "Who is eligible for gratuity?", a: "Employees with at least 5 years of continuous service with the same employer. The 5-year rule doesn't apply on death or disablement. Several court rulings treat 4 years and 240 days of work as 5 years." },
      { q: "How are extra months counted?", a: "For covered employers, a part year of more than 6 months counts as a full year — so 7 years 7 months counts as 8 years, but 7 years 6 months counts as 7. For employers not covered, only completed years count." },
      { q: "Is gratuity taxable?", a: "For private-sector employees, gratuity up to ₹20 lakh received over your career is tax-free; anything above is taxed at your slab rate. Government employees' gratuity is fully exempt." },
      { q: "Is there a maximum gratuity?", a: "The tax-free limit is ₹20 lakh. An employer can pay more, but the amount above ₹20 lakh is taxable." },
      { q: "When must gratuity be paid?", a: "Within 30 days of it becoming payable. If the employer delays, they must pay simple interest at the rate notified by the Government for the delay." },
    ],
    "nps-calculator": [
      { q: "How is the NPS pension calculated?", a: "At retirement, at least 40% of your corpus must buy an annuity from an insurer. Your monthly pension ≈ annuity amount × annuity rate ÷ 12. For example, ₹40 lakh at a 6% annuity rate gives about ₹20,000 a month." },
      { q: "How much can I withdraw at 60?", a: "Up to 60% of the corpus as a tax-free lump sum; the remaining (at least 40%) buys an annuity. If your total corpus is ₹5 lakh or less, you can withdraw all of it." },
      { q: "What returns does NPS give?", a: "Returns depend on your asset mix and fund manager. Equity-heavy schemes have historically delivered around 9–12% a year over long periods, but returns are market-linked and not guaranteed." },
      { q: "What tax benefits does NPS offer?", a: "Old regime: up to ₹1.5 lakh under 80CCD(1) within the 80C limit, plus an extra ₹50,000 under 80CCD(1B). Both regimes: employer contributions up to 14% of basic + DA under 80CCD(2) (new regime) or 10% (old regime)." },
      { q: "Is the NPS pension taxable?", a: "Yes. The annuity pension is added to your income and taxed at your slab rate. The lump-sum withdrawal at retirement is tax-free." },
      { q: "Can I continue NPS after 60?", a: "Yes, you can defer withdrawal and stay invested up to age 75, and continue contributing up to 70." },
    ],
    "home-loan-prepayment-calculator": [
      { q: "Is it better to reduce EMI or tenure after prepaying?", a: "Reducing tenure saves more interest, because you keep paying the same EMI and the loan closes sooner. Reducing EMI lowers your monthly outgo but saves less. Choose EMI reduction only if you need the cash flow." },
      { q: "Are there prepayment charges on home loans?", a: "RBI rules bar banks and NBFCs from charging foreclosure or prepayment penalties on floating-rate loans taken by individuals. Fixed-rate loans may carry a fee, often 2–3% of the amount prepaid." },
      { q: "When is the best time to prepay?", a: "As early as possible. In the first years of a loan most of each EMI is interest, so prepaying then reduces the principal on which all future interest is charged." },
      { q: "Should I prepay or invest instead?", a: "Compare your loan's interest rate with the post-tax return you expect from investing. Prepaying gives a guaranteed 'return' equal to your loan rate; also consider the tax deductions you lose (section 24(b) interest, 80C principal, both old regime only)." },
      { q: "How does the calculator handle prepayment?", a: "It applies each prepayment to the principal in the month you choose, right after that month's EMI, and recalculates the loan month by month — either keeping the EMI (shorter tenure) or keeping the end date (lower EMI)." },
    ],
    "in-hand-salary-calculator": [
      { q: "How do I calculate in-hand salary from CTC?", a: "In-hand = CTC − employer PF − gratuity (if part of CTC) − employee PF − professional tax − income tax − other deductions. This calculator does each step and shows the monthly and yearly figures." },
      { q: "Is there no tax up to ₹12 lakh in the new regime?", a: "Yes, for FY 2025-26. Taxable income up to ₹12 lakh gets a full rebate under section 87A. Salaried employees also get a ₹75,000 standard deduction, so a gross salary up to ₹12.75 lakh pays no income tax." },
      { q: "What are the new tax regime slabs for FY 2025-26?", a: "Up to ₹4 lakh: nil · ₹4–8 lakh: 5% · ₹8–12 lakh: 10% · ₹12–16 lakh: 15% · ₹16–20 lakh: 20% · ₹20–24 lakh: 25% · above ₹24 lakh: 30%, plus 4% health and education cess." },
      { q: "What is marginal relief?", a: "Just above ₹12 lakh of taxable income, the tax can't exceed the income earned above ₹12 lakh. For example, at ₹12.1 lakh the tax is capped at ₹10,000 (plus cess) rather than the full slab tax of ₹61,500." },
      { q: "Why is PF deducted twice from CTC?", a: "Many companies include the employer's 12% PF contribution in your CTC, so it never reaches your salary account, and they also deduct your own 12% from your salary. Both go into your EPF account." },
      { q: "How much is professional tax?", a: "It's a state tax, capped at ₹2,500 a year. Karnataka, Telangana and West Bengal charge ₹200 a month; Maharashtra charges ₹200 a month plus ₹300 in February; Delhi, Haryana and Uttar Pradesh don't levy it." },
    ],
  },

  icons: { PiggyBank, CalendarSync, House, HandCoins, Sunset, HousePlus, Wallet },

  alsoUsed: {
    "ppf-calculator": ["sip-calculator", "fd-calculator", "nps-calculator"],
    "rd-calculator": ["fd-calculator", "sip-calculator", "ppf-calculator"],
    "hra-exemption-calculator": ["tax-regime-calculator", "in-hand-salary-calculator", "salary-calculator"],
    "gratuity-calculator": ["notice-period-calculator", "in-hand-salary-calculator", "salary-calculator"],
    "nps-calculator": ["ppf-calculator", "sip-calculator", "compound-interest"],
    "home-loan-prepayment-calculator": ["loan-calculator", "loan-eligibility", "compound-interest"],
    "in-hand-salary-calculator": ["tax-regime-calculator", "hra-exemption-calculator", "salary-calculator"],
  },
};
