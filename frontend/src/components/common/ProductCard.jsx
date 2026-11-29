// frontend/src/components/common/ProductCard.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Eye, Heart } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { getProductPricing } from '../../utils/pricing';
import { getStockStatus } from '../../utils/stockStatus';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const stockStatus = getStockStatus(product.quantity);
  const { regularPrice, activePrice, hasDiscount } = getProductPricing(product);
  const displayImage =
    product.images && product.images.length > 0
      ? product.images[0]
      : '/product-placeholder.svg';

  return (
    <div
      className="sweet-card product-card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        height: '100%'
      }}
    >
      {/* Badges on Top */}
      <div
        style={{
          position: 'absolute',
          top: '12px',
          left: '12px',
          zIndex: 2,
          display: 'flex',
          flexDirection: 'column',
          gap: '6px'
        }}
      >
        <span className={stockStatus.className} style={stockStatus.style}>
          {stockStatus.label}
        </span>

        {product.is_best_seller && (
          <span className="badge badge-pink" style={{ background: '#FF4081', color: '#fff' }}>
            Best Seller
          </span>
        )}
      </div>

      {/* Image Container with Link */}
      <Link
        to={`/product/${product.id}`}
        style={{
          position: 'relative',
          width: '100%',
          paddingTop: '85%',
          backgroundColor: 'var(--pink-50)',
          overflow: 'hidden',
          display: 'block'
        }}
      >
        <img
          src={displayImage}
          alt={product.name}
          loading="lazy"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
          }}
          onMouseEnter={(e) => (e.target.style.transform = 'scale(1.08)')}
          onMouseLeave={(e) => (e.target.style.transform = 'scale(1)')}
        />
      </Link>

      {/* Product Content */}
      <div
        style={{
          padding: '18px',
          display: 'flex',
          flexDirection: 'column',
          flexGrow: 1,
          justifyContent: 'space-between'
        }}
      >
        <div>
          {/* Category Tag & Item ID */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '6px'
            }}
          >
            <span
              style={{
                fontSize: '0.75rem',
                fontWeight: 700,
                color: 'var(--pink-500)',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}
            >
              {product.category_name || 'Stationery'}
            </span>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-light)', fontWeight: 600 }}>
              {product.item_id}
            </span>
          </div>

          {/* Product Title */}
          <Link to={`/product/${product.id}`}>
            <h3
              style={{
                fontSize: '1.05rem',
                fontWeight: 700,
                color: 'var(--text-main)',
                marginBottom: '8px',
                lineHeight: 1.35,
                height: '2.7em',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical'
              }}
              title={product.name}
            >
              {product.name}
            </h3>
          </Link>

          {/* Price */}
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '14px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--pink-600)' }}>
              ₹{activePrice.toFixed(2)}
            </span>
            {hasDiscount && (
              <span
                style={{
                  fontSize: '0.92rem',
                  fontWeight: 600,
                  color: 'var(--text-light)',
                  textDecoration: 'line-through'
                }}
              >
                ₹{regularPrice.toFixed(2)}
              </span>
            )}
          </div>
        </div>

        {/* Action Buttons: View Product & Add to Cart */}
        <div style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
          <Link
            to={`/product/${product.id}`}
            className="btn btn-outline btn-sm"
            style={{ flex: '1', padding: '8px 10px', fontSize: '0.84rem' }}
            title="View Details"
          >
            <Eye size={15} />
            <span>View</span>
          </Link>

          <button
            onClick={() => addToCart(product, 1)}
            disabled={stockStatus.isOutOfStock}
            className="btn btn-primary btn-sm"
            style={{ flex: '1.3', padding: '8px 10px', fontSize: '0.84rem' }}
            title={stockStatus.isOutOfStock ? 'Stock Unavailable' : 'Add to cart'}
          >
            <ShoppingBag size={15} />
            <span>{stockStatus.isOutOfStock ? 'Stock Unavailable' : 'Add'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
