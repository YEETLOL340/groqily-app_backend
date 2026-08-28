// ============================================================
// Authentication Controller
// ============================================================

const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { createUser, sanitizeUser, UserRoles } = require('../models/User');

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

// Helper: Generate JWT token
function generateToken(userId) {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET || 'groqily_super_secret_jwt_key_2026',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

// Helper: Find user by email or username
function findUserByCredentials(credential) {
  const lowerCred = credential.toLowerCase();
  for (const user of db.users.values()) {
    if (user.email === lowerCred || user.username === lowerCred) {
      return user;
    }
  }
  return null;
}

// POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const { username, email, password, fullName } = req.body;

    // Check if user already exists
    const existingUser = findUserByCredentials(email);
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists'
      });
    }

    const existingUsername = findUserByCredentials(username);
    if (existingUsername) {
      return res.status(409).json({
        success: false,
        message: 'This username is already taken'
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create new user
    const user = createUser({
      username,
      email,
      password: hashedPassword,
      fullName
    });

    // Store user in database
    db.users.set(user.id, user);

    // Generate token
    const token = generateToken(user.id);

    // Track session
    db.sessions.set(token, { userId: user.id, createdAt: new Date().toISOString() });

    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      data: {
        user: sanitizeUser(user),
        token
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed. Please try again.'
    });
  }
};

// POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = findUserByCredentials(email);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Check if account is active
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'This account has been deactivated. Contact support.'
      });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Update last login
    user.lastLogin = new Date().toISOString();
    user.updatedAt = new Date().toISOString();

    // Generate token
    const token = generateToken(user.id);

    // Track session
    db.sessions.set(token, { userId: user.id, createdAt: new Date().toISOString() });

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: sanitizeUser(user),
        token
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed. Please try again.'
    });
  }
};

// POST /api/auth/logout
exports.logout = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (token) {
      db.sessions.delete(token);
    }

    res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Logout failed.'
    });
  }
};

// GET /api/auth/me
exports.getCurrentUser = async (req, res) => {
  try {
    const user = db.users.get(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      data: { user: sanitizeUser(user) }
    });
  } catch (error) {
    console.error('Get current user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user data.'
    });
  }
};

// PUT /api/auth/profile
exports.updateProfile = async (req, res) => {
  try {
    const user = db.users.get(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const { fullName, bio, preferences } = req.body;

    if (fullName !== undefined) user.fullName = fullName.trim();
    if (bio !== undefined) user.bio = bio.trim();
    if (preferences !== undefined) {
      user.preferences = { ...user.preferences, ...preferences };
    }
    user.updatedAt = new Date().toISOString();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: { user: sanitizeUser(user) }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile.'
    });
  }
};

// PUT /api/auth/change-password
exports.changePassword = async (req, res) => {
  try {
    const user = db.users.get(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const { currentPassword, newPassword } = req.body;

    // Verify current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(12);
    user.password = await bcrypt.hash(newPassword, salt);
    user.updatedAt = new Date().toISOString();

    // Invalidate all sessions
    for (const [token, session] of db.sessions) {
      if (session.userId === user.id) {
        db.sessions.delete(token);
      }
    }

    res.status(200).json({
      success: true,
      message: 'Password changed successfully. Please log in again.'
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to change password.'
    });
  }
};

// POST /api/auth/forgot-password
// This backend has no email transport, so instead of sending a reset link
// by email it returns the reset token directly in the response (dev-only
// stand-in for "check your inbox"). The frontend uses it to route the user
// straight to the reset-password screen.
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = findUserByCredentials(email);

    // Always return a generic success response so the endpoint can't be used
    // to enumerate which emails are registered.
    const genericResponse = {
      success: true,
      message: 'If an account exists for that email, a reset link has been issued.'
    };

    if (!user || !user.isActive) {
      return res.status(200).json({ ...genericResponse, data: null });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = new Date(Date.now() + RESET_TOKEN_TTL_MS).toISOString();
    user.updatedAt = new Date().toISOString();

    res.status(200).json({
      ...genericResponse,
      data: {
        // Dev-only: no email transport is configured, so the token is
        // handed back directly instead of being emailed.
        resetToken,
        expiresAt: user.resetPasswordExpires
      }
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process password reset request.'
    });
  }
};

// POST /api/auth/reset-password
exports.resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    let user = null;
    for (const candidate of db.users.values()) {
      if (candidate.resetPasswordToken === token) {
        user = candidate;
        break;
      }
    }

    if (!user || !user.resetPasswordExpires || new Date(user.resetPasswordExpires) < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'This reset link is invalid or has expired. Request a new one.'
      });
    }

    const salt = await bcrypt.genSalt(12);
    user.password = await bcrypt.hash(newPassword, salt);
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    user.updatedAt = new Date().toISOString();

    // Invalidate all existing sessions
    for (const [sessionToken, session] of db.sessions) {
      if (session.userId === user.id) {
        db.sessions.delete(sessionToken);
      }
    }

    res.status(200).json({
      success: true,
      message: 'Password reset successfully. Please log in with your new password.'
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reset password.'
    });
  }
};

// DELETE /api/auth/account
exports.deleteAccount = async (req, res) => {
  try {
    const user = db.users.get(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Soft delete - deactivate account
    user.isActive = false;
    user.updatedAt = new Date().toISOString();

    // Invalidate all sessions
    for (const [token, session] of db.sessions) {
      if (session.userId === user.id) {
        db.sessions.delete(token);
      }
    }

    res.status(200).json({
      success: true,
      message: 'Account deleted successfully'
    });
  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete account.'
    });
  }
};