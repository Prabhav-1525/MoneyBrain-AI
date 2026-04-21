// ============================================================
// controllers/investmentController.js
// ============================================================
const { calculateSIPProjection } = require('../services/sipService');
const { supabase }    = require('../services/supabaseService');
const { createError } = require('../middlewares/errorMiddleware');

const simulateSIP = async (req, res, next) => {
  try {
    const { monthlyAmount, annualReturn, years } = req.body;
    if (!monthlyAmount || !annualReturn || !years) throw createError('Monthly amount, return and years required.', 400);
    res.json(calculateSIPProjection({ monthlyAmount, annualReturn, years }));
  } catch (err) { next(err); }
};

const getInvestments = async (req, res, next) => {
  try {
    const { data, error } = await supabase.from('investments').select('*')
      .eq('user_id', req.user.userId).order('created_at', { ascending: false });
    if (error) throw createError('Failed to fetch investments.', 500);
    res.json({ investments: data });
  } catch (err) { next(err); }
};

const addInvestment = async (req, res, next) => {
  try {
    const { type, name, amount, units, purchasePrice, notes } = req.body;
    const { data, error } = await supabase.from('investments')
      .insert([{ user_id: req.user.userId, type, name, amount, units, purchase_price: purchasePrice, notes }])
      .select().single();
    if (error) throw createError('Failed to add investment.', 500);
    res.status(201).json({ investment: data });
  } catch (err) { next(err); }
};

module.exports = { simulateSIP, getInvestments, addInvestment };
