// ============================================================
// Escrow Data Structure
// ============================================================

const { v4: uuidv4 } = require('uuid');

/**
 * Escrow Status enum
 */
const EscrowStatus = Object.freeze({
  PENDING: 'pending',
  FUNDED: 'funded',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  RELEASED: 'released',
  DISPUTED: 'disputed',
  REFUNDED: 'refunded',
  CANCELLED: 'cancelled'
});

/**
 * Creates a new Escrow object
 * @param {Object} data - Escrow input data
 * @returns {Object} Complete escrow object
 */
function createEscrow(data) {
  const now = new Date().toISOString();
  return {
    id: uuidv4(),
    milestoneId: data.milestoneId || uuidv4(),
    projectId: data.projectId || null,
    title: data.title || '',
    description: data.description || '',
    amount: data.amount || 0.00,
    currency: data.currency || 'USD',
    fee: data.fee || 0.00,
    buyerId: data.buyerId || null,
    sellerId: data.sellerId || null,
    status: EscrowStatus.PENDING,
    terms: {
      deliverables: data.terms?.deliverables || [],
      deadline: data.terms?.deadline || null,
      acceptanceCriteria: data.terms?.acceptanceCriteria || [],
      revisionLimit: data.terms?.revisionLimit || 3
    },
    timeline: [
      {
        status: EscrowStatus.PENDING,
        timestamp: now,
        updatedBy: data.buyerId || null,
        note: 'Escrow created'
      }
    ],
    disputedBy: null,
    disputeReason: null,
    disputeResolvedAt: null,
    fundedAt: null,
    completedAt: null,
    releasedAt: null,
    createdAt: now,
    updatedAt: now
  };
}

/**
 * Escrow validation rules
 */
const EscrowValidation = Object.freeze({
  title: {
    required: true,
    minLength: 5,
    maxLength: 200,
    message: 'Title must be 5-200 characters'
  },
  amount: {
    required: true,
    min: 1.00,
    max: 1000000,
    message: 'Amount must be between $1.00 and $1,000,000'
  },
  description: {
    required: false,
    maxLength: 2000,
    message: 'Description must not exceed 2000 characters'
  }
});

module.exports = {
  EscrowStatus,
  createEscrow,
  EscrowValidation
};