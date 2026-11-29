// frontend/src/pages/customer/CartPage.jsx
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, ArrowRight, Trash2, Plus, Minus, ArrowLeft } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { getProductPricing } from '../../utils/pricing';

export default function CartPage() {
  const { cartItems, updateQuantity, removeFromCart, cartSubtotal, cartCount, clearCart } = useCart();
  const navigate = useNavigate();

  if (cartItems.length === 0) {
    return (
      <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>
        <div className="sweet-card" style={{ maxWidth: '520px', margin: '0 auto', padding: '50px 30px' }}>
          <img src="/cup-icon.svg" alt="Empty Cart" style={{ width: '80px', margin: '0 auto 16px', opacity: 0.7 }} />
          <h2 style={{ color: 'var(--text-main)', marginBottom: '10px' }}>Your Cart is Empty</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '28px', fontSize: '0.98rem' }}>
            Looks like you haven't picked your favorite Korean stationery yet. Let's find something cute!
          </p>
          <Link to="/products" className="btn btn-primary btn-lg">
            <span>Explore Stationery</span>
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page" style={{ padding: '50px 0 90px' }}>
      <div className="container">
        <h1 style={{ fontSize: '2.4rem', color: 'var(--pink-600)', marginBottom: '32px' }}>
          Shopping Cart ({cartCount} {cartCount === 1 ? 'item' : 'items'})
        </h1>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '40px',
            alignItems: 'start'
          }}
        >
          {/* Cart Table / Items List */}
          <div className="sweet-card" style={{ padding: '28px', backgroundColor: '#FFFFFF' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: '1px solid var(--border-color)',
                paddingBottom: '16px',
                marginBottom: '20px'
              }}
            >
              <span style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--text-main)' }}>Items</span>
              <button
                onClick={clearCart}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#E53935',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                Clear Cart
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {cartItems.map((item) => {
                const { regularPrice, activePrice, hasDiscount } = getProductPricing(item);
                return (
                  <div
                    key={item.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '18px',
                      paddingBottom: '18px',
                      borderBottom: '1px solid var(--border-color)'
                    }}
                  >
                    <img
                      src={item.image || '/cup-icon.svg'}
                      alt={item.name}
                      style={{
                        width: '76px',
                        height: '76px',
                        borderRadius: 'var(--radius-sm)',
                        objectFit: 'cover',
                        backgroundColor: 'var(--pink-50)'
                      }}
                    />

                    <div style={{ flexGrow: 1 }}>
                      <Link to={`/product/${item.id}`}>
                        <h4
                          style={{
                            fontSize: '1rem',
                            color: 'var(--text-main)',
                            margin: '0 0 6px',
                            fontWeight: 700
                          }}
                        >
                          {item.name}
                        </h4>
                      </Link>
                      <div style={{ fontSize: '0.92rem', color: 'var(--pink-600)', fontWeight: 800, display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                        <span>₹{activePrice.toFixed(2)}</span>
                        {hasDiscount && (
                          <span
                            style={{
                              fontSize: '0.8rem',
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

                    {/* Quantity Controls */}
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        border: '1.5px solid var(--border-color)',
                        borderRadius: 'var(--radius-full)',
                        padding: '3px 8px',
                        backgroundColor: 'var(--pink-50)'
                      }}
                    >
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        style={{ background: 'none', border: 'none', padding: '4px' }}
                      >
                        <Minus size={14} color="#7A656F" />
                      </button>
                      <span style={{ minWidth: '28px', textAlign: 'center', fontWeight: 800 }}>
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        disabled={item.quantity >= item.max_stock}
                        style={{ background: 'none', border: 'none', padding: '4px' }}
                      >
                        <Plus size={14} color="#7A656F" />
                      </button>
                    </div>

                    {/* Line Total */}
                    <div
                      style={{
                        minWidth: '80px',
                        textAlign: 'right',
                        fontSize: '1.05rem',
                        fontWeight: 800,
                        color: 'var(--text-main)'
                      }}
                    >
                      ₹{(activePrice * item.quantity).toFixed(2)}
                    </div>

                    <button
                      onClick={() => removeFromCart(item.id)}
                      style={{ background: 'none', border: 'none', color: '#E53935', padding: '6px' }}
                      title="Remove item"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                );
              })}
            </div>

            <div style={{ marginTop: '24px' }}>
              <Link
                to="/products"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  color: 'var(--pink-600)',
                  fontWeight: 700,
                  fontSize: '0.92rem'
                }}
              >
                <ArrowLeft size={16} />
                <span>Continue Shopping</span>
              </Link>
            </div>
          </div>

          {/* Order Summary & Checkout Card */}
          <div className="sweet-card" style={{ padding: '30px', backgroundColor: '#FFFFFF' }}>
            <h3 style={{ fontSize: '1.3rem', color: 'var(--text-main)', marginBottom: '20px' }}>
              Order Summary
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                <span>Subtotal</span>
                <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>
                  ₹{cartSubtotal.toFixed(2)}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                <span>Shipping Fee</span>
                <span style={{ fontWeight: 700, color: '#2E7D32' }}>FREE</span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  borderTop: '1px dashed var(--border-color)',
                  paddingTop: '14px',
                  fontSize: '1.3rem',
                  fontWeight: 800,
                  color: 'var(--pink-600)'
                }}
              >
                <span>Estimated Total</span>
                <span>₹{cartSubtotal.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="btn btn-primary btn-lg"
              style={{ width: '100%', padding: '16px', fontSize: '1.05rem' }}
            >
              <span>Proceed to Checkout</span>
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
