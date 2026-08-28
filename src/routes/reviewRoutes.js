// ============================================================
// Review Routes
// ============================================================

const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const { authenticate } = require('../middleware/auth');
const { validateCreateReview } = require('../middleware/validate');

// ============================================================
// Review Endpoints
// ============================================================

// POST /api/reviews - Create a new review
router.post('/', authenticate, validateCreateReview, reviewController.createReview);

// GET /api/reviews - Get reviews (public)
router.get('/', reviewController.getReviews);

module.exports = router;