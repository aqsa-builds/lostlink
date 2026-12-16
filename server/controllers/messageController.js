const Message = require('../models/Message');
const Claim = require('../models/Claim');

exports.sendMessage = async (req, res, next) => {
  try {
    const { claimId, text } = req.body;
    if (!claimId || !text?.trim()) {
      res.status(400);
      throw new Error('Claim ID and message text are required');
    }

    const claim = await Claim.findById(claimId).populate('itemId', 'reportedBy');
    if (!claim) {
      res.status(404);
      throw new Error('Claim not found');
    }

    const userId = req.user.id;
    const isClaimant = claim.claimant.toString() === userId;
    const isOwner = claim.itemId?.reportedBy?.toString() === userId;
    if (!isClaimant && !isOwner) {
      res.status(403);
      throw new Error('Not authorized for this conversation');
    }

    const message = await Message.create({ claim: claimId, sender: userId, text: text.trim() });
    await message.populate('sender', 'name email');
    res.status(201).json(message);
  } catch (error) {
    next(error);
  }
};

exports.getMessagesByClaim = async (req, res, next) => {
  try {
    const claim = await Claim.findById(req.params.claimId).populate('itemId', 'reportedBy');
    if (!claim) {
      res.status(404);
      throw new Error('Claim not found');
    }

    const userId = req.user.id;
    const isClaimant = claim.claimant.toString() === userId;
    const isOwner = claim.itemId?.reportedBy?.toString() === userId;
    if (!isClaimant && !isOwner) {
      res.status(403);
      throw new Error('Not authorized to view these messages');
    }

    const messages = await Message.find({ claim: req.params.claimId })
      .populate('sender', 'name email')
      .sort({ createdAt: 1 });
    res.json(messages);
  } catch (error) {
    next(error);
  }
};

exports.getInbox = async (req, res, next) => {
  try {
    const messages = await Message.find()
      .populate({
        path: 'claim',
        populate: [
          { path: 'itemId', select: 'title reportedBy', populate: { path: 'reportedBy', select: 'name' } },
          { path: 'claimant', select: 'name' },
        ],
      })
      .populate('sender', 'name')
      .sort({ createdAt: -1 });

    const userId = req.user.id;
    const threads = new Map();

    for (const msg of messages) {
      const claim = msg.claim;
      if (!claim || threads.has(claim._id.toString())) continue;

      const isClaimant = claim.claimant?._id?.toString() === userId;
      const isOwner = claim.itemId?.reportedBy?._id?.toString() === userId;
      if (!isClaimant && !isOwner) continue;

      threads.set(claim._id.toString(), {
        claim,
        otherUser: isClaimant ? claim.itemId?.reportedBy : claim.claimant,
        lastMessage: msg.text,
        updatedAt: msg.createdAt,
      });
    }

    res.json(Array.from(threads.values()));
  } catch (error) {
    next(error);
  }
};