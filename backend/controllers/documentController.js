// ============================================================
// controllers/documentController.js
// ============================================================
const { analyzeDocument }  = require('../services/geminiService');
const { supabase }         = require('../services/supabaseService');
const { createError }      = require('../middlewares/errorMiddleware');

const uploadAndAnalyze = async (req, res, next) => {
  try {
    const { documentText, documentType, fileName } = req.body;
    if (!documentText) throw createError('Document text is required.', 400);

    const analysis = await analyzeDocument(documentText.slice(0, 8000), documentType || 'bank_statement');

    const { data, error } = await supabase.from('documents').insert([{
      user_id      : req.user.userId,
      file_name    : fileName || 'document',
      document_type: documentType || 'bank_statement',
      content_preview: documentText.slice(0, 300),
      ai_analysis  : analysis,
    }]).select().single();

    if (error) throw createError('Failed to save document.', 500);
    res.json({ analysis, document: data });
  } catch (err) { next(err); }
};

const getDocuments = async (req, res, next) => {
  try {
    const { data, error } = await supabase.from('documents')
      .select('id, file_name, document_type, ai_analysis, created_at')
      .eq('user_id', req.user.userId).order('created_at', { ascending: false });
    if (error) throw createError('Failed to fetch documents.', 500);
    res.json({ documents: data });
  } catch (err) { next(err); }
};

module.exports = { uploadAndAnalyze, getDocuments };
