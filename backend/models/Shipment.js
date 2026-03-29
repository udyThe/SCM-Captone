const mongoose = require('mongoose');

const shipmentSchema = new mongoose.Schema(
  {
    shipmentId: {
      type: String,
      unique: true,
      required: true,
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
    },
    source: {
      name: String,
      address: String,
      city: String,
      country: String,
    },
    destination: {
      name: String,
      address: String,
      city: String,
      country: String,
    },
    status: {
      type: String,
      enum: ['Pending', 'In Transit', 'Delivered', 'Cancelled'],
      default: 'Pending',
    },
    carrier: String,
    trackingNumber: String,
    estimatedDelivery: Date,
    actualDelivery: Date,
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    statusHistory: [
      {
        status: String,
        timestamp: {
          type: Date,
          default: Date.now,
        },
        location: String,
        notes: String,
        blockchainHash: String, // Link to blockchain transaction
      },
    ],
    totalCost: Number,
    notes: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model('Shipment', shipmentSchema);
