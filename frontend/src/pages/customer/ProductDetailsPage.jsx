// frontend/src/pages/customer/ProductDetailsPage.jsx
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShoppingBag, ArrowLeft, Check, AlertCircle, Heart, Shield, Gift, Sparkles, Plus, Minus } from 'lucide-react';
import { api } from '../../services/api';
import { useCart } from '../../context/CartContext';
import { getProductPricing } from '../../utils/pricing';
import { getStockStatus } from '../../utils/stockStatus';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    async function loadProduct() {
      setLoading(true);
      setError(null);
      try {
        const res = await api.getProductById(id);
        if (res?.product) {
          setProduct(res.product);
        } else {
          setError('Product not found');
        }
      } catch (err) {
        setError(err.message || 'Failed to load product');
      } finally {
        setLoading(false);
      }
    }
    loadProduct();
  }, [id]);

  if (loading) {
    return (
      <div style={{ padding: '100px 0', textAlign: 'center' }}>
        <span style={{ fontSize: '1.2rem', color: 'var(--pink-600)', fontWeight: 700 }}>
          🌸 Loading product details...
        </span>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>
        <div className="sweet-card" style={{ maxWidth: '480px', margin: '0 auto', padding: '40px' }}>
          <AlertCircle size={44} color="#F44336" style={{ margin: '0 auto 16px' }} />
          <h2 style={{ color: 'var(--text-main)', marginBottom: '12px' }}>Product Not Found</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
            The item you are looking for might have been moved or archived.
          </p>
          <Link to="/products" className="btn btn-primary">
            Back to All Products
          </Link>
        </div>
      </div>
    );
  }

  const images =
    product.images && product.images.length > 0
      ? product.images.slice(0, 5)
      : ['/product-placeholder.svg'];

  const stockStatus = getStockStatus(product.quantity);
  const { regularPrice, activePrice, hasDiscount } = getProductPricing(product);

  const handleQuantityChange = (delta) => {
    if (stockStatus.isOutOfStock) return;
    const nextQty = quantity + delta;
    if (nextQty >= 1 && nextQty <= product.quantity) {
      setQuantity(nextQty);
    }
  };

  const handleAddToCart = () => {
    if (!stockStatus.isOutOfStock) {
      addToCart(product, quantity);
    }
  };

  return (
    <div className="product-details-page" style={{ padding: '40px 0 90px' }}>
      <div className="container">
        {/* Back navigation */}
        <Link
          to="/products"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            color: 'var(--pink-600)',
            fontWeight: 700,
            fontSize: '0.92rem',
            marginBottom: '32px'
          }}
        >
          <ArrowLeft size={18} />
          <span>Back to All Stationery</span>
        </Link>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '50px',
            alignItems: 'start'
          }}
        >
          {/* Left Column: Image Gallery (Up to 5 images) */}
          <div>
            {/* Main Featured Image */}
            <div
              style={{
                borderRadius: 'var(--radius-xl)',
                overflow: 'hidden',
                backgroundColor: 'var(--white)',
                border: '1px solid var(--border-color)',
                boxShadow: 'var(--shadow-md)',
                position: 'relative',
                paddingTop: '85%',
                marginBottom: '16px'
              }}
            >
              <img
                src={images[activeImageIndex] || images[0]}
                alt={product.name}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover'
                }}
              />
            </div>

            {/* Thumbnail Gallery (Up to 5 images) */}
            {images.length > 1 && (
              <div style={{ display: 'flex', gap: '12px', overflowX: 'auto', paddingBottom: '8px' }}>
                {images.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    style={{
                      width: '74px',
                      height: '74px',
                      borderRadius: 'var(--radius-md)',
                      overflow: 'hidden',
                      border: idx === activeImageIndex ? '2.5px solid var(--pink-500)' : '1px solid var(--border-color)',
                      padding: 0,
                      background: 'none',
                      cursor: 'pointer',
                      flexShrink: 0,
                      opacity: idx === activeImageIndex ? 1 : 0.65,
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <img
                      src={imgUrl}
                      alt={`Thumbnail ${idx + 1}`}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Product Info & Purchase Form */}
          <div
            className="sweet-card"
            style={{
              padding: '36px',
              borderRadius: 'var(--radius-xl)',
              backgroundColor: 'var(--white)'
            }}
          >
            {/* Category & Item ID */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '10px'
              }}
            >
              <span
                style={{
                  fontSize: '0.82rem',
                  fontWeight: 800,
                  color: 'var(--pink-500)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}
              >
                {product.category_name}
              </span>
              <span
                style={{
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  color: 'var(--text-light)',
                  backgroundColor: 'var(--pink-50)',
                  padding: '4px 10px',
                  borderRadius: 'var(--radius-full)'
                }}
              >
                Item ID: {product.item_id}
              </span>
            </div>

            {/* Product Name */}
            <h1
              style={{
                fontSize: '2rem',
                color: 'var(--text-main)',
                marginBottom: '16px',
                lineHeight: 1.25
              }}
            >
              {product.name}
            </h1>

            {/* Price & Stock Badge */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                marginBottom: '24px',
                borderBottom: '1px solid var(--border-color)',
                paddingBottom: '20px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', flexWrap: 'wrap' }}>
                <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--pink-600)' }}>
                  ₹{activePrice.toFixed(2)}
                </div>
                {hasDiscount && (
                  <div
                    style={{
                      fontSize: '1.15rem',
                      fontWeight: 600,
                      color: 'var(--text-light)',
                      textDecoration: 'line-through'
                    }}
                  >
                    ₹{regularPrice.toFixed(2)}
                  </div>
                )}
              </div>

              <span className={stockStatus.className} style={stockStatus.style}>
                {stockStatus.label}
              </span>
            </div>

            {/* Description */}
            <div style={{ marginBottom: '28px' }}>
              <h4 style={{ fontSize: '0.95rem', color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Description
              </h4>
              <p
                style={{
                  color: 'var(--text-main)',
                  fontSize: '1rem',
                  lineHeight: 1.7,
                  whiteSpace: 'pre-line'
                }}
              >
                {product.description || 'No description provided.'}
              </p>
            </div>

            {/* Quantity Selector & Add to Cart */}
            <div style={{ marginBottom: '28px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px', opacity: stockStatus.isOutOfStock ? 0.55 : 1 }}>
                <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)' }}>
                  Quantity:
                </span>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    border: '2px solid var(--border-color)',
                    borderRadius: 'var(--radius-full)',
                    padding: '4px 12px',
                    backgroundColor: 'var(--pink-50)'
                  }}
                >
                  <button
                    onClick={() => handleQuantityChange(-1)}
                    disabled={stockStatus.isOutOfStock || quantity <= 1}
                    style={{ background: 'none', border: 'none', padding: '6px', cursor: stockStatus.isOutOfStock ? 'not-allowed' : 'pointer', display: 'flex' }}
                    title="Decrease quantity"
                  >
                    <Minus size={16} color="#7A656F" />
                  </button>
                  <span
                    style={{
                      minWidth: '36px',
                      textAlign: 'center',
                      fontSize: '1.05rem',
                      fontWeight: 800,
                      color: 'var(--text-main)'
                    }}
                  >
                    {stockStatus.isOutOfStock ? 0 : quantity}
                  </span>
                  <button
                    onClick={() => handleQuantityChange(1)}
                    disabled={stockStatus.isOutOfStock || quantity >= product.quantity}
                    style={{ background: 'none', border: 'none', padding: '6px', cursor: stockStatus.isOutOfStock ? 'not-allowed' : 'pointer', display: 'flex' }}
                    title="Increase quantity"
                  >
                    <Plus size={16} color="#7A656F" />
                  </button>
                </div>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  {stockStatus.isOutOfStock ? '(Out of stock)' : `(Max: ${product.quantity})`}
                </span>
              </div>

              <button
                onClick={handleAddToCart}
                disabled={stockStatus.isOutOfStock}
                className="btn btn-primary btn-lg"
                style={{ width: '100%', padding: '16px', fontSize: '1.1rem' }}
              >
                <ShoppingBag size={20} />
                <span>
                  {stockStatus.isOutOfStock
                    ? 'Stock Unavailable'
                    : `Add to Cart • ₹${(activePrice * quantity).toFixed(2)}`}
                </span>
              </button>

              {stockStatus.isOutOfStock && (
                <div
                  style={{
                    marginTop: '14px',
                    padding: '14px 16px',
                    backgroundColor: '#FFEBEE',
                    borderRadius: 'var(--radius-md)',
                    color: '#C62828',
                    fontSize: '0.92rem',
                    fontWeight: 700,
                    textAlign: 'center'
                  }}
                >
                  This item is currently unavailable. Check back soon for our restock!
                </div>
              )}
            </div>

            {/* Cute Guarantee Perks */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '14px',
                borderTop: '1px solid var(--border-color)',
                paddingTop: '20px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                <Sparkles size={16} color="#EC407A" />
                <span>100% Authentic Korean</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                <Gift size={16} color="#EC407A" />
                <span>Free Pink Packaging</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
