require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Product = require('./models/Product');
const Order = require('./models/Order');

const products = [
  { name: 'Wireless Headphones', category: 'Electronics', price: 59.99, stock: 40, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop' },
  { name: 'Smart Watch', category: 'Electronics', price: 129.99, stock: 25, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=300&fit=crop' },
  { name: 'Running Shoes', category: 'Fashion', price: 74.99, stock: 30, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=300&fit=crop' },
  { name: 'Denim Jacket', category: 'Fashion', price: 49.99, stock: 20, image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&h=300&fit=crop' },
  { name: 'Coffee Maker', category: 'Home', price: 39.99, stock: 15, image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&h=300&fit=crop' },
  { name: 'Desk Lamp', category: 'Home', price: 24.99, stock: 35, image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400&h=300&fit=crop' },
  { name: 'Yoga Mat', category: 'Fitness', price: 19.99, stock: 50, image: 'https://images.unsplash.com/photo-1592432678016-e910b452f9a2?w=400&h=300&fit=crop' },
  { name: 'Dumbbell Set', category: 'Fitness', price: 89.99, stock: 12, image: 'https://images.unsplash.com/photo-1638536532686-d610adfc8e5c?w=400&h=300&fit=crop' },
  { name: 'Novel: The Long Road', category: 'Books', price: 14.99, stock: 60, image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=300&fit=crop' },
  { name: 'Bluetooth Speaker', category: 'Electronics', price: 34.99, stock: 28, image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&h=300&fit=crop' }
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected. Seeding...');

  await Product.deleteMany({});
  const createdProducts = await Product.insertMany(products);
  console.log(`Inserted ${createdProducts.length} products`);

  await User.deleteMany({ email: { $in: ['demo@example.com', 'admin@example.com'] } });

  const demoPassword = await bcrypt.hash('password123', 10);
  const demoUser = await User.create({
    name: 'Demo User',
    email: 'demo@example.com',
    password: demoPassword,
    isAdmin: false
  });
  const adminUser = await User.create({
    name: 'Admin',
    email: 'admin@example.com',
    password: demoPassword,
    isAdmin: true
  });
  console.log('Created demo@example.com / admin@example.com (password: password123)');

  // Create fake historical orders so the insights charts have data on day one
  await Order.deleteMany({ user: demoUser._id });
  const now = new Date();
  const sampleOrders = [];
  for (let i = 5; i >= 0; i--) {
    const monthDate = new Date(now.getFullYear(), now.getMonth() - i, Math.floor(Math.random() * 25) + 1);
    const numItems = Math.floor(Math.random() * 3) + 1;
    const items = [];
    let total = 0;
    for (let j = 0; j < numItems; j++) {
      const p = createdProducts[Math.floor(Math.random() * createdProducts.length)];
      const quantity = Math.floor(Math.random() * 2) + 1;
      items.push({ product: p._id, name: p.name, category: p.category, price: p.price, quantity });
      total += p.price * quantity;
    }
    sampleOrders.push({
      user: demoUser._id,
      items,
      total: Math.round(total * 100) / 100,
      address: '123 Demo Street',
      status: 'Delivered',
      createdAt: monthDate
    });
  }
  await Order.insertMany(sampleOrders);
  console.log(`Inserted ${sampleOrders.length} historical orders for demo user`);

  console.log('Seeding complete!');
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
