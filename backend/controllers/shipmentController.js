const Shipment = require('../models/Shipment');
const Product = require('../models/Product');
const BlockchainLedger = require('../models/BlockchainLedger');
const blockchain = require('../services/blockchainService');
const crypto = require('crypto');

// Create shipment
exports.createShipment = async (req, res) => {
  try {
    const { productId, quantity, source, destination, carrier, trackingNumber, estimatedDelivery, totalCost, notes } =
      req.body;

    console.log('📦 Creating shipment with:', { productId, quantity, source, destination, userId: req.userId });

    // Validate required fields
    if (!productId) {
      return res.status(400).json({ message: 'Product ID is required' });
    }
    if (!quantity) {
      return res.status(400).json({ message: 'Quantity is required' });
    }
    if (!req.userId) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    // Validate product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found. ProductID: ' + productId });
    }

    // Generate shipment ID
    const shipmentId = `SHIP-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

    const shipment = await Shipment.create({
      shipmentId,
      product: productId,
      quantity,
      source,
      destination,
      carrier,
      trackingNumber,
      estimatedDelivery,
      totalCost,
      notes,
      createdBy: req.userId,
      status: 'Pending',
      statusHistory: [
        {
          status: 'Pending',
          timestamp: new Date(),
          location: source.city,
          notes: 'Shipment created',
        },
      ],
    });

    // Create blockchain ledger entry
    const transactionData = {
      type: 'SHIPMENT_CREATED',
      shipmentId,
      productId,
      quantity,
      source,
      destination,
      timestamp: new Date().toISOString(),
    };

    const dataHash = crypto.createHash('sha256').update(JSON.stringify(transactionData)).digest('hex');

    const ledgerEntry = await BlockchainLedger.create({
      blockIndex: blockchain.chain.length, // Current block index
      transactionType: 'SHIPMENT_CREATED',
      referenceId: shipment._id.toString(),
      referenceType: 'Shipment',
      dataHash,
      data: transactionData,
      createdBy: req.userId,
    });

    // Add transaction to blockchain as a new block
    const newBlock = blockchain.addBlock(transactionData);
    console.log('⛓️ New block added to blockchain at index:', newBlock.index, 'Hash:', newBlock.hash);

    // Update ledger with actual block hash
    ledgerEntry.blockHash = newBlock.hash;
    await ledgerEntry.save();

    // Update shipment with blockchain hash
    shipment.statusHistory[0].blockchainHash = dataHash;
    await shipment.save();

    console.log('✅ Shipment created successfully:', shipment._id);

    res.status(201).json({
      message: 'Shipment created successfully',
      shipmentId: shipment._id,
      shipmentNumber: shipment.shipmentId,
      blockchainHash: dataHash,
    });
  } catch (error) {
    console.error('❌ Error creating shipment:', error);
    res.status(500).json({ message: 'Error creating shipment', error: error.message });
  }
};

// Get all shipments
exports.getAllShipments = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, search } = req.query;

    let query = {};

    if (status) {
      query.status = status;
    }

    if (search) {
      query.$or = [{ shipmentId: { $regex: search, $options: 'i' } }];
    }

    const skip = (page - 1) * limit;
    const shipments = await Shipment.find(query)
      .skip(skip)
      .limit(parseInt(limit))
      .populate('product', 'name sku')
      .populate('createdBy', 'email firstName lastName');

    const total = await Shipment.countDocuments(query);

    res.json({
      message: 'Shipments retrieved successfully',
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      shipments,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving shipments', error: error.message });
  }
};

// Get single shipment
exports.getShipment = async (req, res) => {
  try {
    const shipment = await Shipment.findById(req.params.id)
      .populate('product', 'name sku category')
      .populate('createdBy', 'email firstName lastName');

    if (!shipment) {
      return res.status(404).json({ message: 'Shipment not found' });
    }

    res.json({
      message: 'Shipment retrieved successfully',
      shipment,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving shipment', error: error.message });
  }
};

// Update shipment status
exports.updateShipmentStatus = async (req, res) => {
  try {
    const { status, location, notes } = req.body;

    const shipment = await Shipment.findById(req.params.id);

    if (!shipment) {
      return res.status(404).json({ message: 'Shipment not found' });
    }

    // Validate status
    const validStatuses = ['Pending', 'In Transit', 'Delivered', 'Cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    // Update shipment
    shipment.status = status;
    if (status === 'Delivered') {
      shipment.actualDelivery = new Date();
    }

    // Add to status history
    const statusEntry = {
      status,
      timestamp: new Date(),
      location: location || shipment.destination.city,
      notes: notes || `Status updated to ${status}`,
    };

    // Create blockchain entry
    const transactionData = {
      type: 'STATUS_UPDATED',
      shipmentId: shipment.shipmentId,
      previousStatus: shipment.statusHistory[shipment.statusHistory.length - 1].status,
      newStatus: status,
      location,
      timestamp: new Date().toISOString(),
    };

    const dataHash = crypto.createHash('sha256').update(JSON.stringify(transactionData)).digest('hex');

    statusEntry.blockchainHash = dataHash;
    shipment.statusHistory.push(statusEntry);

    // Create blockchain ledger entry
    await BlockchainLedger.create({
      transactionType: 'STATUS_UPDATED',
      referenceId: shipment._id,
      referenceType: 'Shipment',
      dataHash,
      data: transactionData,
      createdBy: req.userId,
    });

    await shipment.save();

    res.json({
      message: 'Shipment status updated successfully',
      shipment,
      blockchainHash: dataHash,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error updating shipment', error: error.message });
  }
};
