// frontend/src/layouts/AdminLayout.jsx
import React, { useState, useEffect, useRef } from 'react';
import { NavLink, Outlet, useNavigate, useLocation, Link, Navigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Layers,
  ShoppingBag,
  TrendingUp,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Bell,
  Receipt
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { getStockStatus } from '../utils/stockStatus';

export default function AdminLayout() {
  const { user, isAdmin, loading, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [alerts, setAlerts] = useState({
    out_of_stock: [],
    critical_low: [],
    low_stock: [],
    total_alerts: 0
  });
  const [alertsOpen, setAlertsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    setAlertsOpen(false);
    if (!isAdmin) return;

    let active = true;
    api
      .getStockAlerts()
      .then((res) => {
        if (active && res) {
          setAlerts({
            out_of_stock: res.out_of_stock || [],
            critical_low: res.critical_low || [],
            low_stock: res.low_stock || [],
            total_alerts: res.total_alerts || 0
          });
        }
      })
      .catch((err) => {
        console.error('Failed to load stock alerts:', err);
      });

    return () => {
      active = false;
    };
  }, [isAdmin, location.pathname]);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setAlertsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#FDF7F9' }}>
        <span style={{ color: 'var(--pink-600)', fontWeight: 700 }}>Verifying administrator session...</span>
      </div>
    );
  }

  // Protected route check
  if (!isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const navItems = [
    { name: 'Overview', path: '/admin', icon: LayoutDashboard, end: true },
    { name: 'Inventory', path: '/admin/inventory', icon: Package },
    { name: 'Categories', path: '/admin/categories', icon: Layers },
    { name: 'Orders', path: '/admin/orders', icon: ShoppingBag },
    { name: 'Billing', path: '/admin/billing', icon: Receipt },
    { name: 'Sales Analytics', path: '/admin/analytics', icon: TrendingUp },
    { name: 'Settings', path: '/admin/settings', icon: Settings }
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#FDF7F9' }}>
      {/* Sidebar for Desktop & Mobile Drawer */}
      <aside
        style={{
          width: '260px',
          backgroundColor: '#FFFFFF',
          borderRight: '1px solid var(--border-color)',
          display: 'flex',
          flexDirection: 'column',
          position: 'fixed',
          top: 0,
          bottom: 0,
          left: 0,
          zIndex: 150,
          transform: sidebarOpen ? 'translateX(0)' : undefined,
          transition: 'transform 0.3s ease'
        }}
        className="admin-sidebar"
      >
        {/* Sidebar Brand Header */}
        <div
          style={{
            padding: '24px 20px',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <Link to="/admin" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <img src="/cup-icon.svg" alt="The Sweet Cup" style={{ width: '36px', height: '36px' }} />
            <div>
              <h2 style={{ fontSize: '1.15rem', color: 'var(--pink-600)', margin: 0, fontWeight: 800 }}>
                The Sweet Cup
              </h2>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                Admin Portal
              </span>
            </div>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="mobile-close-btn"
            style={{ display: 'none', background: 'none', border: 'none', color: 'var(--text-muted)' }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation Links */}
        <nav style={{ padding: '20px 14px', flexGrow: 1, overflowY: 'auto' }}>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {navItems.map((item) => {
              const IconComp = item.icon;
              return (
                <li key={item.path}>
                  <NavLink
                    to={item.path}
                    end={item.end}
                    onClick={() => setSidebarOpen(false)}
                    style={({ isActive }) => ({
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '11px 16px',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '0.92rem',
                      fontWeight: 700,
                      color: isActive ? 'var(--pink-600)' : 'var(--text-main)',
                      backgroundColor: isActive ? 'var(--pink-100)' : 'transparent',
                      transition: 'all 0.2s ease'
                    })}
                  >
                    <IconComp size={18} />
                    <span>{item.name}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Sidebar Footer: Storefront Link & Logout */}
        <div
          style={{
            padding: '16px 14px',
            borderTop: '1px solid var(--border-color)',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px'
          }}
        >
          <Link
            to="/"
            target="_blank"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 14px',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-muted)',
              fontSize: '0.86rem',
              fontWeight: 700,
              backgroundColor: 'var(--pink-50)'
            }}
          >
            <span>Customer Website</span>
            <ExternalLink size={15} />
          </Link>

          <button
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '10px 14px',
              borderRadius: 'var(--radius-sm)',
              color: '#D32F2F',
              fontSize: '0.86rem',
              fontWeight: 700,
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              width: '100%'
            }}
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div
        style={{
          flexGrow: 1,
          marginLeft: '260px',
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0
        }}
        className="admin-main-container"
      >
        {/* Top Navbar */}
        <header
          style={{
            height: '66px',
            backgroundColor: '#FFFFFF',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 30px',
            position: 'sticky',
            top: 0,
            zIndex: 90
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="admin-menu-btn"
              style={{
                display: 'none',
                background: 'none',
                border: 'none',
                padding: '6px',
                color: 'var(--pink-600)'
              }}
            >
              <Menu size={24} />
            </button>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              Live Store Mode: <strong>The Sweet Cup</strong> (Mama’s Joint Road)
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {/* Stock Notification Bell */}
            <div ref={dropdownRef} style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => setAlertsOpen((prev) => !prev)}
                aria-label="Stock Alerts"
                style={{
                  position: 'relative',
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  border: '1px solid var(--border-color)',
                  backgroundColor: alertsOpen ? 'var(--pink-100)' : 'var(--pink-50)',
                  color: 'var(--pink-600)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <Bell size={19} />
                {alerts.total_alerts > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      top: '-4px',
                      right: '-4px',
                      minWidth: '18px',
                      height: '18px',
                      padding: '0 5px',
                      borderRadius: 'var(--radius-full)',
                      backgroundColor: '#E53935',
                      color: '#FFFFFF',
                      fontSize: '0.7rem',
                      fontWeight: 800,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '2px solid #FFFFFF'
                    }}
                  >
                    {alerts.total_alerts}
                  </span>
                )}
              </button>

              {alertsOpen && (
                <div
                  className="sweet-card"
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 10px)',
                    right: 0,
                    width: '340px',
                    maxWidth: 'calc(100vw - 32px)',
                    backgroundColor: '#FFFFFF',
                    borderRadius: 'var(--radius-lg)',
                    boxShadow: 'var(--shadow-lg)',
                    border: '1px solid var(--border-color)',
                    zIndex: 200,
                    overflow: 'hidden'
                  }}
                >
                  <div
                    style={{
                      padding: '14px 16px',
                      backgroundColor: 'var(--pink-50)',
                      borderBottom: '1px solid var(--border-color)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}
                  >
                    <strong style={{ color: 'var(--pink-600)', fontSize: '0.92rem' }}>
                      Inventory Stock Alerts
                    </strong>
                    <span className="badge badge-pink" style={{ fontSize: '0.7rem' }}>
                      {alerts.total_alerts} {alerts.total_alerts === 1 ? 'Alert' : 'Alerts'}
                    </span>
                  </div>

                  <div style={{ maxHeight: '340px', overflowY: 'auto' }}>
                    {alerts.total_alerts === 0 ? (
                      <div
                        style={{
                          padding: '28px 18px',
                          textAlign: 'center',
                          color: '#2E7D32',
                          fontSize: '0.9rem',
                          fontWeight: 700
                        }}
                      >
                        All products are well stocked!
                      </div>
                    ) : (
                      [
                        ...(alerts.out_of_stock || []),
                        ...(alerts.critical_low || []),
                        ...(alerts.low_stock || [])
                      ].map((item) => {
                        const status = getStockStatus(item.quantity);
                        return (
                          <div
                            key={item.id}
                            style={{
                              padding: '12px 16px',
                              borderBottom: '1px solid var(--border-color)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '10px'
                            }}
                          >
                            <div style={{ minWidth: 0, flexGrow: 1 }}>
                              <div
                                style={{
                                  fontSize: '0.74rem',
                                  fontWeight: 800,
                                  color: 'var(--pink-600)'
                                }}
                              >
                                {item.item_id}
                              </div>
                              <div
                                style={{
                                  fontSize: '0.88rem',
                                  fontWeight: 700,
                                  color: 'var(--text-main)',
                                  whiteSpace: 'nowrap',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis'
                                }}
                                title={item.name}
                              >
                                {item.name}
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                                <span
                                  className={status.className}
                                  style={{ ...status.style, fontSize: '0.68rem', padding: '2px 8px' }}
                                >
                                  {status.label}
                                </span>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                                  Qty: {item.quantity}
                                </span>
                              </div>
                            </div>

                            <Link
                              to="/admin/inventory"
                              onClick={() => setAlertsOpen(false)}
                              className="btn btn-outline btn-sm"
                              style={{ padding: '6px 10px', fontSize: '0.76rem', flexShrink: 0 }}
                            >
                              Restock
                            </Link>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            <div
              style={{
                backgroundColor: 'var(--pink-50)',
                color: 'var(--pink-600)',
                padding: '6px 14px',
                borderRadius: 'var(--radius-full)',
                fontSize: '0.82rem',
                fontWeight: 800
              }}
            >
              {user?.full_name || 'Admin'}
            </div>
          </div>
        </header>

        {/* Routed Sub-page View */}
        <main style={{ padding: '30px', flexGrow: 1 }}>
          <Outlet />
        </main>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .admin-sidebar {
            transform: translateX(-100%);
          }
          .admin-main-container {
            margin-left: 0 !important;
          }
          .admin-menu-btn {
            display: block !important;
          }
          .mobile-close-btn {
            display: block !important;
          }
        }
      `}</style>
    </div>
  );
}
