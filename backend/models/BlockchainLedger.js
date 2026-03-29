const mongoose = require('mongoose');

const blockchainLedgerSchema = new mongoose.Schema(
  {
    blockIndex: {
      type: Number,
      required: true,
    },
    transactionType: {
      type: String,
      enum: ['PRODUCT_CREATED', 'SHIPMENT_CREATED', 'STATUS_UPDATED', 'ORDER_PLACED'],
      required: true,
    },
    referenceId: {
      type: String, // ID of product, shipment, or order
      required: true,
    },
    referenceType: {
      type: String,
      enum: ['Product', 'Shipment', 'Order'],
      required: true,
    },
    dataHash: String, // SHA-256 hash of the transaction data
    previousHash: String,
    blockHash: String,
    timestamp: {
      type: Date,
      default: Date.now,
    },
    data: mongoose.Schema.Types.Mixed, // Actual transaction data
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    isCorrupted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('BlockchainLedger', blockchainLedgerSchema);
