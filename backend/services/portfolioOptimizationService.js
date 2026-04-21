// ============================================================
// services/portfolioOptimizationService.js
// Combines AI + math for portfolio recommendations
// ============================================================
const { generatePortfolioOptimization } = require('./geminiService');
const { sipFutureValue } = require('./sipService');

// Default allocations when AI is unavailable
const DEFAULT_ALLOC = {
  conservative: [
    { category: 'Debt Mutual Funds',  percentage: 40, color: '#3b82f6', expectedReturn: 7  },
    { category: 'Large Cap Equity',   percentage: 25, color: '#00d4b4', expectedReturn: 11 },
    { category: 'PPF / EPF',          percentage: 20, color: '#f59e0b', expectedReturn: 7.1},
    { category: 'Gold (SGB)',         percentage: 10, color: '#eab308', expectedReturn: 8  },
    { category: 'Liquid Fund / FD',   percentage:  5, color: '#8b5cf6', expectedReturn: 6  },
  ],
  moderate: [
    { category: 'Large Cap / Index',  percentage: 35, color: '#00d4b4', expectedReturn: 12 },
    { category: 'Mid Cap Equity',     percentage: 20, color: '#3b82f6', expectedReturn: 14 },
    { category: 'Debt Funds',         percentage: 25, color: '#f59e0b', expectedReturn: 7  },
    { category: 'Gold (SGB)',         percentage: 10, color: '#eab308', expectedReturn: 8  },
    { category: 'ELSS (80C)',         percentage: 10, color: '#ec4899', expectedReturn: 13 },
  ],
  aggressive: [
    { category: 'Mid & Small Cap',    percentage: 35, color: '#00d4b4', expectedReturn: 16 },
    { category: 'Large Cap Equity',   percentage: 30, color: '#3b82f6', expectedReturn: 12 },
    { category: 'International Funds',percentage: 15, color: '#f59e0b', expectedReturn: 13 },
    { category: 'ELSS (80C)',         percentage: 12, color: '#ec4899', expectedReturn: 14 },
    { category: 'Debt / Bonds',       percentage:  8, color: '#8b5cf6', expectedReturn: 7  },
  ],
};

const DEFAULT_PICKS = {
  conservative: ['SBI Magnum Gilt Fund', 'HDFC Short Term Debt Fund', 'SBI Nifty 50 Index Fund', 'SGB (Sovereign Gold Bond)'],
  moderate    : ['Mirae Asset Large Cap Fund', 'Parag Parikh Flexi Cap Fund', 'Axis ELSS Tax Saver', 'SBI Nifty Index Fund'],
  aggressive  : ['Nippon India Small Cap Fund', 'Quant Mid Cap Fund', 'Motilal Oswal NASDAQ 100 FOF', 'Axis Midcap Fund'],
};

/**
 * Generate an optimised portfolio.
 * Tries Gemini AI first; falls back to deterministic defaults.
 */
async function generateOptimizedPortfolio(userProfile) {
  const { income, savings, age, riskTolerance = 'moderate', goal, timeHorizon = 10, existingInvestments } = userProfile;
  const riskKey = riskTolerance.toLowerCase();

  // Blended return from default allocation
  const baseAlloc   = DEFAULT_ALLOC[riskKey] || DEFAULT_ALLOC.moderate;
  const blended     = baseAlloc.reduce((s, a) => s + (a.percentage / 100) * a.expectedReturn, 0);
  const monthlySIP  = Math.round((savings || 0) * 0.8);

  let aiData = null;
  try {
    aiData = await generatePortfolioOptimization({ income, savings, age, riskTolerance, goal, timeHorizon, existingInvestments });
  } catch (err) {
    console.warn('Gemini portfolio unavailable, using defaults:', err.message);
  }

  return {
    allocation        : aiData?.allocation    || baseAlloc,
    expectedAnnualReturn: aiData?.expectedAnnualReturn || `${blended.toFixed(1)}%`,
    riskLevel         : aiData?.riskLevel     || riskTolerance,
    summary           : aiData?.summary       || `A ${riskTolerance} portfolio optimised for Indian markets, targeting ${goal}.`,
    topPicks          : aiData?.topPicks      || DEFAULT_PICKS[riskKey] || DEFAULT_PICKS.moderate,
    taxTip            : aiData?.taxTip        || 'Invest ₹1.5L in ELSS to fully utilise Section 80C deduction.',
    rebalanceFrequency: aiData?.rebalanceFrequency || 'Every 6 months',
    projections: {
      monthlySIP,
      blendedReturn: blended.toFixed(2),
      fv10 : Math.round(sipFutureValue(monthlySIP, blended, 10)),
      fv20 : Math.round(sipFutureValue(monthlySIP, blended, 20)),
    },
  };
}

module.exports = { generateOptimizedPortfolio };
