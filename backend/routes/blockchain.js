const express = require('express');
const router = express.Router();
const { auth, adminOnly } = require('../middleware/auth');
const {
  getBlockchain,
  validateBlockchain,
  getBlockchainTransactions,
  tamperDemo,
  restoreBlockchain,
  getBlockchainStatus,
} = require('../controllers/blockchainController');

// Public blockchain view (read-only)
router.get('/chain', getBlockchain);
router.get('/status', getBlockchainStatus);
router.post('/validate', validateBlockchain);

// Authentication required
router.get('/transactions', auth, getBlockchainTransactions);

// Admin only - tamper demonstration
router.post('/tamper-demo', auth, adminOnly, tamperDemo);
router.post('/restore', auth, adminOnly, restoreBlockchain);

module.exports = router;
