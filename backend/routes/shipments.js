const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const {
  createShipment,
  getAllShipments,
  getShipment,
  updateShipmentStatus,
} = require('../controllers/shipmentController');

// All shipment routes require authentication
router.post('/', auth, createShipment);
router.get('/', auth, getAllShipments);
router.get('/:id', auth, getShipment);
router.put('/:id/status', auth, updateShipmentStatus);

module.exports = router;
