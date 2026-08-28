import React, { useEffect, useState } from 'react';
import api from '../api';

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders').then((res) => setOrders(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading orders...</p>;
  if (orders.length === 0) return <p>You have no past orders.</p>;

  return (
    <div>
      <h2>Order History</h2>
      {orders.map((order) => (
        <div className="order-card" key={order._id}>
          <div className="order-header">
            <span>{new Date(order.createdAt).toLocaleDateString()}</span>
            <span className={`status status-${order.status.toLowerCase()}`}>{order.status}</span>
          </div>
          <ul>
            {order.items.map((item, idx) => (
              <li key={idx}>{item.name} × {item.quantity} — ${(item.price * item.quantity).toFixed(2)}</li>
            ))}
          </ul>
          <div className="order-total">Total: ${order.total.toFixed(2)}</div>
        </div>
      ))}
    </div>
  );
}
