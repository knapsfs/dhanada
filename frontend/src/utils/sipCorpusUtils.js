/**
 * SIP Estimated Future Corpus Calculator Game utilities.
 *
 * Uses the standard compound SIP formula with an assumed 12% p.a. effective
 * annualized return (monthly rate r = (1 + 0.12)^(1/12) - 1) and end-of-month
 * installments, which matches KNAPS SipCalculator.jsx and reproduces all 64
 * reference comparison table cells cleanly.
 */

export const ASSUMED_ANNUAL_RETURN = 12;

export const TENURE_OPTIONS = [
  { years: 5, label: '5 Years' },
  { years: 10, label: '10 Years' },
  { years: 15, label: '15 Years' },
  { years: 20, label: '20 Years' },
  { years: 25, label: '25 Years' },
  { years: 30, label: '30 Years' },
  { years: 35, label: '35 Years' },
  { years: 40, label: '40 Years' },
];

export const SIP_AMOUNT_OPTIONS = [
  { amount: 5000, label: '₹5,000', shortLabel: '₹5K' },
  { amount: 10000, label: '₹10,000', shortLabel: '₹10K' },
  { amount: 20000, label: '₹20,000', shortLabel: '₹20K' },
  { amount: 50000, label: '₹50,000', shortLabel: '₹50K' },
  { amount: 100000, label: '₹1 Lakh', shortLabel: '₹1 Lakh' },
  { amount: 150000, label: '₹1.5 Lakh', shortLabel: '₹1.5 Lakh' },
  { amount: 200000, label: '₹2 Lakh', shortLabel: '₹2 Lakh' },
  { amount: 300000, label: '₹3 Lakh', shortLabel: '₹3 Lakh' },
];

/**
 * Computes total principal invested over the full SIP tenure.
 */
export function calculateTotalInvestment(monthlySip, years) {
  return Number(monthlySip || 0) * Number(years || 0) * 12;
}

/**
 * Calculates full-precision SIP estimated future corpus breakdown.
 * Keeps full floating-point precision internally and leaves rounding for display.
 */
export function calculateSIPCorpus(
  monthlySip,
  years,
  annualReturnPct = ASSUMED_ANNUAL_RETURN
) {
  const sip = Number(monthlySip) || 0;
  const durationYears = Number(years) || 0;
  const months = durationYears * 12;
  const annualRate = Number(annualReturnPct) || 0;
  const monthlyRate = annualRate > 0 ? Math.pow(1 + annualRate / 100, 1 / 12) - 1 : 0;

  const totalInvestment = calculateTotalInvestment(sip, durationYears);
  const futureValue =
    monthlyRate === 0
      ? totalInvestment
      : sip * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate);
  const wealthGained = Math.max(0, futureValue - totalInvestment);

  return {
    monthlySip: sip,
    years: durationYears,
    months,
    annualReturnPct: annualRate,
    monthlyRate,
    futureValue,
    totalInvestment,
    wealthGained,
  };
}

/**
 * Formats a Rupee value into compact Indian units for table cells (e.g., "₹45.56 L", "₹4.56 Cr").
 */
export function formatCompactCorpus(value) {
  const num = Number(value) || 0;
  if (num >= 1e7) {
    return `₹${(num / 1e7).toFixed(2)} Cr`;
  }
  return `₹${(num / 1e5).toFixed(2)} L`;
}

/**
 * Formats a Rupee value for the summary headline (e.g., "₹4.56 Crore", "₹45.56 Lakh").
 */
export function formatSummaryHeadline(value) {
  const num = Number(value) || 0;
  if (num >= 1e7) {
    return `₹${(num / 1e7).toFixed(2)} Crore`;
  }
  return `₹${(num / 1e5).toFixed(2)} Lakh`;
}

/**
 * Formats a Rupee amount with Indian digit grouping (e.g., "₹1,20,00,000").
 */
export function formatIndianCurrency(value) {
  const rounded = Math.round(Number(value) || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(rounded);
}

/**
 * Fisher-Yates shuffle returning a shallow-copied randomized array.
 */
export function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Generates the structured 8x8 comparison table rows for all tenure & SIP combinations.
 */
export function buildCorpusMatrix(annualReturnPct = ASSUMED_ANNUAL_RETURN) {
  return TENURE_OPTIONS.map((tenure) => ({
    years: tenure.years,
    label: tenure.label,
    cells: SIP_AMOUNT_OPTIONS.map((sip) => {
      const calc = calculateSIPCorpus(sip.amount, tenure.years, annualReturnPct);
      return {
        years: tenure.years,
        amount: sip.amount,
        shortAmountLabel: sip.shortLabel,
        futureValue: calc.futureValue,
        formatted: formatCompactCorpus(calc.futureValue),
      };
    }),
  }));
}
