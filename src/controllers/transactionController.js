// ============================================================
// Transaction Controller
// ============================================================

const db = require('../config/db');
const { createTransaction, TransactionStatus, TransactionType } = require('../models/Transaction');

// POST /api/transactions
exports.createTransaction = async (req, res) => {
  try {
    const { type, amount, toUserId, description, referenceId, referenceType } = req.body;

    const transaction = createTransaction({
      type: type || TransactionType.PAYMENT,
      amount,
      fromUserId: req.user.id,
      toUserId,
      description,
      referenceId,
      referenceType
    });

    db.transactions.set(transaction.id, transaction);

    // Update user wallet
    const user = db.users.get(req.user.id);
    if (user) {
      user.wallet.balance -= amount;
      user.wallet.locked += amount;
      user.stats.totalTransactions += 1;
    }

    res.status(201).json({
      success: true,
      message: 'Transaction created',
      data: { transaction }
    });
  } catch (error) {
    console.error('Create transaction error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create transaction.'
    });
  }
};

// GET /api/transactions
exports.getTransactions = async (req, res) => {
  try {
    const transactions = [];
    for (const tx of db.transactions.values()) {
      if (tx.fromUserId === req.user.id || tx.toUserId === req.user.id) {
        transactions.push(tx);
      }
    }

    // Sort by newest first
    transactions.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.status(200).json({
      success: true,
      data: { transactions }
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch transactions.'
    });
  }
};

// GET /api/transactions/:id
exports.getTransactionById = async (req, res) => {
  try {
    const transaction = db.transactions.get(req.params.id);
    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    res.status(200).json({
      success: true,
      data: { transaction }
    });
  } catch (error) {
    console.error('Get transaction error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch transaction.'
    });
  }
};