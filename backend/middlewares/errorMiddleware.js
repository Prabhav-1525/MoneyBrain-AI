// ============================================================
// middlewares/errorMiddleware.js – Global error handler
// ============================================================

/**
 * Centralized error handler. Must be registered LAST in app.js.
 */
const errorMiddleware = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message    = err.message    || 'Internal Server Error';

  // Log in development
  if (process.env.NODE_ENV === 'development') {
    console.error(`[ERROR ${statusCode}] ${req.method} ${req.path} – ${message}`);
    console.error(err.stack);
  }

  res.status(statusCode).json({
    error: message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

/**
 * Helper to create a custom error with HTTP status.
 * Usage: throw createError('Not found', 404)
 */
const createError = (message, statusCode = 500) => {
  const err  = new Error(message);
  err.statusCode = statusCode;
  return err;
};

module.exports = { errorMiddleware, createError };
