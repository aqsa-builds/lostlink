const Item = require('../models/Item');

// GET /api/items  (public) - search + filter
const getItems = async (req, res, next) => {
  try {
    const { search, category, location, date, type, status } = req.query;
    const filter = {};

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }
    if (category) filter.category = category;
    if (type) filter.type = type;
    if (status) filter.status = status;
    if (location) filter.location = { $regex: location, $options: 'i' };
    if (date) {
      const start = new Date(date);
      const end = new Date(date);
      end.setDate(end.getDate() + 1);
      filter.date = { $gte: start, $lt: end };
    }

    const items = await Item.find(filter)
      .populate('reportedBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json(items);
  } catch (error) {
    next(error);
  }
};

// GET /api/items/mine  (logged in)
const getMyItems = async (req, res, next) => {
  try {
    const items = await Item.find({ reportedBy: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json(items);
  } catch (error) {
    next(error);
  }
};

// GET /api/items/:id  (public)
const getItemById = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id).populate('reportedBy', 'name email');
    if (!item) {
      res.status(404);
      throw new Error('Item not found');
    }
    res.status(200).json(item);
  } catch (error) {
    next(error);
  }
};

// POST /api/items  (logged in)
const createItem = async (req, res, next) => {
  try {
    const { type, title, description, category, location, date, imageUrl } = req.body;

    if (!type || !title || !description || !category || !location || !date) {
      res.status(400);
      throw new Error('Please fill all required fields');
    }

    const item = await Item.create({
      type,
      title,
      description,
      category,
      location,
      date,
      imageUrl,
      reportedBy: req.user._id,
    });

    res.status(201).json(item);
  } catch (error) {
    if (error.name === 'ValidationError') res.status(400);
    next(error);
  }
};

// PUT /api/items/:id  (owner or admin)
const updateItem = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      res.status(404);
      throw new Error('Item not found');
    }

    const isOwner = item.reportedBy.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not allowed to edit this item');
    }

    const { type, title, description, category, location, date, imageUrl } = req.body;
    if (type !== undefined) item.type = type;
    if (title !== undefined) item.title = title;
    if (description !== undefined) item.description = description;
    if (category !== undefined) item.category = category;
    if (location !== undefined) item.location = location;
    if (date !== undefined) item.date = date;
    if (imageUrl !== undefined) item.imageUrl = imageUrl;

    const updated = await item.save();
    res.status(200).json(updated);
  } catch (error) {
    if (error.name === 'ValidationError') res.status(400);
    next(error);
  }
};

// DELETE /api/items/:id  (owner or admin)
const deleteItem = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      res.status(404);
      throw new Error('Item not found');
    }

    const isOwner = item.reportedBy.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not allowed to delete this item');
    }

    await item.deleteOne();
    res.status(200).json({ message: 'Item deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getItems, getMyItems, getItemById, createItem, updateItem, deleteItem };