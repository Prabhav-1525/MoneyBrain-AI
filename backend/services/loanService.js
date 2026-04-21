// ============================================================
// services/loanService.js – Loan eligibility engine (Indian banking)
// ============================================================

// Current indicative rates from major Indian banks (update periodically)
const BANK_RATES = {
  home     : { SBI: 8.50, HDFC: 8.75, ICICI: 8.75, Kotak: 8.75, LIC: 8.50, Axis: 8.75 },
  personal : { SBI: 11.00, HDFC: 10.50, ICICI: 10.75, Kotak: 10.99, Axis: 10.49 },
  car      : { SBI: 8.85, HDFC: 8.75, ICICI: 8.80, Kotak: 8.85, Axis: 8.70 },
  education: { SBI: 8.15, HDFC: 9.55, ICICI: 9.00, Axis: 13.70 },
};

// CIBIL score bands (RBI / CRIF standards)
function getCibilRating(score) {
  if (score >= 800) return { rating: 'Excellent', rateAdj: 0.00, color: 'green' };
  if (score >= 750) return { rating: 'Very Good',  rateAdj: 0.25, color: 'teal' };
  if (score >= 700) return { rating: 'Good',        rateAdj: 0.50, color: 'blue' };
  if (score >= 650) return { rating: 'Fair',         rateAdj: 1.00, color: 'yellow' };
  if (score >= 600) return { rating: 'Poor',         rateAdj: 2.00, color: 'orange' };
  return              { rating: 'Very Poor',  rateAdj: 3.00, color: 'red' };
}

/**
 * EMI using reducing-balance formula.
 * @param {number} principal  - Loan amount (₹)
 * @param {number} annualRate - Interest rate (%)
 * @param {number} months     - Tenure in months
 */
function calculateEMI(principal, annualRate, months) {
  const r = annualRate / 100 / 12;
  if (r === 0) return principal / months;
  return (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
}

/**
 * Full loan eligibility report.
 * @param {object} params - { income, creditScore, loanAmount, tenure, loanType, annualRate }
 * @returns {object} Eligibility report
 */
function calculateLoanEligibility({ income, creditScore, loanAmount, tenure, loanType = 'home', annualRate }) {
  const cibilInfo   = getCibilRating(creditScore);
  const baseRate    = annualRate || BANK_RATES[loanType]?.SBI || 9.0;
  const adjRate     = baseRate + cibilInfo.rateAdj;
  const months      = tenure * 12;

  const emi          = calculateEMI(loanAmount, adjRate, months);
  const totalPayment = emi * months;
  const totalInterest= totalPayment - loanAmount;
  const dtiRatio     = (emi / income) * 100;

  // Indian banks use FOIR (Fixed Obligation to Income Ratio) ≤ 40–50%
  const maxEMI          = income * 0.40;
  const r               = adjRate / 100 / 12;
  const maxLoan         = maxEMI * ((Math.pow(1 + r, months) - 1) / (r * Math.pow(1 + r, months)));
  const eligible        = dtiRatio <= 40 && creditScore >= 650;
  const marginal        = !eligible && dtiRatio <= 50 && creditScore >= 700;
  const affordability   = Math.max(0, Math.min(100, Math.round(
    (40 - dtiRatio) * 1.5 + ((creditScore - 600) / 3)
  )));

  const tips = [];
  if (!eligible) {
    if (creditScore < 700) tips.push('Improve CIBIL score: pay all dues on time, keep credit utilisation < 30%.');
    if (dtiRatio > 40)     tips.push('Reduce existing EMIs or increase income to bring FOIR below 40%.');
    tips.push('Consider a joint application with a co-applicant (spouse/parent) to increase eligibility.');
  } else {
    tips.push(`CIBIL ${creditScore} qualifies you for preferential rates at SBI/HDFC.`);
    if (loanType === 'home') tips.push('Claim deduction: ₹2L on interest under Sec 24(b) + ₹1.5L principal under 80C.');
    tips.push('Compare final offers from at least 3 banks before signing.');
  }

  return {
    eligible, marginal,
    emi           : Math.round(emi),
    totalPayment  : Math.round(totalPayment),
    totalInterest : Math.round(totalInterest),
    dtiRatio      : dtiRatio.toFixed(1),
    adjustedRate  : adjRate.toFixed(2),
    maxEligibleLoan: Math.round(maxLoan),
    affordabilityScore: affordability,
    cibilInfo,
    bankRates     : BANK_RATES[loanType] || BANK_RATES.home,
    tips,
  };
}

module.exports = { calculateLoanEligibility, calculateEMI, getCibilRating };
