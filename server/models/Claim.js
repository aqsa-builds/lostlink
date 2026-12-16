
const mongoose = require('mongoose');

const claimSchema = new mongoose.Schema(
  {
    // User who is claiming the found item
    claimant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Claimant is required'],
    },

    // Item being claimed
    itemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Item',
      required: [true, 'Item ID is required'],
    },

    // Reason why the user believes the item belongs to them
    claimReason: {
      type: String,
      required: [true, 'Claim reason is required'],
      trim: true,
      minlength: [
        10,
        'Claim reason must be at least 10 characters',
      ],
      maxlength: [
        1000,
        'Claim reason cannot exceed 1000 characters',
      ],
    },

    // Additional information or proof provided by claimant
    evidenceDescription: {
      type: String,
      trim: true,
      maxlength: [
        2000,
        'Evidence description cannot exceed 2000 characters',
      ],
      default: '',
    },

    // Current claim status
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      required: true,
    },

    // Admin who reviewed the claim
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },

    // Admin's explanation or feedback
    reviewNotes: {
      type: String,
      trim: true,
      maxlength: [
        1000,
        'Review notes cannot exceed 1000 characters',
      ],
      default: '',
    },

    // Date when the claim was reviewed
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,

    // Respect the shared database rules.
    // Index creation must be approved and
    // performed by the database administrator.
    autoIndex: false,
  }
);

// ============================================
// DUPLICATE ACTIVE CLAIM PROTECTION
// ============================================

// Prevent the same user from having more than
// one pending or approved claim for the same item.
//
// Rejected claims are excluded so that users
// can submit another claim if appropriate.
//
// This index is declared here but will not be
// created automatically because autoIndex is false.

claimSchema.index(
  {
    claimant: 1,
    itemId: 1,
  },
  {
    name: 'unique_active_claim_per_user_item',
    unique: true,
    partialFilterExpression: {
      status: {
        $in: ['pending', 'approved'],
      },
    },
  }
);

// Create the Claim model
const Claim = mongoose.model('Claim', claimSchema);

module.exports = Claim;
