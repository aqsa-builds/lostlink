const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  sendMessage,
  getMessagesByClaim,
  getInbox,
} = require('../controllers/messageController');

// Every route here requires the user to be logged in
router.use(protect);

router.get('/inbox', getInbox);
router.get('/:claimId', getMessagesByClaim);
router.post('/', sendMessage);

module.exports = router;