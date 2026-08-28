const express = require('express');
const mongoose = require('mongoose');
const Order = require('../models/Order');
const { auth, adminOnly } = require('../middleware/auth');

const router = express.Router();

// GET /api/insights/me - logged-in user's purchase insights
router.get('/me', auth, async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);

    // Spending over time (grouped by month)
    const spendingOverTime = await Order.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          totalSpent: { $sum: '$total' },
          orders: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Spending by category
    const spendingByCategory = await Order.aggregate([
      { $match: { user: userId } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.category',
          totalSpent: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
          quantity: { $sum: '$items.quantity' }
        }
      },
      { $sort: { totalSpent: -1 } }
    ]);

    // Top products
    const topProducts = await Order.aggregate([
      { $match: { user: userId } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.name',
          quantity: { $sum: '$items.quantity' },
          totalSpent: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }
        }
      },
      { $sort: { quantity: -1 } },
      { $limit: 5 }
    ]);

    const totals = await Order.aggregate([
      { $match: { user: userId } },
      { $group: { _id: null, totalSpent: { $sum: '$total' }, totalOrders: { $sum: 1 } } }
    ]);

    res.json({
      spendingOverTime: spendingOverTime.map(d => ({ month: d._id, total: d.totalSpent, orders: d.orders })),
      spendingByCategory: spendingByCategory.map(d => ({ category: d._id, total: d.totalSpent, quantity: d.quantity })),
      topProducts: topProducts.map(d => ({ name: d._id, quantity: d.quantity, total: d.totalSpent })),
      summary: totals[0] || { totalSpent: 0, totalOrders: 0 }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/insights/admin - store-wide insights (admin only)
router.get('/admin', auth, adminOnly, async (req, res) => {
  try {
    const revenueOverTime = await Order.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          totalRevenue: { $sum: '$total' },
          orders: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const revenueByCategory = await Order.aggregate([
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.category',
          totalRevenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }
        }
      },
      { $sort: { totalRevenue: -1 } }
    ]);

    res.json({
      revenueOverTime: revenueOverTime.map(d => ({ month: d._id, total: d.totalRevenue, orders: d.orders })),
      revenueByCategory: revenueByCategory.map(d => ({ category: d._id, total: d.totalRevenue }))
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
