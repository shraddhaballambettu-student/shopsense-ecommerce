import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { items } = useCart();
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const cartCount = items.reduce((sum, i) => sum + i.quantity, 0);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/?search=${encodeURIComponent(search)}`);
  };

  return (
    <header className="navbar">
      <Link to="/" className="brand">ShopSense</Link>
      <form className="search-bar" onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type="submit">Search</button>
      </form>
      <nav className="nav-links">
        <Link to="/cart">Cart ({cartCount})</Link>
        {user ? (
          <>
            <Link to="/dashboard">Insights</Link>
            <Link to="/orders">Orders</Link>
            {user.isAdmin && <Link to="/admin">Admin</Link>}
            <span className="user-name">Hi, {user.name.split(' ')[0]}</span>
            <button className="link-btn" onClick={logout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </nav>
    </header>
  );
}
