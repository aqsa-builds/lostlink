
const mongoose = require('mongoose');
const Claim = require('../models/Claim');
const Item = require('../models/Item');

// ============================================
// SHARED CLAIM CONSTANTS
// ============================================

const ACTIVE_CLAIM_STATUSES = [
  'pending',
  'approved',
];

const DUPLICATE_CLAIM_MESSAGE =
  'You have already submitted an active claim for this item';

const ITEM_POPULATE_FIELDS =
  'title description category location type imageUrl status date';


// ============================================
// CREATE A NEW CLAIM
// POST /api/claims
// Access: Logged-in users
// ============================================

const createClaim = async (req, res, next) => {
  try {
    const {
      itemId,
      claimReason,
      evidenceDescription = '',
    } = req.body || {};

    // Validate item ID
    if (
      typeof itemId !== 'string' ||
      !mongoose.isValidObjectId(itemId)
    ) {
      res.status(400);
      throw new Error('A valid item ID is required');
    }

    // Validate claim reason
    if (
      typeof claimReason !== 'string' ||
      claimReason.trim().length < 10
    ) {
      res.status(400);
      throw new Error(
        'Claim reason must be at least 10 characters'
      );
    }

    if (claimReason.trim().length > 1000) {
      res.status(400);
      throw new Error(
        'Claim reason cannot exceed 1000 characters'
      );
    }

    // Validate evidence description
    if (
      typeof evidenceDescription !== 'string' ||
      evidenceDescription.trim().length > 2000
    ) {
      res.status(400);
      throw new Error(
        'Evidence must be text and cannot exceed 2000 characters'
      );
    }

    // Check whether the item exists
    const item = await Item.findById(itemId);

    if (!item) {
      res.status(404);
      throw new Error('Item not found');
    }

    // Only found items can be claimed
    if (item.type !== 'found') {
      res.status(400);
      throw new Error('Only found items can be claimed');
    }

    // Prevent users from claiming their own items
    if (
      item.reportedBy.toString() ===
      req.user.id.toString()
    ) {
      res.status(400);
      throw new Error(
        'You cannot claim your own item'
      );
    }

    // Check item availability
    if (
      item.status === 'returned' ||
      item.status === 'verified'
    ) {
      res.status(400);
      throw new Error(
        'This item is no longer available for claiming'
      );
    }

    // First layer of duplicate protection:
    // Check for an existing active claim.
    const existingClaim = await Claim.findOne({
      claimant: req.user.id,
      itemId,
      status: {
        $in: ACTIVE_CLAIM_STATUSES,
      },
    });

    if (existingClaim) {
      res.status(409);
      throw new Error(DUPLICATE_CLAIM_MESSAGE);
    }

    // Create the claim using only permitted fields.
    // Claimant and status are controlled by the server.
    const claim = await Claim.create({
      claimant: req.user.id,
      itemId,
      claimReason: claimReason.trim(),
      evidenceDescription: evidenceDescription.trim(),
      status: 'pending',
    });

    // Status tracking: the item now has a claim waiting for review
    await Item.findByIdAndUpdate(itemId, { status: 'claim_submitted' });

    // Include item information in the response
    await claim.populate(
      'itemId',
      ITEM_POPULATE_FIELDS
    );

    res.status(201).json({
      message: 'Claim submitted successfully',
      claim,
    });

  } catch (error) {

    // Second layer of duplicate protection:
    // Handle MongoDB duplicate-key errors.
    //
    // This protects against simultaneous claim
    // submissions once the unique index is active.

    const isDuplicateClaim =
      error.code === 11000 &&
      (
        (
          error.keyPattern?.claimant === 1 &&
          error.keyPattern?.itemId === 1
        ) ||
        (
          typeof error.message === 'string' &&
          error.message.includes(
            'unique_active_claim_per_user_item'
          )
        )
      );

    if (isDuplicateClaim) {
      res.status(409);

      return next(
        new Error(DUPLICATE_CLAIM_MESSAGE)
      );
    }

    next(error);
  }
};


// ============================================
// GET LOGGED-IN USER'S CLAIMS
// GET /api/claims
// Access: Logged-in users
// ============================================

const getMyClaims = async (req, res, next) => {
  try {
    const claims = await Claim.find({
      claimant: req.user.id,
    })
      .populate(
        'itemId',
        ITEM_POPULATE_FIELDS
      )
      .populate('reviewedBy', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json(claims);

  } catch (error) {
    next(error);
  }
};


// ============================================
// GET A SINGLE CLAIM
// GET /api/claims/:id
// Access: Claim owner
// ============================================

const getClaimById = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Validate claim ID
    if (!mongoose.isValidObjectId(id)) {
      res.status(400);
      throw new Error('Invalid claim ID');
    }

    // Find the claim
    const claim = await Claim.findById(id)
      .populate(
        'itemId',
        ITEM_POPULATE_FIELDS
      )
      .populate('reviewedBy', 'name');

    if (!claim) {
      res.status(404);
      throw new Error('Claim not found');
    }

    // Ensure the claim belongs to the logged-in user
    if (
      claim.claimant.toString() !==
      req.user.id.toString()
    ) {
      res.status(403);
      throw new Error(
        'You are not authorized to view this claim'
      );
    }

    res.status(200).json(claim);

  } catch (error) {
    next(error);
  }
};


// ============================================
// CANCEL A PENDING CLAIM
// DELETE /api/claims/:id
// Access: Claim owner
// ============================================

const cancelClaim = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Validate claim ID
    if (!mongoose.isValidObjectId(id)) {
      res.status(400);
      throw new Error('Invalid claim ID');
    }

    // Find the claim
    const claim = await Claim.findById(id);

    if (!claim) {
      res.status(404);
      throw new Error('Claim not found');
    }

    // Check claim ownership
    if (
      claim.claimant.toString() !==
      req.user.id.toString()
    ) {
      res.status(403);
      throw new Error(
        'You are not authorized to cancel this claim'
      );
    }

    // Only pending claims can be cancelled
    if (claim.status !== 'pending') {
      res.status(400);
      throw new Error(
        'Only pending claims can be cancelled'
      );
    }

    // Atomically delete only if the claim
    // still belongs to the user and is pending.
    const deletedClaim = await Claim.findOneAndDelete({
      _id: id,
      claimant: req.user.id,
      status: 'pending',
    });

    if (!deletedClaim) {
      res.status(409);
      throw new Error(
        'Claim status has changed. Please refresh and try again'
      );
    }

    res.status(200).json({
      message: 'Claim cancelled successfully',
    });

  } catch (error) {
    next(error);
  }
};


// ============================================
// EXPORT CONTROLLER FUNCTIONS
// ============================================

module.exports = {
  createClaim,
  getMyClaims,
  getClaimById,
  cancelClaim,
};
