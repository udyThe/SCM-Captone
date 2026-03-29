const blockchain = require('../services/blockchainService');
const BlockchainLedger = require('../models/BlockchainLedger');

// Get full blockchain chain
exports.getBlockchain = async (req, res) => {
  try {
    const chain = blockchain.getFullChain();
    const isValid = blockchain.validateChain();

    res.json({
      message: 'Blockchain retrieved successfully',
      totalBlocks: chain.length,
      isValid,
      chain,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving blockchain', error: error.message });
  }
};

// Validate blockchain
exports.validateBlockchain = async (req, res) => {
  try {
    const validationReport = blockchain.validateChainDetailed();

    res.json({
      message: 'Blockchain validation completed',
      report: validationReport,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error validating blockchain', error: error.message });
  }
};

// Get all blockchain transactions
exports.getBlockchainTransactions = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const transactions = await BlockchainLedger.find()
      .skip(skip)
      .limit(parseInt(limit))
      .populate('createdBy', 'email firstName lastName')
      .sort({ createdAt: -1 });

    const total = await BlockchainLedger.countDocuments();

    res.json({
      message: 'Transactions retrieved successfully',
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      transactions,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving transactions', error: error.message });
  }
};

// Demonstrate tamper detection (Admin only)
exports.tamperDemo = async (req, res) => {
  try {
    const chain = blockchain.getFullChain();

    if (chain.length <= 1) {
      return res.status(400).json({
        message: 'Not enough blocks to demonstrate tampering',
        blocksCount: chain.length,
      });
    }

    // Pick random block to tamper (exclude genesis block)
    const randomBlockIndex = Math.floor(Math.random() * (chain.length - 1)) + 1;
    const blockToTamper = blockchain.chain[randomBlockIndex];

    // Create corrupted data
    const corruptedData = {
      ...blockToTamper.data,
      location: 'TAMPERED_LOCATION',
      tamperedAt: new Date().toISOString(),
    };

    // Corrupt the block
    const tamperInfo = blockchain.corruptBlock(randomBlockIndex, corruptedData);

    // Get updated chain with validation
    const updatedChain = blockchain.getFullChain();
    const validationReport = blockchain.validateChainDetailed();

    res.json({
      message: 'Block marked as corrupted',
      blockIndex: randomBlockIndex,
      isCorrupted: true,
      originalData: tamperInfo.originalData,
      corruptedData: tamperInfo.corruptedData,
      field: 'data',
      validationResult: validationReport,
      chain: updatedChain,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error in tamper demo', error: error.message });
  }
};

// Restore blockchain after tamper demo
exports.restoreBlockchain = async (req, res) => {
  try {
    // Simply restore by unsetting the corruption flag
    const restoreResult = blockchain.restoreChain();

    if (!restoreResult.success) {
      return res.status(400).json(restoreResult);
    }

    const chain = blockchain.getFullChain();
    const validationReport = blockchain.validateChainDetailed();

    res.json({
      message: 'Blockchain restored successfully',
      restoredBlock: restoreResult.restoredBlock,
      isNowValid: validationReport.isValid,
      validationReport,
      chain,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error restoring blockchain', error: error.message });
  }
};

// Add a transaction to blockchain (called internally)
exports.addBlockchainTransaction = (transactionData) => {
  try {
    const block = blockchain.addBlock(transactionData);
    return {
      success: true,
      blockIndex: block.index,
      blockHash: block.hash,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
};

// Get blockchain status
exports.getBlockchainStatus = async (req, res) => {
  try {
    const chain = blockchain.getFullChain();
    const isValid = blockchain.validateChain();
    const totalTransactions = await BlockchainLedger.countDocuments();

    res.json({
      message: 'Blockchain status retrieved',
      status: {
        totalBlocks: chain.length,
        totalTransactions,
        isValid,
        lastBlockHash: chain.length > 0 ? chain[chain.length - 1].hash : null,
        lastBlockTimestamp: chain.length > 0 ? chain[chain.length - 1].timestamp : null,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving blockchain status', error: error.message });
  }
};
