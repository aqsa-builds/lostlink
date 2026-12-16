
const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/auth');

const {
  getItems,
  getItemById,
  getMyItems,
  createItem,
  updateItem,
  deleteItem
} = require('../controllers/itemController');

// Public routes
router.get('/', getItems);
router.get('/mine', protect, getMyItems);
router.get('/:id', getItemById);

// Protected routes
router.post('/', protect, createItem);
router.put('/:id', protect, updateItem);
router.delete('/:id', protect, deleteItem);

module.exports = router;
