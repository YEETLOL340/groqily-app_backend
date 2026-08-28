// ============================================================
// Authentication Middleware (JWT Verification)
// ============================================================

const jwt = require('jsonwebtoken');
const db = require('../config/db');

/**
 * Middleware: Verify JWT token from Authorization header
 * Adds req.user with { id } on success
 */
exports.authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      });
    }

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return res.status(401).json({
        success: false,
        message: 'Access denied. Invalid token format. Use: Bearer <token>'
      });
    }

    const token = parts[1];

    // Verify token
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'groqily_super_secret_jwt_key_2026'
    );

    // Check if session exists
    const session = db.sessions.get(token);
    if (!session) {
      return res.status(401).json({
        success: false,
        message: 'Session expired. Please log in again.'
      });
    }

    // Check if user exists
    const user = db.users.get(decoded.id);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found. Token is invalid.'
      });
    }

    // Check if account is active
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'This account has been deactivated.'
      });
    }

    // Attach user to request
    req.user = { id: decoded.id };
    req.token = token;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired. Please log in again.'
      });
    }
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token. Please log in again.'
      });
    }
    console.error('Auth middleware error:', error);
    return res.status(500).json({
      success: false,
      message: 'Authentication failed.'
    });
  }
};

/**
 * Middleware: Optional authentication
 * Attaches user data if token is present, but doesn't block if absent
 */
exports.optionalAuth = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return next();
    }

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return next();
    }

    const token = parts[1];
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'groqily_super_secret_jwt_key_2026'
    );

    const session = db.sessions.get(token);
    if (session) {
      const user = db.users.get(decoded.id);
      if (user && user.isActive) {
        req.user = { id: decoded.id };
        req.token = token;
      }
    }
  } catch (error) {
    // Silently continue without auth
  }
  next();
};

/**
 * Middleware: Role-based access control
 */
exports.authorize = (...roles) => {
  return (req, res, next) => {
    const user = db.users.get(req.user.id);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found.'
      });
    }

    if (!roles.includes(user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required roles: ${roles.join(', ')}`
      });
    }

    next();
  };
};