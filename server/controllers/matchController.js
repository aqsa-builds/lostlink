const mongoose = require('mongoose');
const Item = require('../models/Item');

const {
  findMatchingItems,
  MIN_MATCH_SCORE,
  MAX_MATCH_RESULTS,
} = require('../utils/matchingAlgorithm');

// ============================================
// MATCHING CONFIGURATION
// ============================================

// Items that are still eligible for matching
const ACTIVE_STATUSES = [
  'reported',
  'matched',
  'claim_submitted',
];

// Fields required for matching and display
const ITEM_FIELDS =
  '_id title description category location type date imageUrl status reportedBy createdAt updatedAt';

// ============================================
// HELPER: GET OPPOSITE ITEM TYPE
// ============================================

const getOppositeType = (type) => {
  return type === 'lost' ? 'found' : 'lost';
};

// ============================================
// HELPER: FORMAT MATCH RESPONSE
// ============================================

const formatMatchResponse = (sourceItem, matches) => {
  return {
    sourceItem,
    totalMatches: matches.length,
    matches,
  };
};

// ============================================
// GET MATCHES FOR A SPECIFIC ITEM
// GET /api/matches/:itemId
// Access: Logged-in users
// ============================================

const getMatchesForItem = async (req, res, next) => {
  try {
    const { itemId } = req.params;

    // Validate item ID
    if (!mongoose.isValidObjectId(itemId)) {
      res.status(400);
      throw new Error('Invalid item ID');
    }

    // Retrieve the source item
    const sourceItem = await Item.findById(itemId)
      .select(ITEM_FIELDS)
      .lean();

    // Check whether the item exists
    if (!sourceItem) {
      res.status(404);
      throw new Error('Item not found');
    }

    // Completed items are not eligible for matching
    if (!ACTIVE_STATUSES.includes(sourceItem.status)) {
      return res.status(200).json(
        formatMatchResponse(sourceItem, [])
      );
    }

    // Determine which type of item to search for
    const oppositeType = getOppositeType(
      sourceItem.type
    );

    // Retrieve eligible candidate items
    const candidateItems = await Item.find({
      _id: { $ne: sourceItem._id },
      type: oppositeType,
      status: { $in: ACTIVE_STATUSES },

      // Exclude reports made by the same person
      reportedBy: { $ne: sourceItem.reportedBy },
    })
      .select(ITEM_FIELDS)
      .lean();

    // Apply the matching algorithm
    const matches = findMatchingItems(
      sourceItem,
      candidateItems,
      MIN_MATCH_SCORE,
      MAX_MATCH_RESULTS
    );

    // Return ranked matching suggestions
    res.status(200).json(
      formatMatchResponse(sourceItem, matches)
    );
  } catch (error) {
    next(error);
  }
};

// ============================================
// GET MATCHES FOR LOGGED-IN USER'S ITEMS
// GET /api/matches/mine
// Access: Logged-in users
// ============================================

const getMyMatches = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // Retrieve the user's active reported items
    const myItems = await Item.find({
      reportedBy: userId,
      status: { $in: ACTIVE_STATUSES },
    })
      .select(ITEM_FIELDS)
      .sort({ createdAt: -1 })
      .lean();

    // Return an empty result if the user
    // has not reported any active items
    if (myItems.length === 0) {
      return res.status(200).json({
        totalItems: 0,
        itemsWithMatches: 0,
        totalMatches: 0,
        results: [],
      });
    }

    // Retrieve active items reported by other users
    const candidateItems = await Item.find({
      reportedBy: { $ne: userId },
      status: { $in: ACTIVE_STATUSES },
    })
      .select(ITEM_FIELDS)
      .lean();

    // Separate lost and found candidate items
    const lostCandidates = candidateItems.filter(
      (item) => item.type === 'lost'
    );

    const foundCandidates = candidateItems.filter(
      (item) => item.type === 'found'
    );

    // Calculate matches for every personal report
    const results = myItems.map((sourceItem) => {
      const candidates =
        sourceItem.type === 'lost'
          ? foundCandidates
          : lostCandidates;

      const matches = findMatchingItems(
        sourceItem,
        candidates,
        MIN_MATCH_SCORE,
        MAX_MATCH_RESULTS
      );

      return formatMatchResponse(
        sourceItem,
        matches
      );
    });

    // Count reports that have at least one match
    const itemsWithMatches = results.filter(
      (result) => result.totalMatches > 0
    ).length;

    // Count all returned matching suggestions
    const totalMatches = results.reduce(
      (total, result) =>
        total + result.totalMatches,
      0
    );

    // Return the complete matching summary
    res.status(200).json({
      totalItems: myItems.length,
      itemsWithMatches,
      totalMatches,
      results,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMatchesForItem,
  getMyMatches,
};
