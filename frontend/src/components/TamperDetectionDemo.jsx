import React, { useState } from 'react';
import { blockchainAPI } from '../services/api';
import { toast } from 'react-toastify';
import '../styles/tamper-demo.css';

const TamperDetectionDemo = ({ onTamper }) => {
  const [demoState, setDemoState] = useState('initial'); // initial, corrupted
  const [tamperData, setTamperData] = useState(null);
  const [isRestored, setIsRestored] = useState(false); // Track if block is currently restored
  const [loading, setLoading] = useState(false);

  const handleTamperDemo = async () => {
    setLoading(true);
    try {
      const response = await blockchainAPI.tamperDemo();
      setTamperData(response.data);
      setDemoState('corrupted');
      setIsRestored(false); // Block is now corrupted
      toast.warning('🔴 Block marked as corrupted!');
    } catch (error) {
      toast.error('Failed to initiate tamper demo');
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async () => {
    setLoading(true);
    try {
      const response = await blockchainAPI.restoreBlockchain();
      setTamperData({
        ...tamperData,
        validationResult: response.data.validationResult,
      });
      setIsRestored(true); // Block is now restored, but stay in corrupted state for UI
      toast.success('✅ Blockchain restored to valid state!');
      onTamper();
    } catch (error) {
      toast.error('Failed to restore blockchain');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setDemoState('initial');
    setTamperData(null);
    setIsRestored(false);
  };

  return (
    <div className="tamper-demo">
      <div className="demo-intro">
        <h2>🔓 Demonstrate Blockchain Tamper Detection</h2>
        <p>
          This demo shows how blockchain ensures data immutability. A simple corruption flag marks blocks as tampered.
          You can restore the flag to make the blockchain valid again, then corrupt it again if you like.
        </p>
      </div>

      <div className="demo-steps">
        <div className={`step ${demoState === 'initial' ? 'active' : ''}`}>
          <div className="step-number">1</div>
          <div className="step-content">
            <h3>Initial State</h3>
            <p>Blockchain is in valid state with all blocks properly linked</p>
            <button
              onClick={handleTamperDemo}
              disabled={demoState !== 'initial' || loading}
              className="btn-tamper"
            >
              {loading ? 'Tampering...' : 'Corrupt Block'}
            </button>
          </div>
        </div>

        {demoState !== 'initial' && tamperData && (
          <>
            <div className="step-arrow">↓</div>

            <div className={`step ${demoState === 'corrupted' ? 'active' : ''}`}>
              <div className="step-number">2</div>
              <div className="step-content">
                <h3>{isRestored ? '✅ After Restoration' : '❌ After Tampering'}</h3>
                
                {!isRestored ? (
                  <>
                    <div className="tamper-details">
                      <div className="detail-item">
                        <span className="label">Block Corrupted:</span>
                        <span className="value danger">Block #{tamperData.blockIndex}</span>
                      </div>
                      <div className="detail-item">
                        <span className="label">Corruption Status:</span>
                        <span className="value danger">🔴 CORRUPTED</span>
                      </div>
                      <div className="detail-item">
                        <span className="label">Chain Status:</span>
                        <span className="value danger">❌ INVALID</span>
                      </div>
                      <div className="detail-item">
                        <span className="label">Invalid Blocks:</span>
                        <span className="value danger">
                          {tamperData.validationResult?.invalidBlocks?.length || 0} block(s)
                        </span>
                      </div>
                    </div>

                    <div className="validation-report">
                      <h4>Validation Report:</h4>
                      <div className="report-content">
                        {tamperData.validationResult?.invalidBlocks?.map((block, idx) => (
                          <div key={idx} className="invalid-block">
                            <strong>Block #{block.blockIndex}:</strong>
                            <ul>
                              {block.issues?.map((issue, i) => (
                                <li key={i}>{issue}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="tamper-details">
                    <div className="detail-item">
                      <span className="label">Chain Status:</span>
                      <span className="value success">✅ VALID</span>
                    </div>
                    <div className="detail-item">
                      <span className="label">Total Blocks:</span>
                      <span className="value">{tamperData.validationResult?.totalBlocks}</span>
                    </div>
                    <div className="detail-item">
                      <span className="label">Valid Blocks:</span>
                      <span className="value success">
                        {tamperData.validationResult?.totalBlocks - (tamperData.validationResult?.invalidBlocks?.length || 0)}
                      </span>
                    </div>
                    <div className="lesson-box">
                      <h4>💡 How It Works</h4>
                      <ul>
                        <li>Each block initially has isCorrupted = 0 (false)</li>
                        <li>Corrupt sets the flag to 1 (true)</li>
                        <li>Restore sets it back to 0 (false)</li>
                        <li>No complex hashing needed - simple boolean flag</li>
                      </ul>
                    </div>
                  </div>
                )}

                <div className="action-buttons" style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
                  {!isRestored && (
                    <button
                      onClick={handleRestore}
                      disabled={loading}
                      className="btn-restore"
                      style={{
                        padding: '12px 24px',
                        fontSize: '16px',
                        backgroundColor: '#4CAF50',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        flex: 1
                      }}
                    >
                      {loading ? '⏳ Restoring...' : '✅ Restore Blockchain'}
                    </button>
                  )}
                  
                  {isRestored && (
                    <>
                      <button
                        onClick={handleTamperDemo}
                        disabled={loading}
                        className="btn-tamper"
                        style={{
                          padding: '12px 24px',
                          fontSize: '16px',
                          backgroundColor: '#FF6B6B',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          flex: 1
                        }}
                      >
                        {loading ? 'Corrupting...' : 'Corrupt Again'}
                      </button>
                      <button onClick={handleReset} style={{
                        padding: '12px 24px',
                        fontSize: '16px',
                        backgroundColor: '#666',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        flex: 1
                      }}>
                        Run Demo Again
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default TamperDetectionDemo;
