const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { adminOnly } = require('../middleware/role');
const {
  getStats,
  getAllUsers,
  updateUserRole,
  deleteUser,
  getAllClaims,
  getAllItems,
  deleteItem,
  reviewClaim,
  markReturned,
} = require('../controllers/adminController');

// Every route here requires BOTH a valid login token AND admin role
router.use(protect, adminOnly);

router.get('/stats', getStats);
router.get('/users', getAllUsers);
router.put('/users/:id/role', updateUserRole);
router.delete('/users/:id', deleteUser);
router.get('/claims', getAllClaims);
router.put('/claims/:id/status', reviewClaim);
router.put('/claims/:id/return', markReturned);
router.get('/items', getAllItems);
router.delete('/items/:id', deleteItem);

module.exports = router;