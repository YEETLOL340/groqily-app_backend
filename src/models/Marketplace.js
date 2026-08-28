// ============================================================
// Marketplace Listing Data Structure
// ============================================================

const { v4: uuidv4 } = require('uuid');

/**
 * Listing Status enum
 */
const ListingStatus = Object.freeze({
  DRAFT: 'draft',
  ACTIVE: 'active',
  PAUSED: 'paused',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  EXPIRED: 'expired'
});

/**
 * Listing Category enum
 */
const ListingCategory = Object.freeze({
  DEVELOPMENT: 'development',
  DESIGN: 'design',
  WRITING: 'writing',
  MARKETING: 'marketing',
  BUSINESS: 'business',
  MUSIC: 'music',
  VIDEO: 'video',
  CONSULTING: 'consulting',
  OTHER: 'other'
});

/**
 * Creates a new Listing object
 * @param {Object} data - Listing input data
 * @returns {Object} Complete listing object
 */
function createListing(data) {
  const now = new Date().toISOString();
  return {
    id: uuidv4(),
    sellerId: data.sellerId || null,
    title: data.title || '',
    description: data.description || '',
    category: data.category || ListingCategory.OTHER,
    subcategory: data.subcategory || '',
    tags: data.tags || [],
    price: {
      amount: data.price?.amount || 0.00,
      currency: data.price?.currency || 'USD',
      type: data.price?.type || 'fixed' // 'fixed' | 'hourly' | 'negotiable'
    },
    status: ListingStatus.DRAFT,
    media: {
      images: data.media?.images || [],
      videos: data.media?.videos || [],
      files: data.media?.files || []
    },
    delivery: {
      days: data.delivery?.days || 7,
      revisions: data.delivery?.revisions || 3,
      hasExpress: data.delivery?.hasExpress || false,
      expressDays: data.delivery?.expressDays || null
    },
    requirements: data.requirements || '',
    faq: data.faq || [],
    stats: {
      views: 0,
      saves: 0,
      orders: 0,
      rating: 0.0,
      reviewCount: 0
    },
    isFeatured: false,
    isActive: true,
    expiresAt: data.expiresAt || new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: now,
    updatedAt: now
  };
}

/**
 * Listing validation rules
 */
const ListingValidation = Object.freeze({
  title: {
    required: true,
    minLength: 10,
    maxLength: 150,
    message: 'Title must be 10-150 characters'
  },
  description: {
    required: true,
    minLength: 50,
    maxLength: 5000,
    message: 'Description must be 50-5000 characters'
  },
  category: {
    required: true,
    allowedValues: Object.values(ListingCategory),
    message: 'Invalid category'
  },
  tags: {
    required: false,
    maxItems: 10,
    maxLengthPerItem: 30,
    message: 'Maximum 10 tags, each up to 30 characters'
  }
});

module.exports = {
  ListingStatus,
  ListingCategory,
  createListing,
  ListingValidation
};