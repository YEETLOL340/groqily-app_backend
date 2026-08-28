// ============================================================
// Review & Rating Data Structure
// ============================================================

const { v4: uuidv4 } = require('uuid');

/**
 * Creates a new Review object
 * @param {Object} data - Review input data
 * @returns {Object} Complete review object
 */
function createReview(data) {
  const now = new Date().toISOString();
  return {
    id: uuidv4(),
    reviewerId: data.reviewerId || null,
    revieweeId: data.revieweeId || null,
    transactionId: data.transactionId || null,
    listingId: data.listingId || null,
    rating: data.rating || 5,
    title: data.title || '',
    content: data.content || '',
    criteria: {
      communication: data.criteria?.communication || 5,
      quality: data.criteria?.quality || 5,
      delivery: data.criteria?.delivery || 5,
      value: data.criteria?.value || 5
    },
    isVerified: true,
    isAnonymous: data.isAnonymous || false,
    helpfulCount: 0,
    response: null, // Seller response
    createdAt: now,
    updatedAt: now
  };
}

/**
 * Review validation rules
 */
const ReviewValidation = Object.freeze({
  rating: {
    required: true,
    min: 1,
    max: 5,
    message: 'Rating must be between 1 and 5'
  },
  title: {
    required: false,
    maxLength: 100,
    message: 'Title must not exceed 100 characters'
  },
  content: {
    required: true,
    minLength: 10,
    maxLength: 2000,
    message: 'Review content must be 10-2000 characters'
  }
});

module.exports = {
  createReview,
  ReviewValidation
};