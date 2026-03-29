import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { shipmentAPI, productAPI } from '../services/api';
import { toast } from 'react-toastify';
import '../styles/form.css';

export const CreateShipment = () => {
  const [formData, setFormData] = useState({
    productId: '',
    quantity: '',
    source: { city: '', address: '' },
    destination: { city: '', address: '' },
    carrier: '',
    trackingNumber: '',
    estimatedDelivery: '',
  });
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await productAPI.getAllProducts({ limit: 100 });
      setProducts(response.data.products);
    } catch (error) {
      toast.error('Failed to load products');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('source.') || name.startsWith('destination.')) {
      const [prefix, field] = name.split('.');
      setFormData({
        ...formData,
        [prefix]: {
          ...formData[prefix],
          [field]: value,
        },
      });
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate required fields
    if (!formData.productId) {
      toast.error('Please select a product');
      return;
    }
    if (!formData.source.city) {
      toast.error('Please enter source city');
      return;
    }
    if (!formData.destination.city) {
      toast.error('Please enter destination city');
      return;
    }

    setLoading(true);

    try {
      const response = await shipmentAPI.createShipment(formData);
      console.log('✅ Shipment created:', response.data);
      toast.success('✅ Shipment created and recorded on blockchain!');
      // Give a moment for toast to display then navigate
      setTimeout(() => {
        navigate('/shipments');
      }, 1500);
    } catch (error) {
      console.error('Error creating shipment:', error);
      const errorMsg = error.response?.data?.message || error.message || 'Failed to create shipment';
      toast.error('❌ ' + errorMsg);
      setLoading(false);
    }
  };

  return (
    <div className="form-container">
      <h1>🚚 Create New Shipment</h1>
      <form onSubmit={handleSubmit} className="data-form">
        <div className="form-group">
          <label htmlFor="product">Product *</label>
          <select
            id="product"
            name="productId"
            value={formData.productId}
            onChange={handleChange}
            required
          >
            <option value="">Select a product</option>
            {products.map((product) => (
              <option key={product._id} value={product._id}>
                {product.name} (SKU: {product.sku})
              </option>
            ))}
          </select>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="quantity">Quantity *</label>
            <input
              type="number"
              id="quantity"
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="carrier">Carrier</label>
            <input
              type="text"
              id="carrier"
              name="carrier"
              value={formData.carrier}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="trackingNumber">Tracking Number</label>
            <input
              type="text"
              id="trackingNumber"
              name="trackingNumber"
              value={formData.trackingNumber}
              onChange={handleChange}
            />
          </div>
          <div className="form-group">
            <label htmlFor="estimatedDelivery">Estimated Delivery</label>
            <input
              type="date"
              id="estimatedDelivery"
              name="estimatedDelivery"
              value={formData.estimatedDelivery}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="form-section">
          <h3>Source Location</h3>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="sourceCity">City</label>
              <input
                type="text"
                id="sourceCity"
                name="source.city"
                value={formData.source.city}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label htmlFor="sourceAddress">Address</label>
              <input
                type="text"
                id="sourceAddress"
                name="source.address"
                value={formData.source.address}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h3>Destination Location</h3>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="destCity">City</label>
              <input
                type="text"
                id="destCity"
                name="destination.city"
                value={formData.destination.city}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label htmlFor="destAddress">Address</label>
              <input
                type="text"
                id="destAddress"
                name="destination.address"
                value={formData.destination.address}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Creating...' : 'Create Shipment'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/shipments')}
            className="btn-secondary"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};
