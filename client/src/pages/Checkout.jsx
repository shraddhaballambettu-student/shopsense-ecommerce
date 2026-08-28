import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useCart } from '../context/CartContext.jsx';

export default function Checkout() {
  const { items, total, clearCart } = useCart();
  const [address, setAddress] = useState('');
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setPlacing(true);
    setError('');
    try {
      await api.post('/orders', { items, address });
      clearCart();
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not place order');
    } finally {
      setPlacing(false);
    }
  };

  if (items.length === 0) {
    return <p>Your cart is empty.</p>;
  }

  return (
    <div className="checkout-page">
      <h2>Checkout</h2>
      <div className="order-summary">
        {items.map((i) => (
          <div className="summary-row" key={i.product}>
            <span>{i.name} × {i.quantity}</span>
            <span>${(i.price * i.quantity).toFixed(2)}</span>
          </div>
        ))}
        <div className="summary-row total-row">
          <strong>Total</strong>
          <strong>${total.toFixed(2)}</strong>
        </div>
      </div>
      {error && <div className="error">{error}</div>}
      <form onSubmit={handlePlaceOrder}>
        <label>Delivery Address</label>
        <textarea
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="123 Main St, City, State, ZIP"
          required
        />
        <button type="submit" disabled={placing}>
          {placing ? 'Placing order...' : 'Place Order'}
        </button>
      </form>
    </div>
  );
}
