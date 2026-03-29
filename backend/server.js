const express = require('express');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('./utils/database');
const errorHandler = require('./middleware/errorHandler');

// Import blockchain service (will be rebuilt after DB connects)
const { rebuildBlockchainFromDatabase } = require('./services/blockchainService');

// Import routes
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const shipmentRoutes = require('./routes/shipments');
const blockchainRoutes = require('./routes/blockchain');

// Initialize Express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ message: '✅ Server is running', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/shipments', shipmentRoutes);
app.use('/api/blockchain', blockchainRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Error handler middleware
app.use(errorHandler);

// Start server with proper async initialization
const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    // Connect to MongoDB first
    await connectDB();
    
    // Then rebuild blockchain from database
    await rebuildBlockchainFromDatabase();
    
    // Finally start the server
    app.listen(PORT, () => {
      console.log(`
╔════════════════════════════════════════════════════════════╗
║   Blockchain Supply Chain Management System (Backend)      ║
║   Server running on http://localhost:${PORT}                    ║
║   Environment: ${process.env.NODE_ENV || 'development'}                      ║
║   MongoDB: Connected                                       ║
╚════════════════════════════════════════════════════════════╝
  `);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Start the server
startServer();
