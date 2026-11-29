// frontend/src/pages/customer/CheckoutPage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldAlert, CheckCircle2, ArrowLeft, ShoppingBag, Lock, AlertCircle, Info, UserCheck, LogIn } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { getProductPricing } from '../../utils/pricing';

export default function CheckoutPage() {
  const { cartItems, cartSubtotal, clearCart, showToast } = useCart();
  const { user, isLoggedIn, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    customer_name: '',
    phone: '',
    email: '',
    delivery_address: '',
    notes: ''
  });

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Auto-fill authenticated customer details
  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        customer_name: prev.customer_name || user.full_name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || ''
      }));
    }
  }, [user]);

  if (cartItems.length === 0) {
    return (
      <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>
        <div className="sweet-card" style={{ maxWidth: '480px', margin: '0 auto', padding: '40px' }}>
          <h2>Your cart is empty</h2>
          <p style={{ color: 'var(--text-muted)', margin: '14px 0 24px' }}>
            Please add items to your cart before proceeding to checkout.
          </p>
          <Link to="/products" className="btn btn-primary">
            Explore Stationery
          </Link>
        </div>
      </div>
    );
  }

  // STRICT REQUIREMENT: Customer must be logged in. Guest checkout is not allowed.
  if (!authLoading && !isLoggedIn) {
    return (
      <div className="container" style={{ padding: '70px 20px' }}>
        <div
          className="sweet-card"
          style={{
            maxWidth: '540px',
            margin: '0 auto',
            padding: '48px 36px',
            textAlign: 'center',
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-xl)'
          }}
        >
          <div
            style={{
              width: '64px',
              height: '64px',
              backgroundColor: 'var(--pink-100)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 18px'
            }}
          >
            <Lock size={30} color="#EC407A" />
          </div>

          <h2 style={{ fontSize: '1.7rem', color: 'var(--pink-600)', marginBottom: '10px' }}>
            Customer Sign In Required
          </h2>

          <p style={{ color: 'var(--text-muted)', fontSize: '0.98rem', lineHeight: 1.6, marginBottom: '28px' }}>
            To protect your order details and track delivery status, customers must log in or register before checking out.
            <strong> Guest checkout is not permitted.</strong>
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <Link
              to="/login?redirect=/checkout"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', padding: '14px' }}
            >
              <LogIn size={18} />
              <span>Sign In to Checkout</span>
            </Link>

            <Link
              to="/login?redirect=/checkout&mode=register"
              className="btn btn-outline btn-lg"
              style={{ width: '100%', padding: '14px' }}
            >
              <span>Create New Customer Account</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrorMessage('');
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();

    if (!formData.customer_name.trim()) {
      setErrorMessage('Please enter your full name.');
      return;
    }
    if (!formData.phone.trim() || formData.phone.trim().length < 10) {
      setErrorMessage('Please enter a valid 10-digit phone number.');
      return;
    }
    if (!formData.email.trim() || !formData.email.includes('@')) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (!formData.delivery_address.trim() || formData.delivery_address.trim().length < 10) {
      setErrorMessage('Please provide your complete shipping address (street, city, state, postal code).');
      return;
    }

    setSubmitting(true);
    setErrorMessage('');

    try {
      const orderPayload = {
        customer_name: formData.customer_name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        delivery_address: formData.delivery_address.trim(),
        notes: formData.notes.trim(),
        items: cartItems.map((item) => ({
          product_id: item.id,
          quantity: item.quantity
        }))
      };

      const res = await api.createOrder(orderPayload);

      if (res?.success && res?.order) {
        clearCart();
        navigate(`/order-confirmation/${res.order.id}`, { state: { order: res.order } });
      } else {
        throw new Error(res.message || 'Failed to place order.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Error placing order. Please try again.');
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="checkout-page" style={{ padding: '50px 0 90px' }}>
      <div className="container">
        <Link
          to="/cart"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            color: 'var(--pink-600)',
            fontWeight: 700,
            fontSize: '0.92rem',
            marginBottom: '28px'
          }}
        >
          <ArrowLeft size={16} />
          <span>Return to Cart</span>
        </Link>

        <h1 style={{ fontSize: '2.4rem', color: 'var(--pink-600)', marginBottom: '16px' }}>
          Customer Checkout
        </h1>

        {/* Logged in customer badge */}
        <div
          style={{
            backgroundColor: 'var(--pink-50)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            padding: '12px 18px',
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '0.9rem'
          }}
        >
          <UserCheck size={18} color="#EC407A" />
          <span>
            Logged in as <strong>{user?.full_name}</strong> ({user?.email}). Order will be linked to your account.
          </span>
        </div>

        {/* IMPORTANT PROMINENT PAYMENT NOTICE (PAYMENT ON HOLD) */}
        <div
          style={{
            backgroundColor: '#FFF8E1',
            border: '2px solid #FFE082',
            borderRadius: 'var(--radius-lg)',
            padding: '20px 24px',
            marginBottom: '36px',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '16px'
          }}
        >
          <Info size={26} color="#F57F17" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <h3 style={{ fontSize: '1.08rem', color: '#E65100', margin: '0 0 6px', fontWeight: 800 }}>
              📢 Payment Options Notice: Gateway Integration Currently On Hold
            </h3>
            <p style={{ margin: 0, color: '#5D4037', fontSize: '0.92rem', lineHeight: 1.6 }}>
              Online payment gateway integration (UPI, Google Pay, PhonePe, Cards, Netbanking) is currently on hold.
              Your order will be reserved in our database with <strong>Payment Status: PENDING</strong>.
              Our Sweet Cup team will review your order and reach out to you directly at{' '}
              <strong>9480078655</strong> to coordinate fulfillment.
            </p>
          </div>
        </div>

        {errorMessage && (
          <div
            style={{
              backgroundColor: '#FFEBEE',
              color: '#C62828',
              padding: '14px 20px',
              borderRadius: 'var(--radius-md)',
              marginBottom: '24px',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}
          >
            <AlertCircle size={20} />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmitOrder}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '40px',
              alignItems: 'start'
            }}
          >
            {/* Delivery Details Form */}
            <div className="sweet-card" style={{ padding: '36px', backgroundColor: '#FFFFFF' }}>
              <h3 style={{ fontSize: '1.35rem', color: 'var(--text-main)', marginBottom: '24px' }}>
                1. Delivery & Contact Details
              </h3>

              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input
                  type="text"
                  name="customer_name"
                  value={formData.customer_name}
                  onChange={handleChange}
                  placeholder="e.g. Diya Sen"
                  className="form-input"
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Phone Number *</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="10-digit mobile number"
                    className="form-input"
                    maxLength={14}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Email Address *</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="name@example.com"
                    className="form-input"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Complete Delivery Address *</label>
                <textarea
                  name="delivery_address"
                  value={formData.delivery_address}
                  onChange={handleChange}
                  placeholder="House/Flat number, Street name, Landmark, City, State, PIN code"
                  className="form-textarea"
                  rows={3}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Special Delivery Notes (Optional)</label>
                <input
                  type="text"
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="e.g. Please leave package at reception"
                  className="form-input"
                />
              </div>
            </div>

            {/* Order Summary & Placement */}
            <div className="sweet-card" style={{ padding: '36px', backgroundColor: '#FFFFFF' }}>
              <h3 style={{ fontSize: '1.35rem', color: 'var(--text-main)', marginBottom: '24px' }}>
                2. Order Summary
              </h3>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px',
                  maxHeight: '260px',
                  overflowY: 'auto',
                  paddingRight: '6px',
                  marginBottom: '20px'
                }}
              >
                {cartItems.map((item) => {
                  const { regularPrice, activePrice, hasDiscount } = getProductPricing(item);
                  return (
                    <div
                      key={item.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        fontSize: '0.92rem'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <img
                          src={item.image || '/cup-icon.svg'}
                          alt={item.name}
                          style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '8px',
                            objectFit: 'cover'
                          }}
                        />
                        <div>
                          <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{item.name}</div>
                          <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span>Qty: {item.quantity} × ₹{activePrice.toFixed(2)}</span>
                            {hasDiscount && (
                              <span style={{ textDecoration: 'line-through', color: 'var(--text-light)' }}>
                                ₹{regularPrice.toFixed(2)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div style={{ fontWeight: 800, color: 'var(--pink-600)' }}>
                        ₹{(activePrice * item.quantity).toFixed(2)}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div
                style={{
                  borderTop: '1px solid var(--border-color)',
                  paddingTop: '18px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                  marginBottom: '24px'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                  <span>Subtotal</span>
                  <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>
                    ₹{cartSubtotal.toFixed(2)}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                  <span>Shipping</span>
                  <span style={{ fontWeight: 700, color: '#2E7D32' }}>FREE</span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '1.35rem',
                    fontWeight: 800,
                    color: 'var(--pink-600)',
                    borderTop: '1px dashed var(--border-color)',
                    paddingTop: '12px'
                  }}
                >
                  <span>Total Amount</span>
                  <span>₹{cartSubtotal.toFixed(2)}</span>
                </div>
              </div>

              <div
                style={{
                  backgroundColor: 'var(--pink-50)',
                  borderRadius: 'var(--radius-md)',
                  padding: '12px 16px',
                  marginBottom: '24px',
                  fontSize: '0.82rem',
                  color: 'var(--text-muted)'
                }}
              >
                🔒 Stock and prices are atomically verified by Supabase PostgreSQL. Payment status will be set to{' '}
                <strong>PENDING</strong>.
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn btn-primary btn-lg"
                style={{ width: '100%', padding: '16px', fontSize: '1.05rem' }}
              >
                {submitting ? 'Placing Order...' : 'Place Order (Payment On Hold)'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
