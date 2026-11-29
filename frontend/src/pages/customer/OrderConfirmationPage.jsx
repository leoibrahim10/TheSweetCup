// frontend/src/pages/customer/OrderConfirmationPage.jsx
import React, { useEffect, useState } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { CheckCircle2, ShoppingBag, Phone, Mail, MapPin, ArrowRight, Printer, AlertCircle } from 'lucide-react';
import { api } from '../../services/api';

export default function OrderConfirmationPage() {
  const { id } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!order);

  useEffect(() => {
    async function loadOrder() {
      if (!order && id) {
        try {
          const res = await api.getOrderById(id);
          if (res?.order) setOrder(res.order);
        } catch (err) {
          console.error('Failed to load order:', err);
        } finally {
          setLoading(false);
        }
      }
    }
    loadOrder();
  }, [id, order]);

  if (loading) {
    return (
      <div style={{ padding: '100px 0', textAlign: 'center' }}>
        <span style={{ fontSize: '1.2rem', color: 'var(--pink-600)', fontWeight: 700 }}>
          🌸 Loading order confirmation...
        </span>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>
        <div className="sweet-card" style={{ maxWidth: '480px', margin: '0 auto', padding: '40px' }}>
          <AlertCircle size={44} color="#F44336" style={{ margin: '0 auto 16px' }} />
          <h2>Order Not Found</h2>
          <p style={{ color: 'var(--text-muted)', margin: '12px 0 24px' }}>
            Could not retrieve details for this order.
          </p>
          <Link to="/" className="btn btn-primary">
            Return Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="order-confirmation-page" style={{ padding: '60px 0 100px' }}>
      <div className="container container-narrow">
        {/* Animated Celebration Header */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <div
            style={{
              width: '84px',
              height: '84px',
              backgroundColor: '#E8F5E9',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px',
              boxShadow: '0 6px 20px rgba(76, 175, 80, 0.2)'
            }}
          >
            <CheckCircle2 size={50} color="#2E7D32" />
          </div>

          <span
            style={{
              fontSize: '0.85rem',
              fontWeight: 800,
              color: 'var(--pink-500)',
              textTransform: 'uppercase',
              letterSpacing: '1px'
            }}
          >
            Order Received
          </span>
          <h1 style={{ fontSize: '2.5rem', color: 'var(--pink-600)', margin: '8px 0 12px' }}>
            Thank You For Your Order!
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', maxWidth: '580px', margin: '0 auto' }}>
            Your order has been recorded in The Sweet Cup system. We are preparing your cute stationery package with love!
          </p>
        </div>

        {/* Order Details Card */}
        <div className="sweet-card" style={{ padding: '40px', backgroundColor: '#FFFFFF', marginBottom: '32px' }}>
          {/* Top Bar with Order Number & Status */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '16px',
              borderBottom: '1px solid var(--border-color)',
              paddingBottom: '20px',
              marginBottom: '24px'
            }}
          >
            <div>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                Order Number
              </span>
              <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--pink-600)' }}>
                {order.order_number}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <span className="badge badge-pending">Order: {order.order_status}</span>
              <span className="badge badge-pending">Payment: {order.payment_status} (On Hold)</span>
            </div>
          </div>

          {/* Payment Notice Banner */}
          <div
            style={{
              backgroundColor: '#FFF8E1',
              borderLeft: '4px solid #FFB300',
              padding: '14px 18px',
              borderRadius: 'var(--radius-sm)',
              marginBottom: '28px',
              fontSize: '0.9rem',
              color: '#6D4C41',
              lineHeight: 1.5
            }}
          >
            <strong>Payment Notice:</strong> Online payment integration is currently on hold. Our store executive
            will contact you at <strong>{order.phone}</strong> to confirm dispatch details.
          </div>

          {/* Customer & Shipping Summary */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '24px',
              marginBottom: '32px',
              backgroundColor: 'var(--pink-50)',
              padding: '20px',
              borderRadius: 'var(--radius-md)'
            }}
          >
            <div>
              <strong style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>
                Customer Name
              </strong>
              <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{order.customer_name}</div>
            </div>
            <div>
              <strong style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>
                Phone Number
              </strong>
              <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{order.phone}</div>
            </div>
            <div>
              <strong style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>
                Email Address
              </strong>
              <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{order.email}</div>
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <strong style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>
                Shipping Address
              </strong>
              <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{order.delivery_address}</div>
            </div>
          </div>

          {/* Items Breakdown */}
          <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '16px' }}>
            Items Ordered
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
            {(order.items || []).map((item, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 0',
                  borderBottom: '1px solid var(--border-color)',
                  fontSize: '0.94rem'
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>
                    {item.product_name_snapshot}
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    Item ID: {item.item_id_snapshot} | Qty: {item.quantity} × ₹{Number(item.unit_price).toFixed(2)}
                  </div>
                </div>
                <div style={{ fontWeight: 800, color: 'var(--pink-600)' }}>
                  ₹{Number(item.line_total).toFixed(2)}
                </div>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'flex-end' }}>
            <div style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>
              Subtotal: <strong>₹{Number(order.subtotal).toFixed(2)}</strong>
            </div>
            <div style={{ fontSize: '0.95rem', color: '#2E7D32' }}>
              Shipping: <strong>FREE</strong>
            </div>
            <div
              style={{
                fontSize: '1.4rem',
                fontWeight: 800,
                color: 'var(--pink-600)',
                borderTop: '1px dashed var(--border-color)',
                paddingTop: '10px',
                marginTop: '6px'
              }}
            >
              Total Amount: ₹{Number(order.total_amount).toFixed(2)}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <Link to="/" className="btn btn-primary btn-lg">
            <span>Continue Shopping</span>
            <ArrowRight size={18} />
          </Link>
          <button onClick={() => window.print()} className="btn btn-outline btn-lg">
            <Printer size={18} />
            <span>Print Order Receipt</span>
          </button>
        </div>
      </div>
    </div>
  );
}
