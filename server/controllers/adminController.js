const User = require('../models/User');
const Item = require('../models/Item');
const Claim = require('../models/Claim');

exports.getStats = async (req, res, next) => {
  try {
    const [totalUsers, totalItems, totalClaims, pendingClaims] = await Promise.all([
      User.countDocuments(),
      Item.countDocuments(),
      Claim.countDocuments(),
      Claim.countDocuments({ status: 'pending' }),
    ]);
    res.json({ totalUsers, totalItems, totalClaims, pendingClaims });
  } catch (error) {
    next(error);
  }
};

exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    next(error);
  }
};

exports.updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) {
      res.status(400);
      throw new Error('Role must be user or admin');
    }
    if (req.params.id === req.user.id) {
      res.status(400);
      throw new Error('You cannot change your own role');
    }
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password');
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }
    res.json(user);
  } catch (error) {
    next(error);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user.id) {
      res.status(400);
      throw new Error('You cannot delete your own account');
    }
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }
    res.json({ message: 'User deleted' });
  } catch (error) {
    next(error);
  }
};

exports.getAllItems = async (req, res, next) => {
  try {
    const items = await Item.find().populate('reportedBy', 'name email').sort({ createdAt: -1 });
    res.json(items);
  } catch (error) {
    next(error);
  }
};

exports.deleteItem = async (req, res, next) => {
  try {
    const item = await Item.findByIdAndDelete(req.params.id);
    if (!item) {
      res.status(404);
      throw new Error('Item not found');
    }
    res.json({ message: 'Item deleted' });
  } catch (error) {
    next(error);
  }
};

exports.getAllClaims = async (req, res, next) => {
  try {
    const claims = await Claim.find()
      .populate('itemId', 'title type status')
      .populate('claimant', 'name email')
      .sort({ createdAt: -1 });
    res.json(claims);
  } catch (error) {
    next(error);
  }
};

// PUT /api/admin/claims/:id/status   body: { status: 'approved' | 'rejected', reviewNotes? }
exports.reviewClaim = async (req, res, next) => {
  try {
    const { status, reviewNotes = '' } = req.body || {};
    if (!['approved', 'rejected'].includes(status)) {
      res.status(400);
      throw new Error('Status must be approved or rejected');
    }
    const claim = await Claim.findById(req.params.id);
    if (!claim) {
      res.status(404);
      throw new Error('Claim not found');
    }
    if (claim.status !== 'pending') {
      res.status(400);
      throw new Error('Only pending claims can be reviewed');
    }

    claim.status = status;
    claim.reviewedBy = req.user._id;
    claim.reviewedAt = new Date();
    claim.reviewNotes = String(reviewNotes).trim().slice(0, 1000);
    await claim.save();

    // Keep the item status in sync with the claim
    if (status === 'approved') {
      await Item.findByIdAndUpdate(claim.itemId, { status: 'verified' });
    } else {
      const stillActive = await Claim.exists({
        itemId: claim.itemId,
        status: { $in: ['pending', 'approved'] },
      });
      if (!stillActive) {
        await Item.findByIdAndUpdate(claim.itemId, { status: 'reported' });
      }
    }

    const updated = await Claim.findById(claim._id)
      .populate('itemId', 'title type status')
      .populate('claimant', 'name email');
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// PUT /api/admin/claims/:id/return  (item handed back to its owner)
exports.markReturned = async (req, res, next) => {
  try {
    const claim = await Claim.findById(req.params.id);
    if (!claim) {
      res.status(404);
      throw new Error('Claim not found');
    }
    if (claim.status !== 'approved') {
      res.status(400);
      throw new Error('Only approved claims can be marked as returned');
    }
    await Item.findByIdAndUpdate(claim.itemId, { status: 'returned' });
    const updated = await Claim.findById(claim._id)
      .populate('itemId', 'title type status')
      .populate('claimant', 'name email');
    res.json(updated);
  } catch (error) {
    next(error);
  }
};
