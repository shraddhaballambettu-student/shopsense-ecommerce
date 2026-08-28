import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();

  return (
    <div className="product-card">
      <Link to={`/product/${product._id}`}>
        <img src={product.image} alt={product.name} />
      </Link>
      <div className="product-info">
        <Link to={`/product/${product._id}`} className="product-name">
          {product.name}
        </Link>
        <div className="product-category">{product.category}</div>
        <div className="product-price-row">
          <span className="price">${product.price.toFixed(2)}</span>
          <span className="rating">★ {product.rating}</span>
        </div>
        <button onClick={() => addToCart(product, 1)}>Add to Cart</button>
      </div>
    </div>
  );
}
