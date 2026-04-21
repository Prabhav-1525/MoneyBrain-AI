const Groq = require('groq-sdk');

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const MODEL = 'llama-3.3-70b-versatile'; // free & fast on Groq

// Financial chatbot
const getChatbotResponse = async (userMessage, financialProfile = {}) => {
  const systemPrompt = `You are MoneyBrain AI, an expert Indian financial advisor.
You have deep knowledge of:
- Indian stock markets (NSE, BSE)
- Mutual funds, SIPs, ELSS, PPF, NPS
- Indian tax laws (80C, 80D deductions)
- RBI regulations and SEBI guidelines
- Indian banks: SBI, HDFC, ICICI, Kotak
Always respond in simple English with Indian Rupee (₹) context.`;

  const userContext = financialProfile.monthly_income
    ? `User profile: Income ₹${financialProfile.monthly_income}/month,
       Savings ₹${financialProfile.monthly_savings}/month,
       Age ${financialProfile.age},
       Risk tolerance: ${financialProfile.risk_tolerance}`
    : '';

  const response = await groq.chat.completions.create({
    model: MODEL,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userContext ? `${userContext}\n\n${userMessage}` : userMessage },
    ],
    max_tokens: 1000,
    temperature: 0.7,
  });

  return response.choices[0].message.content;
};

// Portfolio optimization
const getPortfolioOptimization = async (financialProfile) => {
  const prompt = `Analyze this Indian investor's profile and recommend an optimized portfolio.

Profile:
- Monthly Income: ₹${financialProfile.monthly_income}
- Monthly Savings: ₹${financialProfile.monthly_savings}
- Age: ${financialProfile.age}
- Risk Tolerance: ${financialProfile.risk_tolerance}
- Investment Goal: ${financialProfile.investment_goal}
- Time Horizon: ${financialProfile.investment_horizon} years

Return ONLY a JSON object (no markdown, no backticks) with this exact structure:
{
  "allocation": {
    "mutual_funds": 40,
    "stocks": 30,
    "index_funds": 20,
    "debt": 10
  },
  "recommendations": ["tip1", "tip2", "tip3"],
  "expected_return": "12-15% annually",
  "risk_level": "Moderate",
  "advice": "2-3 sentence summary"
}`;

  const response = await groq.chat.completions.create({
    model: MODEL,
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 1000,
    temperature: 0.3,
  });

  const text = response.choices[0].message.content;
  const clean = text.replace(/```json|```/g, '').trim();
  return JSON.parse(clean);
};

// Document analysis
const analyzeDocument = async (documentText, documentType) => {
  const prompt = `Analyze this Indian financial document (${documentType}) and extract key insights.

Document:
${documentText}

Return ONLY a JSON object (no markdown, no backticks) with this structure:
{
  "summary": "brief summary",
  "key_figures": {"income": 0, "expenses": 0, "savings": 0},
  "insights": ["insight1", "insight2"],
  "recommendations": ["rec1", "rec2"],
  "red_flags": ["flag1"]
}`;

  const response = await groq.chat.completions.create({
    model: MODEL,
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 1000,
    temperature: 0.3,
  });

  const text = response.choices[0].message.content;
  const clean = text.replace(/```json|```/g, '').trim();
  return JSON.parse(clean);
};

// Risk profile analysis
const getRiskProfileAnalysis = async (answers) => {
  const prompt = `Based on these risk assessment answers from an Indian investor, determine their risk profile.

Answers: ${JSON.stringify(answers)}

Return ONLY a JSON object (no markdown, no backticks):
{
  "risk_profile": "Conservative/Moderate/Aggressive",
  "score": 65,
  "description": "explanation",
  "recommended_allocation": {
    "equity": 60,
    "debt": 30,
    "gold": 10
  },
  "suitable_instruments": ["PPF", "ELSS", "Nifty 50 Index Fund"]
}`;

  const response = await groq.chat.completions.create({
    model: MODEL,
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 800,
    temperature: 0.3,
  });

  const text = response.choices[0].message.content;
  const clean = text.replace(/```json|```/g, '').trim();
  return JSON.parse(clean);
};

module.exports = {
  getChatbotResponse,
  getPortfolioOptimization,
  analyzeDocument,
  getRiskProfileAnalysis,
};