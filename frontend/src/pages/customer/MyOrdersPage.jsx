// frontend/src/pages/customer/MyOrdersPage.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShoppingBag, Clock, ArrowRight, Package, AlertCircle } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function MyOrdersPage() {
  const { user, isLoggedIn, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !isLoggedIn) {
      navigate('/login?redirect=/my-orders');
      return;
    }

    async function loadOrders() {
      try {
        const res = await api.getCustomerOrders();
        if (res?.orders) setOrders(res.orders);
      } catch (err) {
        console.error('Failed to load customer orders:', err);
      } finally {
        setLoading(false);
      }
    }

    if (isLoggedIn) {
      loadOrders();
    }
  }, [isLoggedIn, authLoading, navigate]);

  if (authLoading || loading) {
    return (
      <div style={{ padding: '80px 0', textAlign: 'center' }}>
        <span style={{ fontSize: '1.1rem', color: 'var(--pink-600)', fontWeight: 700 }}>
          🌸 Loading your orders...
        </span>
      </div>
    );
  }

  return (
    <div className="my-orders-page" style={{ padding: '50px 0 90px' }}>
      <div className="container container-narrow">
        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '2.2rem', color: 'var(--pink-600)', margin: '0 0 6px' }}>
            My Orders
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Account: <strong>{user?.full_name}</strong> ({user?.email})
          </p>
        </div>

        {/* Orders List */}
        {orders.length === 0 ? (
          <div
            className="sweet-card"
            style={{
              padding: '60px 20px',
              textAlign: 'center',
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-xl)'
            }}
          >
            <img
              src="/cup-icon.svg"
              alt="No Orders"
              style={{ width: '70px', margin: '0 auto 16px', opacity: 0.6 }}
            />
            <h3 style={{ fontSize: '1.3rem', color: 'var(--text-main)', marginBottom: '8px' }}>
              No orders placed yet!
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginBottom: '24px' }}>
              Browse our cute Korean stationery catalog and treat yourself to sweet stationery.
            </p>
            <Link to="/products" className="btn btn-primary">
              <span>Start Shopping</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {orders.map((ord) => (
              <div
                key={ord.id}
                className="sweet-card"
                style={{
                  padding: '28px',
                  backgroundColor: '#FFFFFF',
                  borderRadius: 'var(--radius-lg)'
                }}
              >
                {/* Header row */}
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '12px',
                    borderBottom: '1px solid var(--border-color)',
                    paddingBottom: '16px',
                    marginBottom: '16px'
                  }}
                >
                  <div>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                      ORDER NUMBER
                    </span>
                    <div style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--pink-600)' }}>
                      {ord.order_number}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <span className="badge badge-pending">Order: {ord.order_status}</span>
                    <span className="badge badge-pending">Payment: {ord.payment_status} (On Hold)</span>
                  </div>
                </div>

                {/* Items */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
                  {(ord.order_items || []).map((it, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '0.9rem'
                      }}
                    >
                      <div>
                        <strong>{it.product_name_snapshot}</strong>
                        <span style={{ color: 'var(--text-muted)', marginLeft: '8px', fontSize: '0.82rem' }}>
                          Qty: {it.quantity} × ₹{Number(it.unit_price).toFixed(2)}
                        </span>
                      </div>
                      <div style={{ fontWeight: 800 }}>
                        ₹{Number(it.line_total).toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Footer summary */}
                <div
                  style={{
                    borderTop: '1px dashed var(--border-color)',
                    paddingTop: '12px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '0.88rem'
                  }}
                >
                  <span style={{ color: 'var(--text-muted)' }}>
                    Ordered on {new Date(ord.created_at).toLocaleDateString()}
                  </span>
                  <div style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--pink-600)' }}>
                    Total: ₹{Number(ord.total_amount).toFixed(2)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
