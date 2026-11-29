// frontend/src/pages/admin/AdminOverviewPage.jsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  Layers,
  ShoppingBag,
  Clock,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  IndianRupee,
  Calendar,
  ArrowRight,
  Plus,
  Receipt
} from 'lucide-react';
import { api } from '../../services/api';
import { getStockStatus } from '../../utils/stockStatus';

export default function AdminOverviewPage() {
  const [data, setData] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [stockAlerts, setStockAlerts] = useState({ out_of_stock: [], critical_low: [], low_stock: [], total_alerts: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [analyticsRes, ordersRes, alertsRes] = await Promise.all([
          api.getAnalytics(),
          api.getOrders(),
          api.getStockAlerts().catch(() => null)
        ]);

        if (analyticsRes?.analytics) setData(analyticsRes.analytics);
        if (ordersRes?.orders) setRecentOrders(ordersRes.orders.slice(0, 5));
        if (alertsRes) {
          setStockAlerts({
            out_of_stock: alertsRes.out_of_stock || [],
            critical_low: alertsRes.critical_low || [],
            low_stock: alertsRes.low_stock || [],
            total_alerts: alertsRes.total_alerts || 0
          });
        }
      } catch (err) {
        console.error('Failed to load overview:', err);
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 0' }}>
        <span style={{ fontSize: '1.1rem', color: 'var(--pink-600)', fontWeight: 700 }}>
          🌸 Loading real-time database metrics...
        </span>
      </div>
    );
  }

  const overview = data?.overview || {};
  const urgentStockItems = [
    ...(stockAlerts.out_of_stock || []),
    ...(stockAlerts.critical_low || [])
  ].slice(0, 5);

  const statCards = [
    { title: 'Total Products', value: overview.total_products || 0, icon: Package, color: '#3F51B5', bg: '#E8EAF6' },
    { title: 'Total Categories', value: overview.total_categories || 0, icon: Layers, color: '#00897B', bg: '#E0F2F1' },
    { title: 'Total Orders', value: overview.total_orders || 0, icon: ShoppingBag, color: '#8E24AA', bg: '#F3E5F5' },
    { title: 'Pending Orders', value: overview.pending_orders || 0, icon: Clock, color: '#FB8C00', bg: '#FFF3E0' },
    { title: 'Completed Orders', value: overview.completed_orders || 0, icon: CheckCircle2, color: '#43A047', bg: '#E8F5E9' },
    { title: 'Low-Stock Items', value: overview.low_stock_count || 0, icon: AlertTriangle, color: '#E53935', bg: '#FFEBEE' },
    { title: 'Out-of-Stock Items', value: overview.out_of_stock_count || 0, icon: XCircle, color: '#C2185B', bg: '#FCE4EC' },
    { title: "Today's Sales", value: `₹${(overview.today_sales || 0).toFixed(2)}`, icon: IndianRupee, color: '#1E88E5', bg: '#E3F2FD' },
    { title: 'Weekly Sales', value: `₹${(overview.weekly_sales || 0).toFixed(2)}`, icon: Calendar, color: '#5E35B1', bg: '#EDE7F6' },
    { title: 'Monthly Sales', value: `₹${(overview.monthly_sales || 0).toFixed(2)}`, icon: IndianRupee, color: '#D81B60', bg: '#FCE4EC' }
  ];

  return (
    <div className="admin-overview-page">
      {/* Page Title & Quick Actions */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '16px',
          marginBottom: '32px'
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.9rem', color: 'var(--text-main)', margin: '0 0 6px' }}>
            Store Overview Dashboard
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', margin: 0 }}>
            Live metrics and sales performance retrieved directly from the database.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <Link to="/admin/orders" className="btn btn-secondary btn-sm">
            <ShoppingBag size={16} />
            <span>Manage Orders</span>
          </Link>
          <Link to="/admin/inventory" className="btn btn-primary btn-sm">
            <Plus size={16} />
            <span>Manage Products</span>
          </Link>
        </div>
      </div>

      {/* 10 Required Database-Driven Overview Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: '20px',
          marginBottom: '36px'
        }}
      >
        {statCards.map((card, idx) => {
          const IconComp = card.icon;
          return (
            <div
              key={idx}
              className="sweet-card"
              style={{
                padding: '22px',
                backgroundColor: '#FFFFFF',
                borderRadius: 'var(--radius-lg)',
                display: 'flex',
                alignItems: 'center',
                gap: '16px'
              }}
            >
              <div
                style={{
                  width: '50px',
                  height: '50px',
                  borderRadius: '14px',
                  backgroundColor: card.bg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <IconComp size={24} color={card.color} />
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '2px' }}>
                  {card.title}
                </span>
                <div style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-main)' }}>
                  {card.value}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Inventory Stock Alerts Panel (Out of Stock or Critical Low <= 5) */}
      {urgentStockItems.length > 0 && (
        <div
          className="sweet-card"
          style={{
            padding: '24px 28px',
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-xl)',
            border: '1.5px solid #FFCDD2',
            marginBottom: '36px'
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '12px',
              marginBottom: '16px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '12px',
                  backgroundColor: '#FFEBEE',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <AlertTriangle size={20} color="#C62828" />
              </div>
              <div>
                <h3 style={{ fontSize: '1.2rem', color: '#C62828', margin: 0 }}>
                  Inventory Stock Alerts
                </h3>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', margin: 0 }}>
                  Urgent out-of-stock and critical low-stock (≤ 5 units) products needing restock
                </p>
              </div>
            </div>

            <Link to="/admin/inventory" className="btn btn-primary btn-sm">
              <span>Manage Inventory →</span>
            </Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {urgentStockItems.map((item) => {
              const status = getStockStatus(item.quantity);
              return (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px 16px',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--pink-50)',
                    border: '1px solid var(--border-color)'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 800, color: 'var(--pink-600)', fontSize: '0.84rem' }}>
                      {item.item_id}
                    </span>
                    <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>
                      {item.name}
                    </span>
                    <span className={status.className} style={status.style}>
                      {status.label}
                    </span>
                  </div>
                  <span style={{ fontWeight: 800, fontSize: '0.88rem', color: 'var(--text-main)' }}>
                    {item.quantity} units left
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Revenue Clarification Notice Box */}
      <div
        style={{
          backgroundColor: '#E8F5E9',
          border: '1.5px solid #C8E6C9',
          borderRadius: 'var(--radius-md)',
          padding: '16px 20px',
          marginBottom: '36px',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '16px'
        }}
      >
        <div>
          <strong style={{ color: '#2E7D32', fontSize: '0.94rem', display: 'block', marginBottom: '2px' }}>
            Paid Revenue vs Pending Online Order Value:
          </strong>
          <span style={{ color: '#1B5E20', fontSize: '0.88rem' }}>
            Genuine Paid Revenue (In-store POS & paid transactions):{' '}
            <strong>₹{(overview.actual_paid_revenue || 0).toFixed(2)}</strong> | Pending Order Value (Payment on hold):{' '}
            <strong>₹{(overview.pending_orders_value || 0).toFixed(2)}</strong>
          </span>
        </div>
        <Link to="/admin/analytics" className="btn btn-sm btn-outline" style={{ backgroundColor: '#fff' }}>
          <span>View Analytics Breakdown</span>
          <ArrowRight size={14} />
        </Link>
      </div>

      {/* Recent Orders Table */}
      <div className="sweet-card" style={{ padding: '28px', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-xl)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3 style={{ fontSize: '1.25rem', color: 'var(--text-main)', margin: 0 }}>
            Recent Customer Orders
          </h3>
          <Link to="/admin/orders" style={{ color: 'var(--pink-600)', fontSize: '0.88rem', fontWeight: 700 }}>
            View All Orders →
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
            No customer orders recorded yet.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--border-color)', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '12px 14px' }}>Order Number</th>
                  <th style={{ padding: '12px 14px' }}>Customer</th>
                  <th style={{ padding: '12px 14px' }}>Amount</th>
                  <th style={{ padding: '12px 14px' }}>Order Status</th>
                  <th style={{ padding: '12px 14px' }}>Payment Status</th>
                  <th style={{ padding: '12px 14px' }}>Date</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((ord) => (
                  <tr key={ord.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '12px 14px', fontWeight: 700, color: 'var(--pink-600)' }}>
                      {ord.order_number}
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <div style={{ fontWeight: 700 }}>{ord.customer_name}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{ord.phone}</div>
                    </td>
                    <td style={{ padding: '12px 14px', fontWeight: 800 }}>
                      ₹{Number(ord.total_amount).toFixed(2)}
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <span className="badge badge-pending">{ord.order_status}</span>
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <span className="badge badge-pending">{ord.payment_status}</span>
                    </td>
                    <td style={{ padding: '12px 14px', color: 'var(--text-muted)', fontSize: '0.84rem' }}>
                      {new Date(ord.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
