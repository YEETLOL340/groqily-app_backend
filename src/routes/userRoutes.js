// ============================================================
// User Routes
// ============================================================

const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');

// ============================================================
// User Endpoints
// ============================================================

// GET /api/users - Get all users
router.get('/', authenticate, userController.getUsers);

// GET /api/users/:id - Get user by ID
router.get('/:id', userController.getUserById);

module.exports = router;