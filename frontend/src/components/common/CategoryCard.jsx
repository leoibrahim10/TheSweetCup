// frontend/src/components/common/CategoryCard.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';

export default function CategoryCard({ category }) {
  const fallbackImg =
    '/product-placeholder.svg';

  return (
    <Link
      to={`/products?category=${category.id}`}
      className="sweet-card category-card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
        position: 'relative',
        textDecoration: 'none',
        height: '100%',
        backgroundColor: '#FFFFFF'
      }}
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          paddingTop: '65%',
          overflow: 'hidden',
          backgroundColor: 'var(--pink-100)'
        }}
      >
        <img
          src={category.image_url || fallbackImg}
          alt={category.name}
          loading="lazy"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.4s ease'
          }}
          onMouseEnter={(e) => (e.target.style.transform = 'scale(1.08)')}
          onMouseLeave={(e) => (e.target.style.transform = 'scale(1)')}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to top, rgba(0,0,0,0.4) 0%, transparent 60%)'
          }}
        />
      </div>

      <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
        <h3
          style={{
            fontSize: '1.2rem',
            color: 'var(--pink-600)',
            marginBottom: '6px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <span>{category.name}</span>
          <ArrowRight size={18} color="#EC407A" />
        </h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.5, margin: 0 }}>
          {category.description || 'Explore sweet stationery, cute gifts and study essentials.'}
        </p>
      </div>
    </Link>
  );
}
