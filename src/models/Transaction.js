// ============================================================
// Transaction Data Structure
// ============================================================

const { v4: uuidv4 } = require('uuid');

/**
 * Transaction Status enum
 */
const TransactionStatus = Object.freeze({
  PENDING: 'pending',
  COMPLETED: 'completed',
  FAILED: 'failed',
  REFUNDED: 'refunded',
  CANCELLED: 'cancelled'
});

/**
 * Transaction Type enum
 */
const TransactionType = Object.freeze({
  DEPOSIT: 'deposit',
  WITHDRAWAL: 'withdrawal',
  PAYMENT: 'payment',
  REFUND: 'refund',
  ESCROW: 'escrow',
  TRANSFER: 'transfer',
  FEE: 'fee'
});

/**
 * Creates a new Transaction object
 * @param {Object} data - Transaction input data
 * @returns {Object} Complete transaction object
 */
function createTransaction(data) {
  const now = new Date().toISOString();
  return {
    id: uuidv4(),
    type: data.type || TransactionType.PAYMENT,
    status: TransactionStatus.PENDING,
    amount: data.amount || 0.00,
    fee: data.fee || 0.00,
    currency: data.currency || 'USD',
    fromUserId: data.fromUserId || null,
    toUserId: data.toUserId || null,
    referenceId: data.referenceId || null,
    referenceType: data.referenceType || null,
    description: data.description || '',
    metadata: data.metadata || {},
    paymentMethod: data.paymentMethod || null,
    gatewayResponse: null,
    completedAt: null,
    createdAt: now,
    updatedAt: now
  };
}

/**
 * Validation rules for transactions
 */
const TransactionValidation = Object.freeze({
  amount: {
    required: true,
    min: 0.01,
    max: 1000000,
    message: 'Amount must be between $0.01 and $1,000,000'
  },
  type: {
    required: true,
    allowedValues: Object.values(TransactionType),
    message: 'Invalid transaction type'
  },
  description: {
    required: false,
    maxLength: 500,
    message: 'Description must not exceed 500 characters'
  }
});

module.exports = {
  TransactionStatus,
  TransactionType,
  createTransaction,
  TransactionValidation
};