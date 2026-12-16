
const express = require('express');

const {
  createClaim,
  getMyClaims,
  getClaimById,
  cancelClaim,
} = require('../controllers/claimController');

const { protect } = require('../middleware/auth');

const router = express.Router();

// ============================================
// CREATE A NEW CLAIM
// POST /api/claims
// Access: Logged-in users
// ============================================

router.post('/', protect, createClaim);

// ============================================
// GET LOGGED-IN USER'S CLAIMS
// GET /api/claims
// Access: Logged-in users
// ============================================

router.get('/', protect, getMyClaims);

// ============================================
// GET A SINGLE CLAIM
// GET /api/claims/:id
// Access: Claim owner
// ============================================

router.get('/:id', protect, getClaimById);

// ============================================
// CANCEL A PENDING CLAIM
// DELETE /api/claims/:id
// Access: Claim owner
// ============================================

router.delete('/:id', protect, cancelClaim);

module.exports = router;
