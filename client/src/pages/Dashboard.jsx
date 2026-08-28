import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import api from '../api';
import { useAuth } from '../context/AuthContext.jsx';

const COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#06b6d4', '#a855f7'];

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    api.get('/insights/me').then((res) => setData(res.data)).finally(() => setLoading(false));
  }, [user, navigate]);

  if (loading) return <p>Loading your insights...</p>;
  if (!data) return <p>Could not load insights.</p>;

  const { spendingOverTime, spendingByCategory, topProducts, summary } = data;

  const hasData = summary.totalOrders > 0;

  return (
    <div className="dashboard">
      <h2>Your Purchase Insights</h2>

      <div className="summary-cards">
        <div className="stat-card">
          <div className="stat-label">Total Spent</div>
          <div className="stat-value">${summary.totalSpent.toFixed(2)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Orders</div>
          <div className="stat-value">{summary.totalOrders}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Avg. Order Value</div>
          <div className="stat-value">
            ${summary.totalOrders ? (summary.totalSpent / summary.totalOrders).toFixed(2) : '0.00'}
          </div>
        </div>
      </div>

      {!hasData ? (
        <p>No orders yet — place an order to see your spending come to life here!</p>
      ) : (
        <>
          <div className="chart-card">
            <h3>Spending Over Time</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={spendingOverTime}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(v) => `$${v.toFixed(2)}`} />
                <Legend />
                <Line type="monotone" dataKey="total" name="Amount Spent" stroke="#6366f1" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-row">
            <div className="chart-card half">
              <h3>Spending by Category</h3>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={spendingByCategory}
                    dataKey="total"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    label={(entry) => entry.category}
                  >
                    {spendingByCategory.map((entry, index) => (
                      <Cell key={entry.category} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => `$${v.toFixed(2)}`} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="chart-card half">
              <h3>Top Products (by quantity)</h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={topProducts} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={120} />
                  <Tooltip />
                  <Bar dataKey="quantity" fill="#22c55e" name="Units bought" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
