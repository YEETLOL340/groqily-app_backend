// ============================================================
// Admin Routes (platform overview & moderation, admin-only)
// ============================================================

const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');

// Every route below requires a logged-in admin
router.use(authenticate, authorize('admin'));

// GET /api/admin/stats - Platform overview stats
router.get('/stats', adminController.getStats);

// GET /api/admin/users - List all users
router.get('/users', adminController.getUsers);

// PUT /api/admin/users/:id/verify - Verify / unverify a user
router.put('/users/:id/verify', adminController.setUserVerified);

// PUT /api/admin/users/:id/active - Activate / deactivate a user
router.put('/users/:id/active', adminController.setUserActive);

// GET /api/admin/transactions - List all transactions
router.get('/transactions', adminController.getTransactions);

// GET /api/admin/escrows - List all escrows (optional ?status= filter)
router.get('/escrows', adminController.getEscrows);

// PUT /api/admin/escrows/:id/resolve - Resolve a disputed escrow
router.put('/escrows/:id/resolve', adminController.resolveDispute);

// GET /api/admin/listings - List all listings (any status)
router.get('/listings', adminController.getListings);

// DELETE /api/admin/listings/:id - Remove any listing
router.delete('/listings/:id', adminController.removeListing);

// GET /api/admin/reviews - List all reviews
router.get('/reviews', adminController.getReviews);

module.exports = router;
