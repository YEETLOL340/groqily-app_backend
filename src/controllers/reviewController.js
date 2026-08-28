// ============================================================
// Review Controller
// ============================================================

const db = require('../config/db');
const { createReview } = require('../models/Review');

// POST /api/reviews
exports.createReview = async (req, res) => {
  try {
    const { revieweeId, transactionId, listingId, rating, title, content, criteria, isAnonymous } = req.body;

    // Check for duplicate review
    for (const review of db.reviews.values()) {
      if (review.reviewerId === req.user.id && review.transactionId === transactionId) {
        return res.status(409).json({
          success: false,
          message: 'You have already reviewed this transaction'
        });
      }
    }

    const review = createReview({
      reviewerId: req.user.id,
      revieweeId,
      transactionId,
      listingId,
      rating,
      title,
      content,
      criteria,
      isAnonymous
    });

    db.reviews.set(review.id, review);

    // Update reviewee's average rating
    const reviewee = db.users.get(revieweeId);
    if (reviewee) {
      let totalRating = 0;
      let count = 0;
      for (const r of db.reviews.values()) {
        if (r.revieweeId === revieweeId) {
          totalRating += r.rating;
          count++;
        }
      }
      reviewee.stats.rating = count > 0 ? (totalRating / count) : 0;
    }

    // Update listing rating if applicable
    if (listingId) {
      const listing = db.listings.get(listingId);
      if (listing) {
        let totalRating = 0;
        let count = 0;
        for (const r of db.reviews.values()) {
          if (r.listingId === listingId) {
            totalRating += r.rating;
            count++;
          }
        }
        listing.stats.rating = count > 0 ? (totalRating / count) : 0;
        listing.stats.reviewCount = count;
      }
    }

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      data: { review }
    });
  } catch (error) {
    console.error('Create review error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit review.'
    });
  }
};

// GET /api/reviews
exports.getReviews = async (req, res) => {
  try {
    const { revieweeId, reviewerId, listingId } = req.query;
    let reviews = [];

    for (const review of db.reviews.values()) {
      if (revieweeId && review.revieweeId !== revieweeId) continue;
      if (reviewerId && review.reviewerId !== reviewerId) continue;
      if (listingId && review.listingId !== listingId) continue;
      reviews.push(review);
    }

    reviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.status(200).json({
      success: true,
      data: { reviews }
    });
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch reviews.'
    });
  }
};