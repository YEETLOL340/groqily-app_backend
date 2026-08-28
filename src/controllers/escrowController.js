// ============================================================
// Escrow Controller
// ============================================================

const db = require('../config/db');
const { createEscrow, EscrowStatus } = require('../models/Escrow');

// POST /api/escrows
exports.createEscrow = async (req, res) => {
  try {
    const { title, description, amount, sellerId, terms } = req.body;

    const escrow = createEscrow({
      title,
      description,
      amount,
      buyerId: req.user.id,
      sellerId,
      terms
    });

    // Lock funds in buyer's wallet
    const buyer = db.users.get(req.user.id);
    if (buyer) {
      buyer.wallet.balance -= amount;
      buyer.wallet.locked += amount;
    }

    // Funds are locked at creation time, so the escrow is immediately
    // funded rather than sitting in a state that can never be released.
    const now = new Date().toISOString();
    escrow.status = EscrowStatus.FUNDED;
    escrow.fundedAt = now;
    escrow.updatedAt = now;
    escrow.timeline.push({
      status: EscrowStatus.FUNDED,
      timestamp: now,
      updatedBy: req.user.id,
      note: 'Funds locked in escrow vault'
    });

    db.escrows.set(escrow.id, escrow);

    res.status(201).json({
      success: true,
      message: 'Escrow created successfully',
      data: { escrow }
    });
  } catch (error) {
    console.error('Create escrow error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create escrow.'
    });
  }
};

// GET /api/escrows
exports.getEscrows = async (req, res) => {
  try {
    const escrows = [];
    for (const escrow of db.escrows.values()) {
      if (escrow.buyerId === req.user.id || escrow.sellerId === req.user.id) {
        escrows.push(escrow);
      }
    }

    escrows.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.status(200).json({
      success: true,
      data: { escrows }
    });
  } catch (error) {
    console.error('Get escrows error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch escrows.'
    });
  }
};

// GET /api/escrows/:id
exports.getEscrowById = async (req, res) => {
  try {
    const escrow = db.escrows.get(req.params.id);
    if (!escrow) {
      return res.status(404).json({
        success: false,
        message: 'Escrow not found'
      });
    }

    res.status(200).json({
      success: true,
      data: { escrow }
    });
  } catch (error) {
    console.error('Get escrow error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch escrow.'
    });
  }
};

// PUT /api/escrows/:id/release
exports.releaseEscrow = async (req, res) => {
  try {
    const escrow = db.escrows.get(req.params.id);
    if (!escrow) {
      return res.status(404).json({
        success: false,
        message: 'Escrow not found'
      });
    }

    if (escrow.buyerId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Only the buyer can release escrow funds'
      });
    }

    if (escrow.status !== EscrowStatus.IN_PROGRESS && escrow.status !== EscrowStatus.FUNDED) {
      return res.status(400).json({
        success: false,
        message: 'Escrow cannot be released in its current state'
      });
    }

    // Update escrow status
    escrow.status = EscrowStatus.RELEASED;
    escrow.releasedAt = new Date().toISOString();
    escrow.updatedAt = new Date().toISOString();
    escrow.timeline.push({
      status: EscrowStatus.RELEASED,
      timestamp: escrow.releasedAt,
      updatedBy: req.user.id,
      note: 'Funds released to seller'
    });

    // Transfer funds to seller
    const seller = db.users.get(escrow.sellerId);
    if (seller) {
      seller.wallet.balance += escrow.amount;
      seller.wallet.locked -= escrow.amount; // remove from buyer's locked
    }

    // Update buyer's locked funds
    const buyer = db.users.get(escrow.buyerId);
    if (buyer) {
      buyer.wallet.locked -= escrow.amount;
    }

    res.status(200).json({
      success: true,
      message: 'Escrow funds released to seller',
      data: { escrow }
    });
  } catch (error) {
    console.error('Release escrow error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to release escrow.'
    });
  }
};

// PUT /api/escrows/:id/dispute
exports.disputeEscrow = async (req, res) => {
  try {
    const escrow = db.escrows.get(req.params.id);
    if (!escrow) {
      return res.status(404).json({
        success: false,
        message: 'Escrow not found'
      });
    }

    const { reason } = req.body;

    escrow.status = EscrowStatus.DISPUTED;
    escrow.disputedBy = req.user.id;
    escrow.disputeReason = reason || 'No reason provided';
    escrow.updatedAt = new Date().toISOString();
    escrow.timeline.push({
      status: EscrowStatus.DISPUTED,
      timestamp: new Date().toISOString(),
      updatedBy: req.user.id,
      note: 'Dispute opened'
    });

    res.status(200).json({
      success: true,
      message: 'Dispute opened',
      data: { escrow }
    });
  } catch (error) {
    console.error('Dispute escrow error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to open dispute.'
    });
  }
};