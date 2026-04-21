// ============================================================
// controllers/authController.js – Register / Login / Me / Google
// ============================================================
const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');
const { supabase }    = require('../services/supabaseService');
const { createError } = require('../middlewares/errorMiddleware');

const generateToken = (userId, email) =>
  jwt.sign({ userId, email }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

// POST /api/auth/register
const register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) throw createError('Name, email and password are required.', 400);
    if (password.length < 6)           throw createError('Password must be at least 6 characters.', 400);

    // Check duplicate
    const { data: existing } = await supabase.from('users').select('id').eq('email', email).single();
    if (existing) throw createError('Email already registered.', 409);

    const passwordHash = await bcrypt.hash(password, 12);
    const { data: user, error } = await supabase
      .from('users')
      .insert([{ name, email, password_hash: passwordHash, phone, auth_provider: 'email' }])
      .select('id, name, email, phone, created_at')
      .single();

    if (error) throw createError('Registration failed: ' + error.message, 500);

    const token = generateToken(user.id, user.email);
    res.status(201).json({ message: 'Account created.', token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (err) { next(err); }
};

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) throw createError('Email and password required.', 400);

    const { data: user } = await supabase.from('users').select('id, name, email, password_hash, auth_provider').eq('email', email).single();
    if (!user) throw createError('Invalid email or password.', 401);

    // If user signed up via Google, they don't have a password
    if (user.auth_provider === 'google' && !user.password_hash) {
      throw createError('This account uses Google sign-in. Please use "Sign in with Google".', 400);
    }

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) throw createError('Invalid email or password.', 401);

    const token = generateToken(user.id, user.email);
    res.json({ message: 'Login successful.', token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (err) { next(err); }
};

// POST /api/auth/google  –  Verify Supabase OAuth token and issue app JWT
const googleAuth = async (req, res, next) => {
  try {
    const { access_token } = req.body;
    if (!access_token) throw createError('Access token is required.', 400);

    // Verify the token with Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.getUser(access_token);
    if (authError || !authData?.user) {
      throw createError('Invalid or expired Google token.', 401);
    }

    const supaUser = authData.user;
    const email    = supaUser.email;
    const name     = supaUser.user_metadata?.full_name || supaUser.user_metadata?.name || email.split('@')[0];
    const avatar   = supaUser.user_metadata?.avatar_url || null;

    if (!email) throw createError('Google account has no email address.', 400);

    // Check if user already exists in our users table
    const { data: existing } = await supabase
      .from('users')
      .select('id, name, email')
      .eq('email', email)
      .single();

    let user;

    if (existing) {
      // Returning user – update avatar if available
      if (avatar) {
        await supabase.from('users').update({ avatar_url: avatar }).eq('id', existing.id);
      }
      user = existing;
    } else {
      // First-time OAuth user – create account (no password)
      const { data: newUser, error: insertError } = await supabase
        .from('users')
        .insert([{
          name,
          email,
          password_hash: null,
          auth_provider: 'google',
          avatar_url: avatar,
        }])
        .select('id, name, email')
        .single();

      if (insertError) throw createError('Failed to create account: ' + insertError.message, 500);
      user = newUser;
    }

    const token = generateToken(user.id, user.email);
    res.json({
      message: 'Google authentication successful.',
      token,
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch (err) { next(err); }
};

// GET /api/auth/me
const getMe = async (req, res, next) => {
  try {
    const { data: user, error } = await supabase
      .from('users').select('id, name, email, phone, avatar_url, auth_provider, created_at').eq('id', req.user.userId).single();
    if (error || !user) throw createError('User not found.', 404);
    res.json({ user });
  } catch (err) { next(err); }
};

module.exports = { register, login, googleAuth, getMe };
