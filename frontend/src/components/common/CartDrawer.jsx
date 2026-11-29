// frontend/src/components/common/CartDrawer.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { getProductPricing } from '../../utils/pricing';

export default function CartDrawer() {
  const { isCartOpen, setIsCartOpen, cartItems, updateQuantity, removeFromCart, cartSubtotal, cartCount } =
    useCart();
  const navigate = useNavigate();

  if (!isCartOpen) return null;

  const handleCheckoutClick = () => {
    setIsCartOpen(false);
    navigate('/checkout');
  };

  return (
    <div
      className="modal-overlay"
      style={{
        padding: 0,
        justifyContent: 'flex-end',
        alignItems: 'stretch'
      }}
      onClick={() => setIsCartOpen(false)}
    >
      <div
        className="cart-drawer-content"
        style={{
          width: '100%',
          maxWidth: '440px',
          backgroundColor: '#FFFFFF',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: 'var(--shadow-lg)',
          animation: 'slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: 'var(--pink-50)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ShoppingBag size={22} color="#EC407A" />
            <h3 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--pink-600)' }}>
              Your Sweet Cart ({cartCount})
            </h3>
          </div>
          <button
            onClick={() => setIsCartOpen(false)}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              padding: '6px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            aria-label="Close cart"
          >
            <X size={22} />
          </button>
        </div>

        {/* Free Shipping Alert Banner */}
        <div
          style={{
            padding: '10px 20px',
            backgroundColor: '#FCE4EC',
            color: '#C2185B',
            fontSize: '0.82rem',
            fontWeight: 700,
            textAlign: 'center'
          }}
        >
          🌸 Free shipping on all stationery orders today! 🌸
        </div>

        {/* Items List */}
        <div
          style={{
            flexGrow: 1,
            overflowY: 'auto',
            padding: '20px 24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px'
          }}
        >
          {cartItems.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                padding: '60px 20px',
                color: 'var(--text-muted)'
              }}
            >
              <img
                src="/cup-icon.svg"
                alt="Empty Cart"
                style={{ width: '80px', margin: '0 auto 16px', opacity: 0.6 }}
              />
              <h4 style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '8px' }}>
                Your cart is empty!
              </h4>
              <p style={{ fontSize: '0.9rem', marginBottom: '24px' }}>
                Discover our cute Korean stationery items and fill your cup with sweet feelings.
              </p>
              <button
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('/products');
                }}
                className="btn btn-primary btn-sm"
              >
                Start Shopping Now
              </button>
            </div>
          ) : (
            cartItems.map((item) => {
              const { regularPrice, activePrice, hasDiscount } = getProductPricing(item);
              return (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    gap: '14px',
                    padding: '12px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-color)',
                    backgroundColor: 'var(--white)',
                    alignItems: 'center'
                  }}
                >
                  {/* Thumbnail */}
                  <div
                    style={{
                      width: '68px',
                      height: '68px',
                      borderRadius: 'var(--radius-sm)',
                      overflow: 'hidden',
                      flexShrink: 0,
                      backgroundColor: 'var(--pink-50)'
                    }}
                  >
                    <img
                      src={item.image || '/cup-icon.svg'}
                      alt={item.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>

                  {/* Details */}
                  <div style={{ flexGrow: 1, minWidth: 0 }}>
                    <h4
                      style={{
                        fontSize: '0.92rem',
                        fontWeight: 700,
                        margin: '0 0 4px',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}
                      title={item.name}
                    >
                      {item.name}
                    </h4>
                    <div
                      style={{
                        fontSize: '0.88rem',
                        color: 'var(--pink-600)',
                        fontWeight: 800,
                        marginBottom: '8px',
                        display: 'flex',
                        alignItems: 'baseline',
                        gap: '6px'
                      }}
                    >
                      <span>₹{activePrice.toFixed(2)}</span>
                      {hasDiscount && (
                        <span
                          style={{
                            fontSize: '0.78rem',
                            fontWeight: 600,
                            color: 'var(--text-light)',
                            textDecoration: 'line-through'
                          }}
                        >
                          ₹{regularPrice.toFixed(2)}
                        </span>
                      )}
                    </div>

                    {/* Quantity Control Buttons */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          border: '1.5px solid var(--border-color)',
                          borderRadius: 'var(--radius-full)',
                          padding: '2px 8px',
                          backgroundColor: 'var(--pink-50)'
                        }}
                      >
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          style={{ background: 'none', border: 'none', padding: '2px 4px', display: 'flex' }}
                          title="Decrease"
                        >
                          <Minus size={13} color="#7A656F" />
                        </button>
                        <span
                          style={{
                            minWidth: '24px',
                            textAlign: 'center',
                            fontSize: '0.85rem',
                            fontWeight: 700
                          }}
                        >
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          disabled={item.quantity >= item.max_stock}
                          style={{ background: 'none', border: 'none', padding: '2px 4px', display: 'flex' }}
                          title="Increase"
                        >
                          <Plus size={13} color="#7A656F" />
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromCart(item.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#E53935',
                          padding: '4px',
                          marginLeft: 'auto'
                        }}
                        title="Remove from cart"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Drawer Footer with Subtotal & Checkout */}
        {cartItems.length > 0 && (
          <div
            style={{
              padding: '20px 24px',
              borderTop: '1px solid var(--border-color)',
              backgroundColor: 'var(--pink-50)'
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '8px',
                fontSize: '0.92rem',
                color: 'var(--text-muted)'
              }}
            >
              <span>Subtotal</span>
              <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>
                ₹{cartSubtotal.toFixed(2)}
              </span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '16px',
                fontSize: '0.92rem',
                color: 'var(--text-muted)'
              }}
            >
              <span>Shipping</span>
              <span style={{ fontWeight: 700, color: '#2E7D32' }}>FREE</span>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '20px',
                fontSize: '1.2rem',
                fontWeight: 800,
                color: 'var(--pink-600)',
                borderTop: '1px dashed var(--border-color)',
                paddingTop: '12px'
              }}
            >
              <span>Total</span>
              <span>₹{cartSubtotal.toFixed(2)}</span>
            </div>

            <button
              onClick={handleCheckoutClick}
              className="btn btn-primary"
              style={{ width: '100%', padding: '14px', fontSize: '1rem' }}
            >
              <span>Proceed to Checkout</span>
              <ArrowRight size={18} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
