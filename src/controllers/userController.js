// ============================================================
// User Controller (User management endpoints)
// ============================================================

const db = require('../config/db');
const { sanitizeUser } = require('../models/User');

// GET /api/users/:id
exports.getUserById = async (req, res) => {
  try {
    const user = db.users.get(req.params.id);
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
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user.'
    });
  }
};

// GET /api/users
exports.getUsers = async (req, res) => {
  try {
    const users = [];
    for (const user of db.users.values()) {
      users.push(sanitizeUser(user));
    }

    res.status(200).json({
      success: true,
      data: { users }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users.'
    });
  }
};