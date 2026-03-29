import React, { useState, useEffect } from 'react';
import { blockchainAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { toast } from 'react-toastify';
import TamperDetectionDemo from '../components/TamperDetectionDemo';
import BlockchainViewer from '../components/BlockchainViewer';
import '../styles/blockchain.css';

export const BlockchainView = () => {
  const [blockchain, setBlockchain] = useState(null);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('viewer');
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';

  useEffect(() => {
    fetchBlockchain();
  }, []);

  const fetchBlockchain = async () => {
    try {
      setLoading(true);
      const [blockRes, statusRes] = await Promise.all([
        blockchainAPI.getBlockchain(),
        blockchainAPI.getStatus(),
      ]);
      setBlockchain(blockRes.data);
      setStatus(statusRes.data.status);
    } catch (error) {
      toast.error('Failed to load blockchain');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="blockchain-container"><p>Loading blockchain...</p></div>;

  return (
    <div className="blockchain-container">
      <h1>⛓️ Blockchain Ledger</h1>

      <div className="blockchain-stats">
        <div className="stat">
          <span>Total Blocks:</span>
          <strong>{status?.totalBlocks || 0}</strong>
        </div>
        <div className="stat">
          <span>Total Transactions:</span>
          <strong>{status?.totalTransactions || 0}</strong>
        </div>
        <div className={`stat ${status?.isValid ? 'valid' : 'invalid'}`}>
          <span>Status:</span>
          <strong>{status?.isValid ? '✅ Valid' : '❌ Invalid'}</strong>
        </div>
      </div>

      <div className="blockchain-tabs">
        <button
          className={`tab ${activeTab === 'viewer' ? 'active' : ''}`}
          onClick={() => setActiveTab('viewer')}
        >
          Blockchain Viewer
        </button>
        {isAdmin && (
          <button
            className={`tab ${activeTab === 'tamper' ? 'active' : ''}`}
            onClick={() => setActiveTab('tamper')}
          >
            🔓 Tamper Detection Demo
          </button>
        )}
      </div>

      <div className="blockchain-content">
        {activeTab === 'viewer' && blockchain && (
          <BlockchainViewer blockchain={blockchain} onRefresh={fetchBlockchain} />
        )}
        {activeTab === 'tamper' && isAdmin && (
          <TamperDetectionDemo onTamper={fetchBlockchain} />
        )}
      </div>
    </div>
  );
};
