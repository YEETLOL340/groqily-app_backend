// ============================================================
// Admin Controller (platform overview & moderation)
// ============================================================

const db = require('../config/db');
const { sanitizeUser } = require('../models/User');
const { EscrowStatus } = require('../models/Escrow');
const { TransactionStatus } = require('../models/Transaction');

// GET /api/admin/stats
exports.getStats = async (req, res) => {
  try {
    const users = [...db.users.values()];
    const transactions = [...db.transactions.values()];
    const escrows = [...db.escrows.values()];
    const listings = [...db.listings.values()];
    const reviews = [...db.reviews.values()];

    const completedVolume = transactions
      .filter((t) => t.status === TransactionStatus.COMPLETED)
      .reduce((sum, t) => sum + t.amount, 0);

    const escrowLockedVolume = escrows
      .filter((e) => [EscrowStatus.FUNDED, EscrowStatus.IN_PROGRESS, EscrowStatus.DISPUTED].includes(e.status))
      .reduce((sum, e) => sum + e.amount, 0);

    const avgRating =
      reviews.length > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0;

    res.status(200).json({
      success: true,
      data: {
        stats: {
          users: {
            total: users.length,
            active: users.filter((u) => u.isActive).length,
            verified: users.filter((u) => u.isVerified).length,
            admins: users.filter((u) => u.role === 'admin').length
          },
          transactions: {
            total: transactions.length,
            completed: transactions.filter((t) => t.status === TransactionStatus.COMPLETED).length,
            pending: transactions.filter((t) => t.status === TransactionStatus.PENDING).length,
            completedVolume
          },
          escrows: {
            total: escrows.length,
            active: escrows.filter((e) => [EscrowStatus.FUNDED, EscrowStatus.IN_PROGRESS].includes(e.status)).length,
            disputed: escrows.filter((e) => e.status === EscrowStatus.DISPUTED).length,
            released: escrows.filter((e) => e.status === EscrowStatus.RELEASED).length,
            lockedVolume: escrowLockedVolume
          },
          listings: {
            total: listings.length,
            active: listings.filter((l) => l.status === 'active').length
          },
          reviews: {
            total: reviews.length,
            averageRating: avgRating
          }
        }
      }
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({ success: false, message: 'Failed to load admin stats.' });
  }
};

// GET /api/admin/users
exports.getUsers = async (req, res) => {
  try {
    const users = [...db.users.values()]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map(sanitizeUser);

    res.status(200).json({ success: true, data: { users } });
  } catch (error) {
    console.error('Admin get users error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch users.' });
  }
};

// PUT /api/admin/users/:id/verify
exports.setUserVerified = async (req, res) => {
  try {
    const user = db.users.get(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const { isVerified } = req.body;
    user.isVerified = Boolean(isVerified);
    user.updatedAt = new Date().toISOString();

    res.status(200).json({
      success: true,
      message: `User ${user.isVerified ? 'verified' : 'unverified'}`,
      data: { user: sanitizeUser(user) }
    });
  } catch (error) {
    console.error('Admin set verified error:', error);
    res.status(500).json({ success: false, message: 'Failed to update user.' });
  }
};

// PUT /api/admin/users/:id/active
exports.setUserActive = async (req, res) => {
  try {
    const user = db.users.get(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.role === 'admin' && req.body.isActive === false) {
      return res.status(400).json({ success: false, message: 'Cannot deactivate an admin account' });
    }

    const { isActive } = req.body;
    user.isActive = Boolean(isActive);
    user.updatedAt = new Date().toISOString();

    if (!user.isActive) {
      for (const [token, session] of db.sessions) {
        if (session.userId === user.id) db.sessions.delete(token);
      }
    }

    res.status(200).json({
      success: true,
      message: `User ${user.isActive ? 'reactivated' : 'deactivated'}`,
      data: { user: sanitizeUser(user) }
    });
  } catch (error) {
    console.error('Admin set active error:', error);
    res.status(500).json({ success: false, message: 'Failed to update user.' });
  }
};

// GET /api/admin/transactions
exports.getTransactions = async (req, res) => {
  try {
    const transactions = [...db.transactions.values()].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
    res.status(200).json({ success: true, data: { transactions } });
  } catch (error) {
    console.error('Admin get transactions error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch transactions.' });
  }
};

// GET /api/admin/escrows
exports.getEscrows = async (req, res) => {
  try {
    const { status } = req.query;
    let escrows = [...db.escrows.values()];
    if (status) {
      escrows = escrows.filter((e) => e.status === status);
    }
    escrows.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.status(200).json({ success: true, data: { escrows } });
  } catch (error) {
    console.error('Admin get escrows error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch escrows.' });
  }
};

// PUT /api/admin/escrows/:id/resolve
// Admin decides the outcome of a disputed escrow: release funds to the
// seller, or refund them back to the buyer.
exports.resolveDispute = async (req, res) => {
  try {
    const escrow = db.escrows.get(req.params.id);
    if (!escrow) {
      return res.status(404).json({ success: false, message: 'Escrow not found' });
    }

    if (escrow.status !== EscrowStatus.DISPUTED) {
      return res.status(400).json({ success: false, message: 'Escrow is not under dispute' });
    }

    const { resolution, note } = req.body; // 'release' | 'refund'
    if (!['release', 'refund'].includes(resolution)) {
      return res.status(400).json({ success: false, message: 'resolution must be "release" or "refund"' });
    }

    const now = new Date().toISOString();
    const buyer = db.users.get(escrow.buyerId);
    const seller = db.users.get(escrow.sellerId);

    if (resolution === 'release') {
      if (seller) seller.wallet.balance += escrow.amount;
      if (buyer) buyer.wallet.locked -= escrow.amount;
      escrow.status = EscrowStatus.RELEASED;
      escrow.releasedAt = now;
    } else {
      if (buyer) {
        buyer.wallet.balance += escrow.amount;
        buyer.wallet.locked -= escrow.amount;
      }
      escrow.status = EscrowStatus.REFUNDED;
    }

    escrow.disputeResolvedAt = now;
    escrow.updatedAt = now;
    escrow.timeline.push({
      status: escrow.status,
      timestamp: now,
      updatedBy: req.user.id,
      note: note || `Dispute resolved by admin: funds ${resolution === 'release' ? 'released to seller' : 'refunded to buyer'}`
    });

    res.status(200).json({
      success: true,
      message: `Dispute resolved: ${resolution === 'release' ? 'funds released to seller' : 'funds refunded to buyer'}`,
      data: { escrow }
    });
  } catch (error) {
    console.error('Admin resolve dispute error:', error);
    res.status(500).json({ success: false, message: 'Failed to resolve dispute.' });
  }
};

// GET /api/admin/listings
exports.getListings = async (req, res) => {
  try {
    const listings = [...db.listings.values()].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
    res.status(200).json({ success: true, data: { listings } });
  } catch (error) {
    console.error('Admin get listings error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch listings.' });
  }
};

// DELETE /api/admin/listings/:id
// Unlike the owner-only delete on /api/listings/:id, admins can remove any listing.
exports.removeListing = async (req, res) => {
  try {
    const listing = db.listings.get(req.params.id);
    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }
    db.listings.delete(req.params.id);
    res.status(200).json({ success: true, message: 'Listing removed' });
  } catch (error) {
    console.error('Admin remove listing error:', error);
    res.status(500).json({ success: false, message: 'Failed to remove listing.' });
  }
};

// GET /api/admin/reviews
exports.getReviews = async (req, res) => {
  try {
    const reviews = [...db.reviews.values()].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
    res.status(200).json({ success: true, data: { reviews } });
  } catch (error) {
    console.error('Admin get reviews error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch reviews.' });
  }
};
