// frontend/src/pages/admin/AdminLoginPage.jsx
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, Lock, Mail, AlertCircle, ArrowLeft, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AdminLoginPage() {
  const { login, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('thesweetcup3@gmail.com');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // If already logged in, redirect to admin overview
  if (isAdmin) {
    navigate('/admin');
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await login(email, password);
      navigate('/admin');
    } catch (err) {
      setError(err.message || 'Invalid admin credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '85vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 20px',
        background: 'linear-gradient(135deg, #FFF0F5 0%, #FFFFFF 100%)'
      }}
    >
      <div
        className="sweet-card"
        style={{
          width: '100%',
          maxWidth: '440px',
          padding: '40px 36px',
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-xl)',
          boxShadow: 'var(--shadow-lg)'
        }}
      >
        {/* Brand Logo & Header */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <img
            src="/cup-icon.svg"
            alt="The Sweet Cup"
            style={{ width: '56px', height: '56px', margin: '0 auto 12px' }}
          />
          <h1 style={{ fontSize: '1.8rem', color: 'var(--pink-600)', margin: '0 0 6px' }}>
            The Sweet Cup
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 600 }}>
            Administrator Control Center
          </p>
        </div>

        {error && (
          <div
            style={{
              backgroundColor: '#FFEBEE',
              color: '#C62828',
              padding: '12px 16px',
              borderRadius: 'var(--radius-md)',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              fontSize: '0.88rem',
              fontWeight: 700
            }}
          >
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Admin Email</label>
            <div style={{ position: 'relative' }}>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="thesweetcup3@gmail.com"
                className="form-input"
                style={{ paddingLeft: '38px' }}
                required
              />
              <Mail
                size={18}
                color="#EC407A"
                style={{ position: 'absolute', left: '12px', top: '14px' }}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '24px' }}>
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="form-input"
                style={{ paddingLeft: '38px' }}
                required
              />
              <Lock
                size={18}
                color="#EC407A"
                style={{ position: 'absolute', left: '12px', top: '14px' }}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary btn-lg"
            style={{ width: '100%', padding: '14px', fontSize: '1rem' }}
          >
            <ShieldCheck size={18} />
            <span>{loading ? 'Authenticating...' : 'Sign In as Admin'}</span>
          </button>
        </form>

        {/* Quick Testing Helper */}
        <div
          style={{
            marginTop: '24px',
            backgroundColor: 'var(--pink-50)',
            padding: '14px',
            borderRadius: 'var(--radius-md)',
            border: '1px dashed var(--border-color)',
            fontSize: '0.82rem',
            color: 'var(--text-muted)'
          }}
        >
          <strong style={{ color: 'var(--pink-600)', display: 'block', marginBottom: '4px' }}>
            Default Admin Credentials:
          </strong>
          <div>Email: <code>thesweetcup3@gmail.com</code></div>
          <div>Password: <code>admin123</code></div>
        </div>

        <div style={{ textAlign: 'center', marginTop: '24px' }}>
          <Link
            to="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.88rem',
              color: 'var(--text-muted)',
              fontWeight: 600
            }}
          >
            <ArrowLeft size={16} />
            <span>Return to Shopping Storefront</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
