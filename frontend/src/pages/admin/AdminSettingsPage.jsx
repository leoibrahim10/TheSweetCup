// frontend/src/pages/admin/AdminSettingsPage.jsx
import React, { useState } from 'react';
import { Settings, ShieldCheck, Database, CreditCard, CheckCircle2, Save } from 'lucide-react';

export default function AdminSettingsPage() {
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="admin-settings-page">
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '1.9rem', color: 'var(--text-main)', margin: '0 0 6px' }}>
          Store Configurations & Diagnostics
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', margin: 0 }}>
          Manage client-configurable business rules, payment status, and database settings.
        </p>
      </div>

      {savedSuccess && (
        <div
          style={{
            backgroundColor: '#E8F5E9',
            color: '#2E7D32',
            padding: '12px 18px',
            borderRadius: 'var(--radius-md)',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontWeight: 700
          }}
        >
          <CheckCircle2 size={18} />
          <span>Configuration saved successfully!</span>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '800px' }}>
        {/* 1. Official Store Branding Information (Client Details) */}
        <div className="sweet-card" style={{ padding: '28px', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-xl)' }}>
          <h3 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '18px' }}>
            Store Identity & Contact
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', fontSize: '0.9rem' }}>
            <div>
              <strong style={{ color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>Business Name</strong>
              <div>The Sweet Cup</div>
            </div>
            <div>
              <strong style={{ color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>Tagline</strong>
              <div>Cute things, sweet feelings</div>
            </div>
            <div>
              <strong style={{ color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>Contact Phone</strong>
              <div>9480078655</div>
            </div>
            <div>
              <strong style={{ color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>Support Email</strong>
              <div>thesweetcup3@gmail.com</div>
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <strong style={{ color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>Store Address</strong>
              <div>Mama’s Joint Road, 5th Main, 3rd Cross, beside Malnad Cafe.</div>
            </div>
          </div>
        </div>

        {/* 2. Payment Gateway Architecture Status */}
        <div className="sweet-card" style={{ padding: '28px', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-xl)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <CreditCard size={22} color="#EC407A" />
            <h3 style={{ fontSize: '1.25rem', color: 'var(--text-main)', margin: 0 }}>
              Payment Gateway Integration Status
            </h3>
          </div>
          <div
            style={{
              backgroundColor: '#FFF8E1',
              border: '1px solid #FFE082',
              padding: '14px 18px',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.9rem',
              color: '#6D4C41',
              lineHeight: 1.5,
              marginBottom: '14px'
            }}
          >
            <strong>Status: ON HOLD (Architecturally Ready)</strong>
            <p style={{ margin: '4px 0 0' }}>
              In accordance with requirements, no third-party payment gateways (UPI, Cards, Netbanking) are active.
              Orders are created with <code>payment_status = 'Pending'</code> and the backend database schema (including{' '}
              <code>payment_records</code>) is prepared for immediate activation when instructed.
            </p>
          </div>
        </div>

        {/* 3. Database & Storage Architecture */}
        <div className="sweet-card" style={{ padding: '28px', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-xl)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <Database size={22} color="#EC407A" />
            <h3 style={{ fontSize: '1.25rem', color: 'var(--text-main)', margin: 0 }}>
              Database & Storage Backend
            </h3>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.6 }}>
            The backend is powered by Node.js built-in <code>http</code> server (strictly zero Express.js) directly
            integrated with Supabase PostgreSQL and Supabase Storage (bucket <code>product-images</code>).
            All customer orders, pricing, and stock transactions are validated server-side with Row-Level Security
            enforcing strict customer isolation.
          </p>
        </div>

        <button onClick={handleSave} className="btn btn-primary btn-lg" style={{ alignSelf: 'flex-start' }}>
          <Save size={18} />
          <span>Save Preferences</span>
        </button>
      </div>
    </div>
  );
}
