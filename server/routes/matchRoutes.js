const express = require('express');

const {
  getMatchesForItem,
  getMyMatches,
} = require('../controllers/matchController');

const { protect } = require('../middleware/auth');

const router = express.Router();

// ============================================
// GET MATCHES FOR LOGGED-IN USER'S ITEMS
// GET /api/matches/mine
// Access: Logged-in users
// ============================================

router.get('/mine', protect, getMyMatches);

// ============================================
// GET MATCHES FOR A SPECIFIC ITEM
// GET /api/matches/:itemId
// Access: Logged-in users
// ============================================

router.get('/:itemId', protect, getMatchesForItem);

module.exports = router;
