// frontend/src/pages/customer/AboutUsPage.jsx
import React from 'react';
import { Heart, Sparkles, Gift, Coffee, Star, MapPin } from 'lucide-react';

export default function AboutUsPage() {
  return (
    <div className="about-us-page" style={{ padding: '60px 0 100px' }}>
      <div className="container container-narrow">
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '50px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: 'var(--pink-100)',
              color: 'var(--pink-600)',
              padding: '6px 18px',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.85rem',
              fontWeight: 800,
              marginBottom: '16px'
            }}
          >
            <Sparkles size={16} />
            <span>Our Story</span>
          </div>

          <h1 style={{ fontSize: '2.8rem', color: 'var(--pink-600)', marginBottom: '14px' }}>
            About The Sweet Cup
          </h1>
          <p style={{ fontSize: '1.2rem', color: 'var(--pink-500)', fontWeight: 700 }}>
            Cute things, sweet feelings
          </p>
        </div>

        {/* Story Card */}
        <div
          className="sweet-card"
          style={{
            padding: '48px',
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-xl)',
            marginBottom: '40px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
            <img src="/cup-icon.svg" alt="The Sweet Cup Icon" style={{ width: '48px', height: '48px' }} />
            <h2 style={{ fontSize: '1.6rem', color: 'var(--text-main)', margin: 0 }}>
              Spreading Sweet Moments Through Stationery
            </h2>
          </div>

          <div style={{ fontSize: '1.05rem', lineHeight: 1.8, color: 'var(--text-main)', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <p>
              Welcome to <strong>The Sweet Cup</strong>! We are a boutique Korean stationery and gifting business
              dedicated to bringing you delightfully curated study tools, aesthetic desk companions, and heartwarming gifts.
            </p>

            <p>
              Our concept is inspired by the playful cafe culture of Seoul, where soft pastel colors, cute illustrations,
              and thoughtful organization come together to bring joy to everyday tasks. Whether you're decorating a bullet journal,
              preparing for exams with dual pastel highlighters, or gifting a plush pouch to a cherished friend, we believe that
              even the smallest things can bring the sweetest feelings.
            </p>

            <p>
              Every single product on our shelves is hand-selected with high standards of design, quality, and charm.
              From smooth 0.5mm gel pens to foil-accented sakura washi tapes, our items are crafted to make your desk
              a sanctuary of peace and inspiration.
            </p>
          </div>
        </div>

        {/* Core Values */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '24px',
            marginBottom: '40px'
          }}
        >
          <div className="sweet-card" style={{ padding: '28px', textAlign: 'center', backgroundColor: '#FFFFFF' }}>
            <div style={{ width: '56px', height: '56px', backgroundColor: 'var(--pink-100)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <Heart size={26} color="#EC407A" />
            </div>
            <h3 style={{ fontSize: '1.2rem', color: 'var(--pink-600)', marginBottom: '8px' }}>Curated with Love</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.5 }}>
              Only items that spark joy and bring an authentic aesthetic make it to our collection.
            </p>
          </div>

          <div className="sweet-card" style={{ padding: '28px', textAlign: 'center', backgroundColor: '#FFFFFF' }}>
            <div style={{ width: '56px', height: '56px', backgroundColor: 'var(--pink-100)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <Sparkles size={26} color="#EC407A" />
            </div>
            <h3 style={{ fontSize: '1.2rem', color: 'var(--pink-600)', marginBottom: '8px' }}>Authentic Korean Aesthetic</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.5 }}>
              Trendy designs straight from the creative stationery hubs of Korea.
            </p>
          </div>

          <div className="sweet-card" style={{ padding: '28px', textAlign: 'center', backgroundColor: '#FFFFFF' }}>
            <div style={{ width: '56px', height: '56px', backgroundColor: 'var(--pink-100)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <Gift size={26} color="#EC407A" />
            </div>
            <h3 style={{ fontSize: '1.2rem', color: 'var(--pink-600)', marginBottom: '8px' }}>Gift-Ready Packaging</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.5 }}>
              Each order is thoughtfully packed in pink aesthetic wrap with free cute stickers.
            </p>
          </div>
        </div>

        {/* Physical Store Location */}
        <div
          className="sweet-card"
          style={{
            padding: '36px',
            backgroundColor: 'var(--pink-50)',
            border: '1.5px solid var(--border-color)',
            textAlign: 'center'
          }}
        >
          <MapPin size={32} color="#EC407A" style={{ margin: '0 auto 12px' }} />
          <h3 style={{ fontSize: '1.3rem', color: 'var(--pink-600)', marginBottom: '8px' }}>
            Visit Us in Person!
          </h3>
          <p style={{ color: 'var(--text-main)', fontSize: '1rem', fontWeight: 600, marginBottom: '6px' }}>
            Mama’s Joint Road, 5th Main, 3rd Cross, beside Malnad Cafe.
          </p>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Call us at <strong>9480078655</strong> or write to{' '}
            <strong>thesweetcup3@gmail.com</strong>
          </p>
        </div>
      </div>
    </div>
  );
}
