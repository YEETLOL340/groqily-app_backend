// ============================================================
// Marketplace Controller
// ============================================================

const db = require('../config/db');
const { createListing, ListingStatus } = require('../models/Marketplace');

// POST /api/listings
exports.createListing = async (req, res) => {
  try {
    const { title, description, category, subcategory, tags, price, delivery, requirements, media } = req.body;

    const listing = createListing({
      sellerId: req.user.id,
      title,
      description,
      category,
      subcategory,
      tags,
      price,
      delivery,
      requirements,
      media
    });

    db.listings.set(listing.id, listing);

    res.status(201).json({
      success: true,
      message: 'Listing created successfully',
      data: { listing }
    });
  } catch (error) {
    console.error('Create listing error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create listing.'
    });
  }
};

// GET /api/listings
exports.getListings = async (req, res) => {
  try {
    const { category, status, sellerId, minPrice, maxPrice, search, sort } = req.query;
    let listings = [];

    for (const listing of db.listings.values()) {
      listings.push(listing);
    }

    // Apply filters
    if (category) listings = listings.filter(l => l.category === category);
    if (status) listings = listings.filter(l => l.status === status);
    else listings = listings.filter(l => l.status === ListingStatus.ACTIVE);
    if (sellerId) listings = listings.filter(l => l.sellerId === sellerId);
    if (minPrice) listings = listings.filter(l => l.price.amount >= parseFloat(minPrice));
    if (maxPrice) listings = listings.filter(l => l.price.amount <= parseFloat(maxPrice));
    if (search) {
      const q = search.toLowerCase();
      listings = listings.filter(l =>
        l.title.toLowerCase().includes(q) ||
        l.description.toLowerCase().includes(q) ||
        l.tags.some(t => t.toLowerCase().includes(q))
      );
    }

    // Sort
    if (sort === 'price_asc') listings.sort((a, b) => a.price.amount - b.price.amount);
    else if (sort === 'price_desc') listings.sort((a, b) => b.price.amount - a.price.amount);
    else if (sort === 'newest') listings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    else if (sort === 'oldest') listings.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    else listings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.status(200).json({
      success: true,
      data: { listings }
    });
  } catch (error) {
    console.error('Get listings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch listings.'
    });
  }
};

// GET /api/listings/:id
exports.getListingById = async (req, res) => {
  try {
    const listing = db.listings.get(req.params.id);
    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found'
      });
    }

    // Increment view count
    listing.stats.views += 1;

    res.status(200).json({
      success: true,
      data: { listing }
    });
  } catch (error) {
    console.error('Get listing error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch listing.'
    });
  }
};

// PUT /api/listings/:id
exports.updateListing = async (req, res) => {
  try {
    const listing = db.listings.get(req.params.id);
    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found'
      });
    }

    if (listing.sellerId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can only update your own listings'
      });
    }

    const { title, description, category, tags, price, delivery, requirements, status } = req.body;

    if (title !== undefined) listing.title = title;
    if (description !== undefined) listing.description = description;
    if (category !== undefined) listing.category = category;
    if (tags !== undefined) listing.tags = tags;
    if (price !== undefined) listing.price = { ...listing.price, ...price };
    if (delivery !== undefined) listing.delivery = { ...listing.delivery, ...delivery };
    if (requirements !== undefined) listing.requirements = requirements;
    if (status !== undefined) listing.status = status;
    listing.updatedAt = new Date().toISOString();

    res.status(200).json({
      success: true,
      message: 'Listing updated successfully',
      data: { listing }
    });
  } catch (error) {
    console.error('Update listing error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update listing.'
    });
  }
};

// DELETE /api/listings/:id
exports.deleteListing = async (req, res) => {
  try {
    const listing = db.listings.get(req.params.id);
    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found'
      });
    }

    if (listing.sellerId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own listings'
      });
    }

    db.listings.delete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Listing deleted successfully'
    });
  } catch (error) {
    console.error('Delete listing error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete listing.'
    });
  }
};