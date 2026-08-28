// ============================================================
// Escrow Routes
// ============================================================

const express = require('express');
const router = express.Router();
const escrowController = require('../controllers/escrowController');
const { authenticate } = require('../middleware/auth');
const { validateCreateEscrow } = require('../middleware/validate');

// ============================================================
// Escrow Endpoints
// ============================================================

// POST /api/escrows - Create a new escrow
router.post('/', authenticate, validateCreateEscrow, escrowController.createEscrow);

// GET /api/escrows - Get user's escrows
router.get('/', authenticate, escrowController.getEscrows);

// GET /api/escrows/:id - Get escrow by ID
router.get('/:id', authenticate, escrowController.getEscrowById);

// PUT /api/escrows/:id/release - Release escrow funds to seller
router.put('/:id/release', authenticate, escrowController.releaseEscrow);

// PUT /api/escrows/:id/dispute - Open a dispute on escrow
router.put('/:id/dispute', authenticate, escrowController.disputeEscrow);

module.exports = router;