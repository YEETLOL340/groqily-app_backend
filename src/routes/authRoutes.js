// ============================================================
// Authentication Routes
// ============================================================

const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const {
  validateRegister,
  validateLogin,
  validateChangePassword,
  validateUpdateProfile,
  validateForgotPassword,
  validateResetPassword
} = require('../middleware/validate');

// ============================================================
// Auth Endpoints
// ============================================================

// POST /api/auth/register - Create a new account
router.post('/register', validateRegister, authController.register);

// POST /api/auth/login - Log in to existing account
router.post('/login', validateLogin, authController.login);

// POST /api/auth/forgot-password - Request a password reset token
router.post('/forgot-password', validateForgotPassword, authController.forgotPassword);

// POST /api/auth/reset-password - Reset password using a valid token
router.post('/reset-password', validateResetPassword, authController.resetPassword);

// POST /api/auth/logout - Log out (invalidate token)
router.post('/logout', authenticate, authController.logout);

// GET /api/auth/me - Get current authenticated user
router.get('/me', authenticate, authController.getCurrentUser);

// PUT /api/auth/profile - Update user profile
router.put('/profile', authenticate, validateUpdateProfile, authController.updateProfile);

// PUT /api/auth/change-password - Change password
router.put('/change-password', authenticate, validateChangePassword, authController.changePassword);

// DELETE /api/auth/account - Delete (deactivate) account
router.delete('/account', authenticate, authController.deleteAccount);

module.exports = router;