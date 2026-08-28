// ============================================================
// Marketplace Routes
// ============================================================

const express = require('express');
const router = express.Router();
const marketplaceController = require('../controllers/marketplaceController');
const { authenticate, optionalAuth } = require('../middleware/auth');
const { validateCreateListing } = require('../middleware/validate');

// ============================================================
// Marketplace / Listing Endpoints
// ============================================================

// POST /api/listings - Create a new listing
router.post('/', authenticate, validateCreateListing, marketplaceController.createListing);

// GET /api/listings - Get all listings (public, with filters)
router.get('/', optionalAuth, marketplaceController.getListings);

// GET /api/listings/:id - Get listing by ID
router.get('/:id', optionalAuth, marketplaceController.getListingById);

// PUT /api/listings/:id - Update listing
router.put('/:id', authenticate, marketplaceController.updateListing);

// DELETE /api/listings/:id - Delete listing
router.delete('/:id', authenticate, marketplaceController.deleteListing);

module.exports = router;