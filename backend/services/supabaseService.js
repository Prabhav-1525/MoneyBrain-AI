// ============================================================
// services/supabaseService.js – Supabase client singleton
// ============================================================
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.warn('⚠  SUPABASE_URL or SUPABASE_SERVICE_KEY not set in .env');
}

/**
 * Service-role client – bypasses RLS for server-side operations.
 * NEVER expose this key to the frontend.
 */
const supabase = createClient(supabaseUrl || '', supabaseKey || '');

module.exports = { supabase };
