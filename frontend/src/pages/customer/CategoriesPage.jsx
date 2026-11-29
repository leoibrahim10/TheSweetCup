// frontend/src/pages/customer/CategoriesPage.jsx
import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import CategoryCard from '../../components/common/CategoryCard';
import { Sparkles } from 'lucide-react';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await api.getCategories();
        if (res?.categories) {
          const sortedCats = [...res.categories].sort(
            (a, b) => (Number(a.display_order) || 0) - (Number(b.display_order) || 0)
          );
          setCategories(sortedCats);
        }
      } catch (err) {
        console.error('Failed to load categories:', err);
      } finally {
        setLoading(false);
      }
    }
    loadCategories();
  }, []);

  return (
    <div className="categories-page" style={{ padding: '50px 0 80px' }}>
      <div className="container">
        {/* Page Header */}
        <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto 50px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: 'var(--pink-100)',
              color: 'var(--pink-600)',
              padding: '6px 16px',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.85rem',
              fontWeight: 800,
              marginBottom: '12px'
            }}
          >
            <Sparkles size={16} />
            <span>Curated Collections</span>
          </div>
          <h1 style={{ fontSize: '2.5rem', color: 'var(--pink-600)', marginBottom: '12px' }}>
            Product Categories
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', lineHeight: 1.6 }}>
            Browse through our charming variety of Korean plush cases, pastel pens, study planners,
            aesthetic sticky notes, and washi tape rolls.
          </p>
        </div>

        {/* Categories Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px' }}>
            <span style={{ color: 'var(--pink-500)', fontWeight: 700 }}>Loading cute categories... 🌸</span>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '30px'
            }}
          >
            {categories.map((cat) => (
              <CategoryCard key={cat.id} category={cat} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
