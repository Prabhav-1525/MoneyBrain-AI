// ============================================================
// controllers/loanController.js
// ============================================================
const { calculateLoanEligibility } = require('../services/loanService');
const { supabase }    = require('../services/supabaseService');
const { createError } = require('../middlewares/errorMiddleware');

const checkEligibility = async (req, res, next) => {
  try {
    const { income, creditScore, loanAmount, tenure, loanType, annualRate } = req.body;
    if (!income || !creditScore || !loanAmount || !tenure) throw createError('Income, credit score, loan amount and tenure required.', 400);

    const result = calculateLoanEligibility({ income, creditScore, loanAmount, tenure, loanType, annualRate });

    // non-blocking save — wrapped in try/catch instead of .catch()
    try {
      await supabase.from('loans').insert([{
        user_id: req.user.userId, loan_type: loanType || 'home',
        amount: loanAmount, tenure_years: tenure,
        interest_rate: result.adjustedRate, monthly_emi: result.emi,
        credit_score: creditScore, status: result.eligible ? 'eligible' : 'not_eligible',
      }]);
    } catch (_) {}  // silently ignore save errors

    res.json(result);
  } catch (err) { next(err); }
};

const getLoanHistory = async (req, res, next) => {
  try {
    const { data, error } = await supabase.from('loans').select('*')
      .eq('user_id', req.user.userId).order('created_at', { ascending: false });
    if (error) throw createError('Failed to fetch loan history.', 500);
    res.json({ loans: data });
  } catch (err) { next(err); }
};

module.exports = { checkEligibility, getLoanHistory };