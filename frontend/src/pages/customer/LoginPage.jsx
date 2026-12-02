// frontend/src/pages/customer/LoginPage.jsx
import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link, Navigate } from 'react-router-dom';
import { Mail, Lock, User, Phone, AlertCircle, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import SweetCupWordmark from '../../components/common/SweetCupWordmark';
import { api } from '../../services/api';

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const redirectPath = searchParams.get('redirect') || '/';
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';

  const [mode, setMode] = useState(initialMode); // 'login', 'register', or 'forgot'
  const { login, register, isLoggedIn } = useAuth();
  const navigate = useNavigate();

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [regFullName, setRegFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // If already logged in, redirect cleanly
  if (isLoggedIn) {
    return <Navigate to={redirectPath} replace />;
  }

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) {
      setError('Please enter your email and password.');
      return;
    }
    setLoading(true);
    setError('');

    try {
      await login(loginEmail, loginPassword);
      navigate(redirectPath);
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!regFullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!regEmail || !regEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!regPassword || regPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await register(regEmail, regPassword, regFullName, regPhone);
      navigate(redirectPath);
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    if (!forgotEmail || !forgotEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    setError('');
    setForgotSuccess('');

    try {
      const redirectTo = `${window.location.origin}/reset-password`;
      const res = await api.forgotPassword(forgotEmail.trim(), redirectTo);
      setForgotSuccess(
        res?.message || 'If an account exists with this email, a password reset link has been sent.'
      );
    } catch (err) {
      setError(err.message || 'Could not send reset link. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '80vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '50px 20px',
        background: 'linear-gradient(180deg, #FFF0F5 0%, #FFFFFF 100%)'
      }}
    >
      <div
        className="sweet-card"
        style={{
          width: '100%',
          maxWidth: '460px',
          padding: '40px 36px',
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-xl)',
          boxShadow: 'var(--shadow-lg)'
        }}
      >
        {/* Brand Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            marginBottom: '26px'
          }}
        >
          <img
            src="/cup-mascot.png"
            alt=""
            style={{ width: '68px', height: '68px', objectFit: 'contain', flexShrink: 0 }}
          />
          <SweetCupWordmark size="footer" showTagline />
        </div>

        {/* Tab Switcher */}
        {mode !== 'forgot' && (
          <div
            style={{
              display: 'flex',
              backgroundColor: 'var(--pink-50)',
              borderRadius: 'var(--radius-full)',
              padding: '4px',
              marginBottom: '26px'
            }}
          >
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              style={{
                flex: 1,
                padding: '10px 16px',
                borderRadius: 'var(--radius-full)',
                fontWeight: 800,
                fontSize: '0.9rem',
                backgroundColor: mode === 'login' ? 'var(--white)' : 'transparent',
                color: mode === 'login' ? 'var(--pink-600)' : 'var(--text-muted)',
                boxShadow: mode === 'login' ? 'var(--shadow-sm)' : 'none'
              }}
            >
              Customer Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              style={{
                flex: 1,
                padding: '10px 16px',
                borderRadius: 'var(--radius-full)',
                fontWeight: 800,
                fontSize: '0.9rem',
                backgroundColor: mode === 'register' ? 'var(--white)' : 'transparent',
                color: mode === 'register' ? 'var(--pink-600)' : 'var(--text-muted)',
                boxShadow: mode === 'register' ? 'var(--shadow-sm)' : 'none'
              }}
            >
              Create Account
            </button>
          </div>
        )}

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
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        {forgotSuccess && (
          <div
            style={{
              backgroundColor: '#E8F5E9',
              color: '#2E7D32',
              padding: '14px 16px',
              borderRadius: 'var(--radius-md)',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              fontSize: '0.88rem',
              fontWeight: 700
            }}
          >
            <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
            <span>{forgotSuccess}</span>
          </div>
        )}

        {/* LOGIN FORM */}
        {mode === 'login' && (
          <form onSubmit={handleLoginSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address *</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="form-input"
                  style={{ paddingLeft: '38px' }}
                  required
                />
                <Mail size={18} color="#EC407A" style={{ position: 'absolute', left: '12px', top: '14px' }} />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '12px' }}>
              <label className="form-label">Password *</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="form-input"
                  style={{ paddingLeft: '38px' }}
                  required
                />
                <Lock size={18} color="#EC407A" style={{ position: 'absolute', left: '12px', top: '14px' }} />
              </div>
            </div>

            <div style={{ textAlign: 'right', marginBottom: '22px' }}>
              <button
                type="button"
                onClick={() => {
                  setMode('forgot');
                  setForgotEmail(loginEmail);
                  setError('');
                  setForgotSuccess('');
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--pink-600)',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-lg"
              style={{ width: '100%', padding: '14px', fontSize: '1rem' }}
            >
              <span>{loading ? 'Signing In...' : 'Sign In to Your Account'}</span>
            </button>
          </form>
        )}

        {/* REGISTER FORM */}
        {mode === 'register' && (
          <form onSubmit={handleRegisterSubmit}>
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  value={regFullName}
                  onChange={(e) => setRegFullName(e.target.value)}
                  placeholder="e.g. Diya Sharma"
                  className="form-input"
                  style={{ paddingLeft: '38px' }}
                  required
                />
                <User size={18} color="#EC407A" style={{ position: 'absolute', left: '12px', top: '14px' }} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Email Address *</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="form-input"
                  style={{ paddingLeft: '38px' }}
                  required
                />
                <Mail size={18} color="#EC407A" style={{ position: 'absolute', left: '12px', top: '14px' }} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Phone Number (Optional)</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="tel"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="form-input"
                  style={{ paddingLeft: '38px' }}
                  maxLength={14}
                />
                <Phone size={18} color="#EC407A" style={{ position: 'absolute', left: '12px', top: '14px' }} />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '26px' }}>
              <label className="form-label">Password * (Min 6 characters)</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="••••••••"
                  className="form-input"
                  style={{ paddingLeft: '38px' }}
                  minLength={6}
                  required
                />
                <Lock size={18} color="#EC407A" style={{ position: 'absolute', left: '12px', top: '14px' }} />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-lg"
              style={{ width: '100%', padding: '14px', fontSize: '1rem' }}
            >
              <span>{loading ? 'Creating Account...' : 'Register Customer Account'}</span>
            </button>
          </form>
        )}

        {/* FORGOT PASSWORD FORM */}
        {mode === 'forgot' && (
          <form onSubmit={handleForgotSubmit}>
            <h2 style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '8px', textAlign: 'center' }}>
              Reset Your Password
            </h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '20px', textAlign: 'center' }}>
              Enter your registered email address and we’ll send you a password reset link.
            </p>

            <div className="form-group" style={{ marginBottom: '22px' }}>
              <label className="form-label">Email Address *</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="form-input"
                  style={{ paddingLeft: '38px' }}
                  required
                />
                <Mail size={18} color="#EC407A" style={{ position: 'absolute', left: '12px', top: '14px' }} />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-lg"
              style={{ width: '100%', padding: '14px', fontSize: '1rem', marginBottom: '12px' }}
            >
              <span>{loading ? 'Sending Link...' : 'Send Password Reset Link'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
                setForgotSuccess('');
              }}
              className="btn btn-secondary"
              style={{ width: '100%' }}
            >
              Back to Sign In
            </button>
          </form>
        )}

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
            <span>Return to Storefront</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
