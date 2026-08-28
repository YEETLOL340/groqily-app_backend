// ============================================================
// Validation Middleware
// ============================================================

const { UserValidation } = require('../models/User');
const { TransactionValidation } = require('../models/Transaction');
const { EscrowValidation } = require('../models/Escrow');
const { ListingValidation } = require('../models/Marketplace');
const { ReviewValidation } = require('../models/Review');

/**
 * Validates a value against a validation rule
 */
function validateField(value, rules, fieldName) {
  const errors = [];

  if (rules.required && (!value || (typeof value === 'string' && !value.trim()))) {
    errors.push(`${fieldName} is required`);
    return errors;
  }

  if (!value && !rules.required) return errors;

  if (typeof value === 'string') {
    if (rules.minLength && value.trim().length < rules.minLength) {
      errors.push(rules.message || `${fieldName} must be at least ${rules.minLength} characters`);
    }
    if (rules.maxLength && value.trim().length > rules.maxLength) {
      errors.push(rules.message || `${fieldName} must not exceed ${rules.maxLength} characters`);
    }
    if (rules.pattern && !rules.pattern.test(value.trim())) {
      errors.push(rules.message || `${fieldName} format is invalid`);
    }
  }

  if (typeof value === 'number') {
    if (rules.min !== undefined && value < rules.min) {
      errors.push(rules.message || `${fieldName} must be at least ${rules.min}`);
    }
    if (rules.max !== undefined && value > rules.max) {
      errors.push(rules.message || `${fieldName} must not exceed ${rules.max}`);
    }
  }

  if (Array.isArray(value)) {
    if (rules.maxItems && value.length > rules.maxItems) {
      errors.push(rules.message || `${fieldName} exceeds maximum of ${rules.maxItems} items`);
    }
    if (rules.maxLengthPerItem) {
      value.forEach((item, index) => {
        if (item && item.length > rules.maxLengthPerItem) {
          errors.push(`${fieldName}[${index}] exceeds ${rules.maxLengthPerItem} characters`);
        }
      });
    }
  }

  if (rules.allowedValues && !rules.allowedValues.includes(value)) {
    errors.push(rules.message || `${fieldName} has an invalid value`);
  }

  return errors;
}

/**
 * Generic validation middleware factory
 * @param {Object} schema - Object mapping field names to validation rules
 * @returns {Function} Express middleware
 */
function validate(schema) {
  return (req, res, next) => {
    const errors = [];

    for (const [field, rules] of Object.entries(schema)) {
      const value = req.body[field];
      const fieldErrors = validateField(value, rules, field);
      errors.push(...fieldErrors);
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    next();
  };
}

// ============================================================
// Specific validation middleware
// ============================================================

// Auth validation
exports.validateRegister = validate({
  username: UserValidation.username,
  email: UserValidation.email,
  password: UserValidation.password,
  fullName: UserValidation.fullName
});

exports.validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = [];

  if (!email || !email.trim()) {
    errors.push('Email is required');
  }
  if (!password || !password.trim()) {
    errors.push('Password is required');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }
  next();
};

exports.validateChangePassword = (req, res, next) => {
  const { currentPassword, newPassword } = req.body;
  const errors = [];

  if (!currentPassword) {
    errors.push('Current password is required');
  }
  if (!newPassword || newPassword.length < 8) {
    errors.push('New password must be at least 8 characters');
  }
  if (currentPassword && newPassword && currentPassword === newPassword) {
    errors.push('New password must be different from current password');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }
  next();
};

exports.validateForgotPassword = (req, res, next) => {
  const { email } = req.body;
  if (!email || !email.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: ['Email is required']
    });
  }
  next();
};

exports.validateResetPassword = (req, res, next) => {
  const { token, newPassword } = req.body;
  const errors = [];

  if (!token) {
    errors.push('Reset token is required');
  }
  if (!newPassword || newPassword.length < 8) {
    errors.push('New password must be at least 8 characters');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }
  next();
};

exports.validateUpdateProfile = (req, res, next) => {
  const { fullName, bio } = req.body;
  const errors = [];

  if (fullName !== undefined) {
    const nameErrors = validateField(fullName, UserValidation.fullName, 'fullName');
    errors.push(...nameErrors);
  }
  if (bio !== undefined) {
    const bioErrors = validateField(bio, UserValidation.bio, 'bio');
    errors.push(...bioErrors);
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }
  next();
};

// Transaction validation
exports.validateCreateTransaction = validate({
  amount: TransactionValidation.amount,
  type: TransactionValidation.type
});

// Escrow validation
exports.validateCreateEscrow = validate({
  title: EscrowValidation.title,
  amount: EscrowValidation.amount
});

// Listing validation
exports.validateCreateListing = validate({
  title: ListingValidation.title,
  description: ListingValidation.description,
  category: ListingValidation.category
});

// Review validation
exports.validateCreateReview = validate({
  rating: ReviewValidation.rating,
  content: ReviewValidation.content
});