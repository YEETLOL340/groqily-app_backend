// ============================================================
// User Data Structure & Validation Schema
// ============================================================

const { v4: uuidv4 } = require('uuid');

/**
 * User Roles
 */
const UserRoles = Object.freeze({
  USER: 'user',
  ADMIN: 'admin',
  MODERATOR: 'moderator',
  VERIFIED: 'verified'
});

/**
 * Creates a new User object with default values
 * @param {Object} data - User input data
 * @returns {Object} Complete user object
 */
function createUser(data) {
  const now = new Date().toISOString();
  return {
    id: uuidv4(),
    username: data.username?.trim().toLowerCase() || '',
    email: data.email?.trim().toLowerCase() || '',
    password: data.password || '',
    fullName: data.fullName?.trim() || '',
    avatar: data.avatar || null,
    bio: data.bio?.trim() || '',
    role: UserRoles.USER,
    isVerified: false,
    isActive: true,
    wallet: {
      balance: 0.00,
      locked: 0.00,
      currency: 'USD'
    },
    stats: {
      totalTransactions: 0,
      completedJobs: 0,
      rating: 0.0,
      joinedDate: now
    },
    preferences: {
      notifications: true,
      twoFactorEnabled: false,
      language: 'en',
      theme: 'system'
    },
    verificationToken: uuidv4(),
    resetPasswordToken: null,
    resetPasswordExpires: null,
    lastLogin: null,
    createdAt: now,
    updatedAt: now
  };
}

/**
 * Sanitize user object (remove sensitive fields)
 * @param {Object} user - Raw user object
 * @returns {Object} Sanitized user object
 */
function sanitizeUser(user) {
  if (!user) return null;
  const { password, verificationToken, resetPasswordToken, resetPasswordExpires, ...sanitized } = user;
  return sanitized;
}

/**
 * Validation rules for user fields
 */
const UserValidation = Object.freeze({
  username: {
    required: true,
    minLength: 3,
    maxLength: 30,
    pattern: /^[a-zA-Z0-9_-]+$/,
    message: 'Username must be 3-30 characters (letters, numbers, underscores, hyphens)'
  },
  email: {
    required: true,
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    message: 'Invalid email address'
  },
  password: {
    required: true,
    minLength: 8,
    maxLength: 128,
    message: 'Password must be at least 8 characters'
  },
  fullName: {
    required: false,
    minLength: 2,
    maxLength: 100,
    message: 'Full name must be 2-100 characters'
  },
  bio: {
    required: false,
    maxLength: 500,
    message: 'Bio must not exceed 500 characters'
  }
});

module.exports = {
  UserRoles,
  createUser,
  sanitizeUser,
  UserValidation
};