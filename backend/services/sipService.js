// ============================================================
// services/sipService.js – SIP financial calculation engine
// ============================================================

/**
 * Future Value of SIP using standard compound-interest formula:
 * FV = P × [(1+r)^n – 1] / r × (1+r)
 *
 * @param {number} monthly       - Monthly SIP amount (₹)
 * @param {number} annualReturn  - Expected annual return (%)
 * @param {number} years         - Investment duration (years)
 * @returns {number} Future value in ₹
 */
function sipFutureValue(monthly, annualReturn, years) {
  const r = annualReturn / 100 / 12;
  const n = years * 12;
  if (r === 0) return monthly * n;
  return monthly * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
}

/**
 * Full SIP projection with year-by-year data + inflation-adjusted value.
 * @param {object} params
 * @returns {object} Complete projection report
 */
function calculateSIPProjection({ monthlyAmount, annualReturn, years }) {
  const fv        = sipFutureValue(monthlyAmount, annualReturn, years);
  const invested  = monthlyAmount * years * 12;
  const returns   = fv - invested;
  const absReturn = ((returns / invested) * 100).toFixed(1);
  const cagr      = ((Math.pow(fv / invested, 1 / years) - 1) * 100).toFixed(2);

  // Inflation-adjusted (assuming 6% CPI)
  const realValue = fv / Math.pow(1.06, years);

  // Year-by-year breakdown
  const yearlyData = Array.from({ length: years }, (_, i) => {
    const y    = i + 1;
    const val  = sipFutureValue(monthlyAmount, annualReturn, y);
    const inv  = monthlyAmount * y * 12;
    return { year: y, invested: Math.round(inv), value: Math.round(val), gains: Math.round(val - inv) };
  });

  return {
    monthlyAmount,
    annualReturn,
    years,
    futureValue      : Math.round(fv),
    totalInvested    : Math.round(invested),
    totalReturns     : Math.round(returns),
    absoluteReturn   : absReturn,
    cagr,
    inflationAdjusted: Math.round(realValue),
    yearlyData,
  };
}

/**
 * Calculate the monthly SIP needed to reach a target corpus.
 * @param {number} targetAmount  - Target corpus (₹)
 * @param {number} annualReturn  - Expected return (%)
 * @param {number} years         - Time horizon (years)
 * @returns {number} Required monthly SIP
 */
function requiredSIP(targetAmount, annualReturn, years) {
  const r = annualReturn / 100 / 12;
  const n = years * 12;
  if (r === 0) return Math.ceil(targetAmount / n);
  return Math.ceil(targetAmount / (((Math.pow(1 + r, n) - 1) / r) * (1 + r)));
}

module.exports = { sipFutureValue, calculateSIPProjection, requiredSIP };
