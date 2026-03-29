const crypto = require('crypto');

class Block {
  constructor(index, timestamp, data, previousHash = '0') {
    this.index = index;
    this.timestamp = timestamp;
    this.data = data;
    this.previousHash = previousHash;
    this.hash = this.calculateHash();
    this.nonce = 0;
  }

  calculateHash() {
    const combinedData = JSON.stringify(this.data);
    return crypto
      .createHash('sha256')
      .update(`${this.index}${this.timestamp}${combinedData}${this.previousHash}${this.nonce}`)
      .digest('hex');
  }

  proofOfWork(difficulty = 2) {
    while (this.hash.substring(0, difficulty) !== Array(difficulty + 1).join('0')) {
      this.nonce++;
      this.hash = this.calculateHash();
    }
  }
}

class Blockchain {
  constructor() {
    this.chain = [];
    this.difficulty = 2;
    this.tamperLog = [];
    this.createGenesisBlock();
  }

  createGenesisBlock() {
    const genesisBlock = new Block(0, '2026-01-01T00:00:00.000Z', { type: 'GENESIS' }, '0'); // Fixed timestamp
    genesisBlock.isCorrupted = false; // Explicitly mark as not corrupted
    this.chain.push(genesisBlock);
  }

  clearChain() {
    // Reset blockchain to clean state with only genesis block and clear tamper log
    this.chain = [];
    this.tamperLog = [];
    this.createGenesisBlock();
  }

  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  addBlock(data) {
    const previousBlock = this.getLatestBlock();
    const newBlock = new Block(
      this.chain.length,
      new Date().toISOString(),
      data,
      previousBlock.hash
    );
    newBlock.proofOfWork(this.difficulty);
    newBlock.isCorrupted = false; // Explicitly mark as not corrupted
    this.chain.push(newBlock);
    return newBlock;
  }

  validateChain() {
    // Skip genesis block (index 0) - it's always valid and immutable
    for (let i = 1; i < this.chain.length; i++) {
      const currentBlock = this.chain[i];

      // Check if block is marked as corrupted
      if (currentBlock.isCorrupted) {
        return false;
      }

      // Check if current block's hash is valid
      if (currentBlock.hash !== currentBlock.calculateHash()) {
        return false;
      }

      // Check if link to previous block is valid
      const previousBlock = this.chain[i - 1];
      if (currentBlock.previousHash !== previousBlock.hash) {
        return false;
      }
    }
    return true;
  }

  validateChainDetailed() {
    const report = {
      isValid: true,
      invalidBlocks: [],
      brokenLinks: [],
      totalBlocks: this.chain.length,
    };

    for (let i = 1; i < this.chain.length; i++) {
      const currentBlock = this.chain[i];
      const previousBlock = this.chain[i - 1];

      // Check if block is marked as corrupted
      if (currentBlock.isCorrupted) {
        report.isValid = false;
        report.invalidBlocks.push({
          blockIndex: i,
          issues: ['Block is marked as corrupted'],
        });
        continue;
      }

      // Check if current block's hash is valid
      const recalculatedHash = currentBlock.calculateHash();
      if (currentBlock.hash !== recalculatedHash) {
        report.isValid = false;
        report.invalidBlocks.push({
          index: i,
          reason: 'Hash mismatch',
          storedHash: currentBlock.hash,
          calculatedHash: recalculatedHash,
          data: currentBlock.data,
        });
      }

      // Check if link to previous block is valid
      if (currentBlock.previousHash !== previousBlock.hash) {
        report.isValid = false;
        report.brokenLinks.push({
          fromBlock: i - 1,
          toBlock: i,
          reason: 'Previous hash does not match',
          expectedHash: previousBlock.hash,
          storedPreviousHash: currentBlock.previousHash,
        });
      }
    }

    return report;
  }

  corruptBlock(index, newData) {
    if (index <= 0 || index >= this.chain.length) {
      throw new Error('Cannot corrupt genesis block or non-existent block');
    }

    const blockToCorrupt = this.chain[index];
    const originalData = JSON.parse(JSON.stringify(blockToCorrupt.data));

    // Simply mark the block as corrupted using a flag
    blockToCorrupt.isCorrupted = true;
    blockToCorrupt.corruptedData = newData;

    // Store in tamper log for reference
    this.tamperLog.push({
      blockIndex: index,
      originalData: originalData,
      corruptedData: newData,
      corruptedAt: new Date().toISOString(),
    });

    return {
      blockIndex: index,
      originalData: originalData,
      corruptedData: newData,
      isCorrupted: true,
    };
  }

  restoreChain() {
    if (this.tamperLog.length === 0) {
      return { message: 'No tampering detected', success: false };
    }

    const lastTamper = this.tamperLog[this.tamperLog.length - 1];
    const blockIndex = lastTamper.blockIndex;
    const blockToRestore = this.chain[blockIndex];

    // Simply remove the corrupted flag
    blockToRestore.isCorrupted = false;
    delete blockToRestore.corruptedData;

    this.tamperLog.pop();

    return {
      message: 'Chain restored to valid state',
      success: true,
      restoredBlock: blockIndex,
    };
  }

  getFullChain() {
    return this.chain.map((block, index) => {
      let isValid = true;
      
      // Genesis block (index 0) is always valid - it's the foundation and can't be corrupted
      if (index === 0) {
        isValid = true;
      } else {
        // For all other blocks, check if marked as corrupted
        if (block.isCorrupted) {
          isValid = false;
        }
        
        // Check if the block's hash is valid
        const recalculatedHash = block.calculateHash();
        if (block.hash !== recalculatedHash) {
          isValid = false;
        }
        
        // Check if link to previous block is valid
        const previousBlock = this.chain[index - 1];
        if (block.previousHash !== previousBlock.hash) {
          isValid = false;
        }
      }
      
      return {
        index: block.index,
        timestamp: block.timestamp,
        data: block.data,
        previousHash: block.previousHash,
        hash: block.hash,
        nonce: block.nonce,
        isValid: isValid,
        isCorrupted: block.isCorrupted || false,
      };
    });
  }

  getTamperLog() {
    return this.tamperLog;
  }
}

module.exports = Blockchain;
