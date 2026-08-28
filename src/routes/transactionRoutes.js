// ============================================================
// Transaction Routes
// ============================================================

const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transactionController');
const { authenticate } = require('../middleware/auth');
const { validateCreateTransaction } = require('../middleware/validate');

// ============================================================
// Transaction Endpoints
// ============================================================

// POST /api/transactions - Create a new transaction
router.post('/', authenticate, validateCreateTransaction, transactionController.createTransaction);

// GET /api/transactions - Get user's transactions
router.get('/', authenticate, transactionController.getTransactions);

// GET /api/transactions/:id - Get transaction by ID
router.get('/:id', authenticate, transactionController.getTransactionById);

module.exports = router;