import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api';
import ProductCard from '../components/ProductCard.jsx';

const CATEGORIES = ['All', 'Electronics', 'Fashion', 'Home', 'Fitness', 'Books'];

export default function Home() {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('');
  const [loading, setLoading] = useState(true);
  const [params] = useSearchParams();
  const search = params.get('search') || '';

  useEffect(() => {
    setLoading(true);
    api
      .get('/products', { params: { search, category, sort } })
      .then((res) => setProducts(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [search, category, sort]);

  return (
    <div>
      <div className="hero">
        <h1>Shop smarter. See where your money goes.</h1>
        <p>Every purchase you make here feeds your personal spending dashboard.</p>
      </div>

      <div className="filters">
        <div className="category-pills">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              className={c === category ? 'pill active' : 'pill'}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="">Sort by</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="newest">Newest</option>
        </select>
      </div>

      {loading ? (
        <p>Loading products...</p>
      ) : products.length === 0 ? (
        <p>No products found.</p>
      ) : (
        <div className="product-grid">
          {products.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
