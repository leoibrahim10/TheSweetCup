// frontend/src/pages/customer/AllProductsPage.jsx
import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Sparkles, X, PackageOpen } from 'lucide-react';
import { api } from '../../services/api';
import ProductCard from '../../components/common/ProductCard';

export default function AllProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = searchParams.get('category') || 'all';
  const queryParam = searchParams.get('search') || '';

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters & Sorting state
  const [search, setSearch] = useState(queryParam);
  const [selectedCategory, setSelectedCategory] = useState(categoryParam);
  const [sortBy, setSortBy] = useState('newest');
  const [stockFilter, setStockFilter] = useState('all');
  const [visibleCount, setVisibleCount] = useState(8);

  useEffect(() => {
    setSelectedCategory(categoryParam);
  }, [categoryParam]);

  useEffect(() => {
    setSearch(queryParam);
  }, [queryParam]);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [catRes, prodRes] = await Promise.all([
          api.getCategories().catch(() => ({ categories: [] })),
          api.getProducts({
            category_id: selectedCategory !== 'all' ? selectedCategory : undefined,
            search: search.trim() || undefined,
            sort: sortBy,
            stock: stockFilter !== 'all' ? stockFilter : undefined
          }).catch(() => ({ products: [] }))
        ]);

        if (catRes?.categories) setCategories(catRes.categories);
        if (prodRes?.products) setProducts(prodRes.products);
      } catch (err) {
        console.error('Failed to load products:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [selectedCategory, search, sortBy, stockFilter]);

  const handleCategoryChange = (catId) => {
    setSelectedCategory(catId);
    setVisibleCount(8);
    const newParams = new URLSearchParams(searchParams);
    if (catId === 'all') {
      newParams.delete('category');
    } else {
      newParams.set('category', catId);
    }
    setSearchParams(newParams);
  };

  const handleClearFilters = () => {
    setSearch('');
    setSelectedCategory('all');
    setSortBy('newest');
    setStockFilter('all');
    setSearchParams({});
  };

  const visibleProducts = products.slice(0, visibleCount);

  return (
    <div className="all-products-page" style={{ padding: '40px 0 80px' }}>
      <div className="container">
        {/* Header Title */}
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '2.4rem', color: 'var(--pink-600)', marginBottom: '8px' }}>
            All Stationery & Gifts
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>
            Browse verified real-time inventory direct from our Supabase catalog.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-lg)',
            padding: '20px 24px',
            border: '1px solid var(--border-color)',
            boxShadow: 'var(--shadow-sm)',
            marginBottom: '32px',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '16px',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          {/* Search Box */}
          <div style={{ position: 'relative', flex: '1 1 240px', minWidth: '220px' }}>
            <input
              type="text"
              placeholder="Search by product name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="form-input"
              style={{ paddingLeft: '38px', borderRadius: 'var(--radius-full)' }}
            />
            <Search
              size={18}
              color="#EC407A"
              style={{ position: 'absolute', left: '14px', top: '13px' }}
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '11px',
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-light)'
                }}
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* Sort Dropdown */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <label style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-muted)' }}>
              Sort:
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="form-select"
              style={{ width: 'auto', borderRadius: 'var(--radius-full)', padding: '8px 16px' }}
            >
              <option value="newest">Newest Arrivals</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="name">Name (A-Z)</option>
            </select>
          </div>

          {/* Stock Filter Dropdown */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <label style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-muted)' }}>
              Availability:
            </label>
            <select
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value)}
              className="form-select"
              style={{ width: 'auto', borderRadius: 'var(--radius-full)', padding: '8px 16px' }}
            >
              <option value="all">All Items</option>
              <option value="in_stock">In Stock Only</option>
            </select>
          </div>
        </div>

        {/* Category Filter Pills (if categories exist) */}
        {categories.length > 0 && (
          <div
            style={{
              display: 'flex',
              gap: '10px',
              overflowX: 'auto',
              paddingBottom: '16px',
              marginBottom: '30px'
            }}
          >
            <button
              onClick={() => handleCategoryChange('all')}
              className={`btn btn-sm ${selectedCategory === 'all' ? 'btn-primary' : 'btn-outline'}`}
            >
              All Products
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => handleCategoryChange(cat.id)}
                className={`btn btn-sm ${selectedCategory === cat.id ? 'btn-primary' : 'btn-outline'}`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}

        {/* Products Grid or Attractive Empty State */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <span style={{ fontSize: '1.1rem', color: 'var(--pink-600)', fontWeight: 700 }}>
              🌸 Loading products from Supabase...
            </span>
          </div>
        ) : products.length === 0 ? (
          <div
            className="sweet-card"
            style={{
              padding: '60px 24px',
              textAlign: 'center',
              maxWidth: '560px',
              margin: '40px auto',
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-xl)'
            }}
          >
            <PackageOpen size={48} color="#EC407A" style={{ margin: '0 auto 16px', opacity: 0.8 }} />
            <h3 style={{ fontSize: '1.35rem', color: 'var(--text-main)', marginBottom: '8px' }}>
              No Products Available Yet
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.94rem', marginBottom: '20px', lineHeight: 1.6 }}>
              Our store only displays real inventory verified in Supabase. Check back soon as our team adds fresh Korean stationery items!
            </p>
            {(search || selectedCategory !== 'all' || stockFilter !== 'all') && (
              <button onClick={handleClearFilters} className="btn btn-secondary btn-sm">
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                gap: '24px'
              }}
            >
              {visibleProducts.map((prod) => (
                <ProductCard key={prod.id} product={prod} />
              ))}
            </div>

            {visibleCount < products.length && (
              <div style={{ textAlign: 'center', marginTop: '48px' }}>
                <button
                  onClick={() => setVisibleCount((prev) => prev + 8)}
                  className="btn btn-outline"
                  style={{ padding: '12px 36px' }}
                >
                  Load More Products ({products.length - visibleCount} remaining)
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
