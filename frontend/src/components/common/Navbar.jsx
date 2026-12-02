// frontend/src/components/common/Navbar.jsx
import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShoppingBag, ShieldCheck, Search, Menu, X, User, LogOut, Package } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import SweetCupWordmark, { SweetCupInline } from './SweetCupWordmark';

export default function Navbar() {
  const { cartCount, setIsCartOpen } = useCart();
  const { user, isLoggedIn, isAdmin, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setMobileMenuOpen(false);
    }
  };

  return (
    <>
      {/* Top Announcement Bar */}
      <div className="announcement-bar">
        <span>
          ✨ Welcome to <SweetCupInline light /> • Cute things, sweet feelings • Free Korean sticker with every order! 💖
        </span>
      </div>

      {/* Main Navbar */}
      <header className="navbar">
        <div className="container nav-container">
          {/* Brand */}
          <Link to="/" className="nav-brand" onClick={() => setMobileMenuOpen(false)} aria-label="The Sweet Cup — Cute things, sweet feelings">
            <img
              src="/cup-mascot.png"
              alt=""
              className="nav-brand-img"
            />
            <SweetCupWordmark size="navbar" showTagline />
          </Link>

          {/* Desktop Nav Links */}
          <ul className="nav-links desktop-only" style={{ display: 'flex' }}>
            <li>
              <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
                Home
              </NavLink>
            </li>
            <li>
              <NavLink to="/categories" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Categories
              </NavLink>
            </li>
            <li>
              <NavLink to="/products" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Shop
              </NavLink>
            </li>
            <li>
              <NavLink to="/about" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                About Us
              </NavLink>
            </li>
            <li>
              <NavLink to="/contact" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Contact Us
              </NavLink>
            </li>
          </ul>

          {/* Actions: Search, Customer Auth, Cart, Admin */}
          <div className="nav-actions">
            {/* Quick Search */}
            <form onSubmit={handleSearchSubmit} className="search-form-nav desktop-only" style={{ display: 'flex', alignItems: 'center', position: 'relative' }}>
              <input
                type="text"
                placeholder="Search stationery..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  padding: '7px 14px 7px 32px',
                  borderRadius: '9999px',
                  border: '1.5px solid var(--border-color)',
                  fontSize: '0.86rem',
                  outline: 'none',
                  backgroundColor: 'var(--pink-50)',
                  width: '160px',
                  transition: 'width 0.2s, border-color 0.2s'
                }}
                onFocus={(e) => (e.target.style.width = '210px')}
                onBlur={(e) => (e.target.style.width = '160px')}
              />
              <Search size={15} color="#EC407A" style={{ position: 'absolute', left: '10px' }} />
            </form>

            {/* Customer Account Button */}
            {isLoggedIn ? (
              <div className="desktop-only" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Link
                  to="/my-orders"
                  className="btn btn-outline btn-sm"
                  title="View My Orders"
                >
                  <Package size={15} />
                  <span>My Orders</span>
                </Link>
                <button
                  onClick={logout}
                  className="btn btn-secondary btn-sm"
                  title="Logout"
                  aria-label="Logout"
                >
                  <LogOut size={15} />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="btn btn-secondary btn-sm desktop-only"
                title="Customer Sign In"
              >
                <User size={15} />
                <span>Sign In</span>
              </Link>
            )}

            {/* Shopping Bag Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="cart-btn"
              title="Shopping Bag"
              aria-label="View Cart"
            >
              <ShoppingBag size={20} />
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </button>

            {/* Admin Portal Shortcut (hidden for logged-in customers) */}
            {(!isLoggedIn || isAdmin) && (
              <Link
                to={isAdmin ? '/admin' : '/admin/login'}
                className="btn btn-outline btn-sm desktop-only"
                title="Admin Portal"
              >
                <ShieldCheck size={16} />
                <span>{isAdmin ? 'Dashboard' : 'Admin'}</span>
              </Link>
            )}

            {/* Mobile Menu Toggle */}
            <button
              className="mobile-toggle-btn mobile-only"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Navigation Menu"
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--pink-600)',
                padding: '6px',
                display: 'none'
              }}
            >
              {mobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div
            className="mobile-menu"
            style={{
              padding: '16px 20px 24px',
              backgroundColor: 'white',
              borderBottom: '1px solid var(--border-color)',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px'
            }}
          >
            <form onSubmit={handleSearchSubmit} style={{ display: 'flex', position: 'relative' }}>
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px 9px 34px',
                  borderRadius: '12px',
                  border: '1.5px solid var(--border-color)',
                  backgroundColor: 'var(--pink-50)'
                }}
              />
              <Search size={16} color="#EC407A" style={{ position: 'absolute', left: '10px', top: '12px' }} />
            </form>

            <NavLink to="/" className="nav-link" onClick={() => setMobileMenuOpen(false)}>
              Home
            </NavLink>
            <NavLink to="/categories" className="nav-link" onClick={() => setMobileMenuOpen(false)}>
              Categories
            </NavLink>
            <NavLink to="/products" className="nav-link" onClick={() => setMobileMenuOpen(false)}>
              All Products
            </NavLink>
            <NavLink to="/about" className="nav-link" onClick={() => setMobileMenuOpen(false)}>
              About Us
            </NavLink>
            <NavLink to="/contact" className="nav-link" onClick={() => setMobileMenuOpen(false)}>
              Contact Us
            </NavLink>

            <div style={{ paddingTop: '10px', borderTop: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {isLoggedIn ? (
                <>
                  <Link
                    to="/my-orders"
                    className="btn btn-primary btn-sm"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Package size={16} />
                    <span>My Orders</span>
                  </Link>
                  <button
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                    className="btn btn-secondary btn-sm"
                  >
                    <LogOut size={16} />
                    <span>Logout</span>
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  className="btn btn-primary btn-sm"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <User size={16} />
                  <span>Customer Sign In / Register</span>
                </Link>
              )}

              {(!isLoggedIn || isAdmin) && (
                <Link
                  to={isAdmin ? '/admin' : '/admin/login'}
                  className="btn btn-outline btn-sm"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <ShieldCheck size={16} />
                  <span>{isAdmin ? 'Admin Dashboard' : 'Admin Portal'}</span>
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      <style>{`
        @media (max-width: 868px) {
          .desktop-only { display: none !important; }
          .mobile-only { display: flex !important; }
        }
        @media (max-width: 480px) {
          .nav-container { height: 64px; }
          .nav-brand { gap: 8px; }
          .nav-brand-img { width: 40px; height: 40px; }
          .nav-brand .sweet-cup-wordmark {
            transform: scale(0.86);
            transform-origin: left center;
          }
          .announcement-bar {
            font-size: 0.76rem;
            padding: 7px 12px;
            line-height: 1.4;
          }
        }
      `}</style>
    </>
  );
}
