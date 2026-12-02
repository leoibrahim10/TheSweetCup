// frontend/src/components/common/Footer.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Heart, Sparkles, Clock, ShieldAlert } from 'lucide-react';
import SweetCupWordmark, { SweetCupInline } from './SweetCupWordmark';
import { useAuth } from '../../context/AuthContext';

export default function Footer() {
  const { isLoggedIn, isAdmin } = useAuth();
  return (
    <footer
      style={{
        backgroundColor: '#FFFFFF',
        borderTop: '1px solid var(--border-color)',
        padding: '60px 0 30px',
        marginTop: '80px',
        position: 'relative'
      }}
    >
      <div className="container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '40px',
            marginBottom: '40px'
          }}
        >
          {/* Brand Info */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
              <img
                src="/cup-mascot.png"
                alt=""
                style={{ width: '58px', height: '58px', objectFit: 'contain', flexShrink: 0 }}
              />
              <SweetCupWordmark size="footer" showTagline />
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginBottom: '14px', lineHeight: 1.6 }}>
              Cute things, sweet feelings. Your favorite Korean aesthetic stationery, journaling supplies, plushies, and gift shop in town!
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--pink-500)', fontSize: '0.85rem', fontWeight: 700 }}>
              <Sparkles size={16} />
              <span>100% Kawaii Handpicked Goods</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 style={{ fontSize: '1.1rem', color: 'var(--text-main)', marginBottom: '18px' }}>Explore Shop</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.92rem' }}>
              <li>
                <Link to="/" style={{ color: 'var(--text-muted)' }} onMouseEnter={(e) => (e.target.style.color = '#EC407A')} onMouseLeave={(e) => (e.target.style.color = '#7A656F')}>
                  Home
                </Link>
              </li>
              <li>
                <Link to="/categories" style={{ color: 'var(--text-muted)' }} onMouseEnter={(e) => (e.target.style.color = '#EC407A')} onMouseLeave={(e) => (e.target.style.color = '#7A656F')}>
                  All Categories
                </Link>
              </li>
              <li>
                <Link to="/products" style={{ color: 'var(--text-muted)' }} onMouseEnter={(e) => (e.target.style.color = '#EC407A')} onMouseLeave={(e) => (e.target.style.color = '#7A656F')}>
                  New Arrivals & Best Sellers
                </Link>
              </li>
              <li>
                <Link to="/about" style={{ color: 'var(--text-muted)' }} onMouseEnter={(e) => (e.target.style.color = '#EC407A')} onMouseLeave={(e) => (e.target.style.color = '#7A656F')}>
                  About Our Boutique
                </Link>
              </li>
              <li>
                <Link to="/contact" style={{ color: 'var(--text-muted)' }} onMouseEnter={(e) => (e.target.style.color = '#EC407A')} onMouseLeave={(e) => (e.target.style.color = '#7A656F')}>
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies */}
          <div>
            <h4 style={{ fontSize: '1.1rem', color: 'var(--text-main)', marginBottom: '18px' }}>Store Policies</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.92rem' }}>
              <li>
                <Link to="/policy/privacy" style={{ color: 'var(--text-muted)' }} onMouseEnter={(e) => (e.target.style.color = '#EC407A')} onMouseLeave={(e) => (e.target.style.color = '#7A656F')}>
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/policy/terms" style={{ color: 'var(--text-muted)' }} onMouseEnter={(e) => (e.target.style.color = '#EC407A')} onMouseLeave={(e) => (e.target.style.color = '#7A656F')}>
                  Terms and Conditions
                </Link>
              </li>
              <li>
                <Link to="/policy/shipping" style={{ color: 'var(--text-muted)' }} onMouseEnter={(e) => (e.target.style.color = '#EC407A')} onMouseLeave={(e) => (e.target.style.color = '#7A656F')}>
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link to="/policy/returns" style={{ color: 'var(--text-muted)' }} onMouseEnter={(e) => (e.target.style.color = '#EC407A')} onMouseLeave={(e) => (e.target.style.color = '#7A656F')}>
                  Return and Refund Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Business Contact Information (Strict Client Details) */}
          <div>
            <h4 style={{ fontSize: '1.1rem', color: 'var(--text-main)', marginBottom: '18px' }}>Store Location & Info</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                <MapPin size={18} color="#EC407A" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>Mama’s Joint Road, 5th Main, 3rd Cross, beside Malnad Cafe.</span>
              </div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <Phone size={18} color="#EC407A" style={{ flexShrink: 0 }} />
                <a href="tel:9480078655" style={{ color: 'inherit' }}>
                  9480078655
                </a>
              </div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <Mail size={18} color="#EC407A" style={{ flexShrink: 0 }} />
                <a href="mailto:thesweetcup3@gmail.com" style={{ color: 'inherit' }}>
                  thesweetcup3@gmail.com
                </a>
              </div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <Clock size={18} color="#EC407A" style={{ flexShrink: 0 }} />
                <span>Mon - Sun: 10:00 AM - 9:00 PM</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div
          style={{
            borderTop: '1px solid var(--border-color)',
            paddingTop: '24px',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '16px',
            fontSize: '0.84rem',
            color: 'var(--text-muted)'
          }}
        >
          <div>
            © {new Date().getFullYear()} <SweetCupInline />. All rights reserved.
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span>Crafted with</span>
            <Heart size={14} color="#EC407A" fill="#EC407A" />
            <span>for stationery lovers</span>
          </div>
          {(!isLoggedIn || isAdmin) && (
            <div>
              <Link to={isAdmin ? '/admin' : '/admin/login'} style={{ color: 'var(--pink-400)', fontWeight: 600 }}>
                {isAdmin ? 'Admin Dashboard' : 'Admin Portal'}
              </Link>
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
