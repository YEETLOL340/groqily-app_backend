// ============================================================
// Global Error Handler Middleware
// ============================================================

/**
 * Global error handler - catches unhandled errors
 */
exports.errorHandler = (err, req, res, next) => {
  console.error('Unhandled error:', err);

  // Express JSON parse error
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON in request body'
    });
  }

  // Default 500
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error'
  });
};

/**
 * 404 handler for unknown routes
 */
exports.notFoundHandler = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
};