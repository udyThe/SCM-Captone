const Blockchain = require('../utils/blockchain');
const BlockchainLedger = require('../models/BlockchainLedger');

// Shared global blockchain instance - this is used by ALL controllers
const blockchain = new Blockchain();

// Function to rebuild blockchain from database on startup
async function rebuildBlockchainFromDatabase() {
  try {
    // Get all ledger entries sorted by blockIndex
    const ledgerEntries = await BlockchainLedger.find()
      .sort({ blockIndex: 1 })
      .lean();

    console.log(`📦 Found ${ledgerEntries.length} ledger entries in database`);

    // Rebuild blockchain by adding blocks for each ledger entry (genesis block is auto-created, start from first entry)
    for (let i = 0; i < ledgerEntries.length; i++) {
      const entry = ledgerEntries[i];
      // Add block to blockchain using the transaction data
      blockchain.addBlock(entry.data);
    }

    console.log(`⛓️ Blockchain rebuilt successfully! Total blocks: ${blockchain.chain.length}`);
    return true;
  } catch (error) {
    console.error('❌ Error rebuilding blockchain from database:', error.message);
    return false;
  }
}

module.exports = blockchain;
module.exports.rebuildBlockchainFromDatabase = rebuildBlockchainFromDatabase;
