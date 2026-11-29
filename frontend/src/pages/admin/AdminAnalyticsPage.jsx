// frontend/src/pages/admin/AdminAnalyticsPage.jsx
import React, { useEffect, useState } from 'react';
import {
  TrendingUp,
  IndianRupee,
  ShoppingBag,
  Clock,
  CheckCircle2,
  Calendar,
  Award,
  AlertCircle,
  BarChart2
} from 'lucide-react';
import { api } from '../../services/api';

export default function AdminAnalyticsPage() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAnalytics() {
      try {
        const res = await api.getAnalytics();
        if (res?.analytics) setAnalytics(res.analytics);
      } catch (err) {
        console.error('Failed to load analytics:', err);
      } finally {
        setLoading(false);
      }
    }
    loadAnalytics();
  }, []);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 0' }}>
        <span style={{ fontSize: '1.1rem', color: 'var(--pink-600)', fontWeight: 700 }}>
          🌸 Loading real-time sales reports and trends...
        </span>
      </div>
    );
  }

  const overview = analytics?.overview || {};
  const bestSellers = analytics?.best_sellers || [];
  const dailyTrends = analytics?.daily_trends || [];

  // Determine max value for visual scaling of bar chart
  const maxDayRevenue = Math.max(...dailyTrends.map((d) => d.paid_revenue + d.pending_order_value), 100);

  return (
    <div className="admin-analytics-page">
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '1.9rem', color: 'var(--text-main)', margin: '0 0 6px' }}>
          Sales & Revenue Analytics
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', margin: 0 }}>
          Comprehensive financial performance, paid revenue calculations, order trends, and best-selling stationery.
        </p>
      </div>

      {/* CRITICAL FINANCIAL DISTINCTION NOTICE */}
      <div
        style={{
          backgroundColor: '#E8F5E9',
          border: '1.5px solid #A5D6A7',
          borderRadius: 'var(--radius-lg)',
          padding: '20px 24px',
          marginBottom: '32px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
          <CheckCircle2 size={24} color="#2E7D32" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <h3 style={{ fontSize: '1.05rem', color: '#1B5E20', margin: '0 0 4px', fontWeight: 800 }}>
              Payment Distinction: Genuine Paid Revenue vs Pending Online Orders
            </h3>
            <p style={{ margin: 0, color: '#2E7D32', fontSize: '0.92rem', lineHeight: 1.6 }}>
              In accordance with strict client accounting principles, <strong>Paid Revenue</strong> is calculated
              exclusively from genuinely completed in-store POS transactions. Because online payment integration is
              currently on hold, online customer orders remain strictly categorized as{' '}
              <strong>Pending Order Value</strong> and are never prematurely tallied as realized revenue.
            </p>
          </div>
        </div>
      </div>

      {/* Required Reports Summary Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '20px',
          marginBottom: '36px'
        }}
      >
        <div className="sweet-card" style={{ padding: '24px', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-lg)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)' }}>GENUINE PAID REVENUE</span>
            <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#E8F5E9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <IndianRupee size={18} color="#2E7D32" />
            </div>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#2E7D32' }}>
            ₹{(overview.actual_paid_revenue || 0).toFixed(2)}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            From in-store bills & paid orders
          </div>
        </div>

        <div className="sweet-card" style={{ padding: '24px', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-lg)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)' }}>PENDING PAYMENT VALUE</span>
            <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#FFF3E0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Clock size={18} color="#E65100" />
            </div>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#E65100' }}>
            ₹{(overview.pending_orders_value || 0).toFixed(2)}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Payment integration on hold
          </div>
        </div>

        <div className="sweet-card" style={{ padding: '24px', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-lg)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)' }}>TODAY'S SALES</span>
            <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#E3F2FD', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Calendar size={18} color="#1565C0" />
            </div>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#1565C0' }}>
            ₹{(overview.today_sales || 0).toFixed(2)}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Paid sales today
          </div>
        </div>

        <div className="sweet-card" style={{ padding: '24px', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-lg)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)' }}>WEEKLY SALES</span>
            <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#EDE7F6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <TrendingUp size={18} color="#5E35B1" />
            </div>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#5E35B1' }}>
            ₹{(overview.weekly_sales || 0).toFixed(2)}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Rolling 7-day total
          </div>
        </div>

        <div className="sweet-card" style={{ padding: '24px', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-lg)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)' }}>MONTHLY SALES</span>
            <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#FCE4EC', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <IndianRupee size={18} color="#D81B60" />
            </div>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#D81B60' }}>
            ₹{(overview.monthly_sales || 0).toFixed(2)}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Rolling 30-day total
          </div>
        </div>
      </div>

      {/* Visual Chart: Daily Sales Trends (Last 7 Days) */}
      <div
        className="sweet-card"
        style={{
          padding: '32px',
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-xl)',
          marginBottom: '36px'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h3 style={{ fontSize: '1.3rem', color: 'var(--text-main)', margin: '0 0 4px' }}>
              Daily Sales Trends (Last 7 Days)
            </h3>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-muted)' }}>
              Comparing realized paid revenue with pending customer orders.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '16px', fontSize: '0.82rem', fontWeight: 700 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '12px', height: '12px', backgroundColor: '#4CAF50', borderRadius: '3px' }} />
              <span>Paid Revenue</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '12px', height: '12px', backgroundColor: '#FFB74D', borderRadius: '3px' }} />
              <span>Pending Order Value</span>
            </div>
          </div>
        </div>

        {/* Dynamic CSS/SVG Bar Chart */}
        <div style={{ height: '220px', display: 'flex', alignItems: 'flex-end', gap: '18px', paddingBottom: '24px', borderBottom: '1px solid var(--border-color)' }}>
          {dailyTrends.map((day, idx) => {
            const paidHeight = (day.paid_revenue / maxDayRevenue) * 160;
            const pendingHeight = (day.pending_order_value / maxDayRevenue) * 160;

            return (
              <div
                key={idx}
                style={{
                  flexGrow: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  height: '100%',
                  justifyContent: 'flex-end'
                }}
              >
                <div style={{ display: 'flex', gap: '4px', alignItems: 'flex-end', width: '100%', justifyContent: 'center' }}>
                  {/* Paid Bar */}
                  <div
                    style={{
                      width: '24px',
                      height: `${Math.max(paidHeight, 4)}px`,
                      backgroundColor: '#4CAF50',
                      borderRadius: '4px 4px 0 0',
                      transition: 'height 0.4s ease'
                    }}
                    title={`Paid: ₹${day.paid_revenue.toFixed(2)}`}
                  />
                  {/* Pending Bar */}
                  <div
                    style={{
                      width: '24px',
                      height: `${Math.max(pendingHeight, 4)}px`,
                      backgroundColor: '#FFB74D',
                      borderRadius: '4px 4px 0 0',
                      transition: 'height 0.4s ease'
                    }}
                    title={`Pending: ₹${day.pending_order_value.toFixed(2)}`}
                  />
                </div>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginTop: '8px' }}>
                  {day.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Best-Selling Products Leaderboard */}
      <div
        className="sweet-card"
        style={{
          padding: '32px',
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-xl)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
          <Award size={24} color="#EC407A" />
          <h3 style={{ fontSize: '1.3rem', color: 'var(--text-main)', margin: 0 }}>
            Best-Selling Products Leaderboard
          </h3>
        </div>

        {bestSellers.length === 0 ? (
          <div style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)' }}>
            No sales data recorded yet.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--pink-50)', color: 'var(--text-muted)', borderBottom: '2px solid var(--border-color)' }}>
                  <th style={{ padding: '12px 16px' }}>Rank</th>
                  <th style={{ padding: '12px 16px' }}>Product</th>
                  <th style={{ padding: '12px 16px' }}>Item ID</th>
                  <th style={{ padding: '12px 16px' }}>Units Sold</th>
                  <th style={{ padding: '12px 16px' }}>Total Sales Value</th>
                </tr>
              </thead>
              <tbody>
                {bestSellers.map((prod, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '12px 16px', fontWeight: 800, color: 'var(--pink-600)' }}>
                      #{idx + 1}
                    </td>
                    <td style={{ padding: '12px 16px', fontWeight: 700 }}>
                      {prod.name}
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>
                      {prod.item_id}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span className="badge badge-in-stock">{prod.units_sold} units</span>
                    </td>
                    <td style={{ padding: '12px 16px', fontWeight: 800, color: 'var(--text-main)' }}>
                      ₹{Number(prod.total_revenue).toFixed(2)}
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
