import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { shipmentAPI } from '../services/api';
import { toast } from 'react-toastify';
import '../styles/list.css';

export const Shipments = () => {
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [total, setTotal] = useState(0);
  const navigate = useNavigate();
  const limit = 10;

  const fetchShipments = async () => {
    try {
      setLoading(true);
      const response = await shipmentAPI.getAllShipments({
        page,
        limit,
        status: statusFilter,
      });
      setShipments(response.data.shipments);
      setTotal(response.data.total);
    } catch (error) {
      toast.error('Failed to load shipments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShipments();
  }, [page, statusFilter, limit]);

  const getStatusColor = (status) => {
    const colors = {
      'Pending': '#ff9800',
      'In Transit': '#2196f3',
      'Delivered': '#4caf50',
      'Cancelled': '#f44336',
    };
    return colors[status] || '#999';
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="list-container">
      <div className="list-header">
        <h1>🚚 Shipments</h1>
        <button onClick={() => navigate('/shipments/create')} className="btn-primary">
          ➕ New Shipment
        </button>
      </div>

      <div className="filter-box">
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Status</option>
          <option value="Pending">Pending</option>
          <option value="In Transit">In Transit</option>
          <option value="Delivered">Delivered</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : shipments.length === 0 ? (
        <p>No shipments found</p>
      ) : (
        <>
          <table className="data-table">
            <thead>
              <tr>
                <th>Shipment ID</th>
                <th>Product</th>
                <th>Quantity</th>
                <th>Status</th>
                <th>From</th>
                <th>To</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {shipments.map((shipment) => (
                <tr key={shipment._id}>
                  <td>{shipment.shipmentId}</td>
                  <td>{shipment.product?.name || 'N/A'}</td>
                  <td>{shipment.quantity}</td>
                  <td>
                    <span
                      className="status-badge"
                      style={{ backgroundColor: getStatusColor(shipment.status) }}
                    >
                      {shipment.status}
                    </span>
                  </td>
                  <td>{shipment.source?.city || 'N/A'}</td>
                  <td>{shipment.destination?.city || 'N/A'}</td>
                  <td>
                    <button
                      onClick={() => navigate(`/shipments/${shipment._id}`)}
                      className="btn-small"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="pagination">
            <button
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
            >
              ← Previous
            </button>
            <span>Page {page} of {totalPages || 1}</span>
            <button
              disabled={page === totalPages}
              onClick={() => setPage(page + 1)}
            >
              Next →
            </button>
          </div>
        </>
      )}
    </div>
  );
};
