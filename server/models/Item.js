
const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['lost', 'found'],
      required: [true, 'Type must be lost or found'],
    },

    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },

    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },

    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: [
        'Electronics',
        'Documents',
        'Bags',
        'Wallets',
        'Keys',
        'Clothing',
        'Footwear',
        'Jewelry',
        'Accessories',
        'Stationery',
        'Books',
        'Bottles',
        'Containers',
        'Sports',
        'Watches',
        'Medical',
        'Vehicles',
        'Household',
        'Cosmetics',
        'Toys',
        'Other',
      ],
    },

    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },

    date: {
      type: Date,
      required: [true, 'Date is required'],
    },

    imageUrl: {
      type: String,
      default: '',
      trim: true,
    },

    status: {
      type: String,
      enum: [
        'reported',
        'matched',
        'claim_submitted',
        'verified',
        'returned',
      ],
      default: 'reported',
    },

    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Item', itemSchema);
