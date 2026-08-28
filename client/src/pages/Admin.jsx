import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import api from '../api';
import { useAuth } from '../context/AuthContext.jsx';

export default function Admin() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [insights, setInsights] = useState(null);
  const [form, setForm] = useState({ name: '', price: '', category: '', image: '', stock: 20 });

  useEffect(() => {
    if (!user) return navigate('/login');
    if (!user.isAdmin) return navigate('/');
    loadAll();
  }, [user, navigate]);

  const loadAll = () => {
    api.get('/products').then((res) => setProducts(res.data));
    api.get('/orders/all').then((res) => setOrders(res.data));
    api.get('/insights/admin').then((res) => setInsights(res.data));
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    await api.post('/products', {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock)
    });
    setForm({ name: '', price: '', category: '', image: '', stock: 20 });
    loadAll();
  };

  const handleDelete = async (id) => {
    await api.delete(`/products/${id}`);
    loadAll();
  };

  const handleStatusChange = async (id, status) => {
    await api.put(`/orders/${id}/status`, { status });
    loadAll();
  };

  return (
    <div className="admin-page">
      <h2>Admin Dashboard</h2>

      {insights && (
        <div className="chart-row">
          <div className="chart-card half">
            <h3>Store Revenue Over Time</h3>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={insights.revenueOverTime}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(v) => `$${v.toFixed(2)}`} />
                <Legend />
                <Line type="monotone" dataKey="total" name="Revenue" stroke="#6366f1" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-card half">
            <h3>Revenue by Category</h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={insights.revenueByCategory}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" />
                <YAxis />
                <Tooltip formatter={(v) => `$${v.toFixed(2)}`} />
                <Bar dataKey="total" fill="#22c55e" name="Revenue" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <h3>Add Product</h3>
      <form className="admin-form" onSubmit={handleAddProduct}>
        <input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <input placeholder="Price" type="number" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
        <input placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required />
        <input placeholder="Image URL" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
        <input placeholder="Stock" type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
        <button type="submit">Add Product</button>
      </form>

      <h3>Products</h3>
      <table className="admin-table">
        <thead>
          <tr><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th></th></tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p._id}>
              <td>{p.name}</td>
              <td>{p.category}</td>
              <td>${p.price.toFixed(2)}</td>
              <td>{p.stock}</td>
              <td><button onClick={() => handleDelete(p._id)}>Delete</button></td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>Orders</h3>
      <table className="admin-table">
        <thead>
          <tr><th>Customer</th><th>Total</th><th>Status</th></tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o._id}>
              <td>{o.user?.name || 'Unknown'}</td>
              <td>${o.total.toFixed(2)}</td>
              <td>
                <select value={o.status} onChange={(e) => handleStatusChange(o._id, e.target.value)}>
                  <option>Pending</option>
                  <option>Confirmed</option>
                  <option>Shipped</option>
                  <option>Delivered</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
