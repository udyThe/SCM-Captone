import React from 'react';
import '../styles/blockchain-viewer.css';

const BlockchainViewer = ({ blockchain, onRefresh }) => {
  if (!blockchain || !blockchain.chain || blockchain.chain.length === 0) {
    return (
      <div className="blockchain-viewer">
        <p>No blocks in blockchain yet</p>
      </div>
    );
  }

  return (
    <div className="blockchain-viewer">
      <div className="viewer-header">
        <h2>Chain Viewer</h2>
        <button onClick={onRefresh} className="btn-refresh">
          🔄 Refresh
        </button>
      </div>

      <div className="chain-display">
        {blockchain.chain.map((block, index) => (
          <div key={index} className={`block ${block.isValid ? 'valid' : 'invalid'}`}>
            <div className="block-header">
              <h3>Block #{block.index}</h3>
              <span className={`validity-badge ${block.isValid ? 'valid' : 'invalid'}`}>
                {block.isValid ? '✅ Valid' : '❌ Invalid'}
              </span>
            </div>

            <div className="block-content">
              <div className="block-field">
                <span className="field-label">Timestamp:</span>
                <code>{new Date(block.timestamp).toLocaleString()}</code>
              </div>

              <div className="block-field">
                <span className="field-label">Data Hash:</span>
                <code className="hash">{block.hash?.substring(0, 16)}...</code>
              </div>

              <div className="block-field">
                <span className="field-label">Previous Hash:</span>
                <code className="hash">{block.previousHash?.substring(0, 16)}...</code>
              </div>

              <div className="block-field">
                <span className="field-label">Nonce:</span>
                <code>{block.nonce}</code>
              </div>

              {block.data && typeof block.data === 'object' && (
                <div className="block-field">
                  <span className="field-label">Transaction Data:</span>
                  <pre>{JSON.stringify(block.data, null, 2)}</pre>
                </div>
              )}
            </div>

            {index < blockchain.chain.length - 1 && (
              <div className="block-link">
                <div className="link-arrow">↓</div>
              </div>
            )}
          </div>
        ))}
      </div>

      {!blockchain.isValid && (
        <div className="warning-box">
          <h3>⚠️ Chain Integrity Alert</h3>
          <p>The blockchain has been modified. Some blocks may be invalid.</p>
          <p>Please restore the chain or investigate the cause.</p>
        </div>
      )}
    </div>
  );
};

export default BlockchainViewer;
