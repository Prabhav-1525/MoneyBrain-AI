// ============================================================
// controllers/advisorController.js – AI financial advice
// ============================================================
const { getChatbotResponse, getPortfolioOptimization } = require('../services/geminiService');
const { supabase }    = require('../services/supabaseService');
const { createError } = require('../middlewares/errorMiddleware');

// POST /api/advisor/analyze
const analyzeProfile = async (req, res, next) => {
  try {
    const { income, expenses, savings, age, riskTolerance, goal, existingInvestments } = req.body;
    const userId = req.user.userId;

    if (!income || !age || !riskTolerance) throw createError('Income, age and risk tolerance are required.', 400);

    // Upsert financial profile
    await supabase.from('financial_profiles').upsert({
      user_id: userId, income, expenses, savings, age,
      risk_tolerance: riskTolerance, goal,
      existing_investments: existingInvestments || 0,
      updated_at: new Date().toISOString(),
    });

    const advice = await getPortfolioOptimization({ 
      monthly_income: income, 
      monthly_savings: savings, 
      age, 
      risk_tolerance: riskTolerance, 
      investment_goal: goal, 
      investment_horizon: 10 
    });

    // Store recommendation
    await supabase.from('ai_recommendations').insert([{
      user_id : userId, type: 'profile_analysis',
      recommendation: advice,
      profile_snapshot: { income, expenses, savings, age, riskTolerance, goal },
    }]);

    res.json({ advice });
  } catch (err) { next(err); }
};

// POST /api/advisor/chat
const chatAdvisor = async (req, res, next) => {
  try {
    const { message, history } = req.body;
    const userId = req.user.userId;
    if (!message) throw createError('Message is required.', 400);

    const { data: profile } = await supabase.from('financial_profiles').select('*').eq('user_id', userId).single();
    const response = await getChatbotResponse(message, profile || {});

    res.json({ response, ts: new Date().toISOString() });
  } catch (err) { next(err); }
};

// GET /api/advisor/history
const getHistory = async (req, res, next) => {
  try {
    const { data, error } = await supabase.from('ai_recommendations')
      .select('*').eq('user_id', req.user.userId)
      .order('created_at', { ascending: false }).limit(20);
    if (error) throw createError('Failed to fetch history.', 500);
    res.json({ history: data });
  } catch (err) { next(err); }
};

module.exports = { analyzeProfile, chatAdvisor, getHistory };