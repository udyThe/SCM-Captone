import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { blockchainAPI, productAPI, shipmentAPI } from '../services/api';
import { toast } from 'react-toastify';
import '../styles/dashboard.css';

export const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalShipments: 0,
    totalBlocks: 0,
    blockchainValid: true,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [productsRes, shipmentsRes, blockchainRes] = await Promise.all([
          productAPI.getAllProducts({ limit: 1 }),
          shipmentAPI.getAllShipments({ limit: 1 }),
          blockchainAPI.getStatus(),
        ]);

        setStats({
          totalProducts: productsRes.data.total || 0,
          totalShipments: shipmentsRes.data.total || 0,
          totalBlocks: blockchainRes.data.status.totalBlocks || 0,
          blockchainValid: blockchainRes.data.status.isValid,
        });
      } catch (error) {
        toast.error('Failed to load statistics');
      }
    };

    fetchStats();
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="dashboard">
      <nav className="navbar">
        <div className="nav-brand">🔗 SCM Blockchain System</div>
        <div className="nav-menu">
          <span className="user-info">Welcome, {user?.firstName}!</span>
          <button onClick={handleLogout} className="btn-logout">
            Logout
          </button>
        </div>
      </nav>

      <div className="dashboard-container">
        <h1>Dashboard</h1>

        <div className="stats-grid">
          <div className="stat-card">
            <h3>📦 Products</h3>
            <p className="stat-value">{stats.totalProducts}</p>
            <a href="/products">View Products</a>
          </div>

          <div className="stat-card">
            <h3>🚚 Shipments</h3>
            <p className="stat-value">{stats.totalShipments}</p>
            <a href="/shipments">View Shipments</a>
          </div>

          <div className="stat-card">
            <h3>⛓️ Blockchain Blocks</h3>
            <p className="stat-value">{stats.totalBlocks}</p>
            <a href="/blockchain">View Blockchain</a>
          </div>

          <div className={`stat-card ${stats.blockchainValid ? 'valid' : 'invalid'}`}>
            <h3>✓ Blockchain Status</h3>
            <p className="stat-value">{stats.blockchainValid ? '✅ Valid' : '❌ Invalid'}</p>
            <a href="/blockchain">Details</a>
          </div>
        </div>

        <div className="quick-actions">
          <h2>Quick Actions</h2>
          <div className="action-buttons">
            <button onClick={() => navigate('/products/create')} className="btn-primary">
              ➕ New Product
            </button>
            <button onClick={() => navigate('/shipments/create')} className="btn-primary">
              ➕ New Shipment
            </button>
            <button onClick={() => navigate('/blockchain')} className="btn-secondary">
              🔍 View Blockchain
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
