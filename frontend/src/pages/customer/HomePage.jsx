// frontend/src/pages/customer/HomePage.jsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ShoppingBag, ArrowRight, Gift, Star, MapPin, Phone, Mail, Heart, PackageOpen } from 'lucide-react';
import { api } from '../../services/api';
import ProductCard from '../../components/common/ProductCard';
import CategoryCard from '../../components/common/CategoryCard';
import SweetCupWordmark, { SweetCupInline } from '../../components/common/SweetCupWordmark';
import StorefrontIllustration from '../../components/common/StorefrontIllustration';

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadHomeData() {
      try {
        const [catRes, prodRes] = await Promise.all([
          api.getCategories().catch(() => ({ categories: [] })),
          api.getProducts().catch(() => ({ products: [] }))
        ]);

        if (catRes?.categories) {
          const sortedCats = [...catRes.categories].sort(
            (a, b) => (Number(a.display_order) || 0) - (Number(b.display_order) || 0)
          );
          setCategories(sortedCats);
        }
        if (prodRes?.products) {
          const prods = prodRes.products;
          setFeaturedProducts(prods.filter((p) => p.is_featured).slice(0, 4));
          setBestSellers(prods.filter((p) => p.is_best_seller).slice(0, 4));
          setNewArrivals(prods.slice(0, 4));
        }
      } catch (err) {
        console.error('Error loading home data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadHomeData();
  }, []);

  return (
    <div className="home-page">
      {/* 1. HERO SECTION */}
      <section
        className="hero-section"
        style={{
          background: 'linear-gradient(180deg, #FFF0F5 0%, #FFFFFF 100%)',
          padding: '44px 0 64px',
          overflow: 'hidden',
          position: 'relative'
        }}
      >
        {/* Decorative Korean Stationery Stickers (non-obstructive, pointer-events: none) */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            overflow: 'hidden',
            zIndex: 0
          }}
        >
          <span style={{ position: 'absolute', top: '24px', left: '4%', fontSize: '1.5rem', opacity: 0.55 }}>🎀</span>
          <span style={{ position: 'absolute', top: '38px', right: '6%', fontSize: '1.4rem', opacity: 0.55 }}>🌸</span>
          <span style={{ position: 'absolute', bottom: '28px', left: '8%', fontSize: '1.3rem', opacity: 0.5 }}>⭐</span>
          <span style={{ position: 'absolute', bottom: '36px', right: '5%', fontSize: '1.4rem', opacity: 0.5 }}>💖</span>
        </div>

        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div
            className="hero-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(300px, 0.82fr) minmax(360px, 1.25fr)',
              gap: '32px',
              alignItems: 'center'
            }}
          >
            {/* Left: Branding & Tagline */}
            <div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  backgroundColor: 'var(--pink-100)',
                  color: 'var(--pink-600)',
                  padding: '6px 16px',
                  borderRadius: 'var(--radius-full)',
                  fontSize: '0.86rem',
                  fontWeight: 800,
                  marginBottom: '18px'
                }}
              >
                <Sparkles size={16} />
                <span>Korean Stationery & Aesthetic Gifts</span>
              </div>

              <h1
                aria-label="The Sweet Cup — Cute things, sweet feelings"
                className="hero-wordmark-wrap"
                style={{
                  margin: '0 0 22px',
                  lineHeight: 1.05
                }}
              >
                <SweetCupWordmark size="hero" showTagline />
              </h1>

              <p
                style={{
                  fontSize: 'clamp(0.98rem, 1.4vw, 1.08rem)',
                  color: 'var(--text-muted)',
                  fontWeight: 600,
                  lineHeight: 1.7,
                  marginBottom: '28px',
                  maxWidth: '520px'
                }}
              >
                Welcome to your happy place for Korean pastel highlighters, fluffy plush pouches,
                undated aesthetic study planners, and boba-themed deco stickers!
              </p>

              <div className="hero-cta-row" style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
                <Link to="/products" className="btn btn-primary btn-lg">
                  <ShoppingBag size={20} />
                  <span>Shop Now</span>
                </Link>
                <Link to="/categories" className="btn btn-secondary btn-lg">
                  <span>Explore Categories</span>
                  <ArrowRight size={18} />
                </Link>
              </div>

              {/* Trust Badges */}
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '16px 24px',
                  marginTop: '32px',
                  borderTop: '1px solid var(--border-color)',
                  paddingTop: '18px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Gift size={20} color="#EC407A" />
                  <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-main)' }}>
                    Cute Gift Wrapping
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Star size={20} color="#EC407A" fill="#EC407A" />
                  <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-main)' }}>
                    Handpicked Goods
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Crisp Vector Storefront Illustration */}
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', position: 'relative' }}>
              <StorefrontIllustration />
            </div>
          </div>
        </div>
        <style>{`
          @media (max-width: 900px) {
            .hero-section {
              padding: 28px 0 44px !important;
            }
            .hero-grid {
              grid-template-columns: 1fr !important;
              gap: 28px !important;
            }
          }
          @media (max-width: 480px) {
            .hero-cta-row .btn-lg {
              padding: 12px 22px;
              font-size: 0.96rem;
            }
          }
        `}</style>
      </section>

      {/* 2. POPULAR CATEGORIES */}
      <section style={{ padding: '60px 0' }}>
        <div className="container">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              marginBottom: '32px'
            }}
          >
            <div>
              <span style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--pink-500)', textTransform: 'uppercase', letterSpacing: '1px' }}>
                Shop By Collection
              </span>
              <h2 style={{ fontSize: '2rem', color: 'var(--pink-600)', margin: '4px 0 0' }}>
                Popular Categories
              </h2>
            </div>
            {categories.length > 0 && (
              <Link to="/categories" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--pink-600)', fontWeight: 700 }}>
                <span>View All</span>
                <ArrowRight size={16} />
              </Link>
            )}
          </div>

          {categories.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '24px' }}>
              {categories.map((cat) => (
                <CategoryCard key={cat.id} category={cat} />
              ))}
            </div>
          ) : (
            /* Attractive text-based category placeholder */
            <div
              className="sweet-card"
              style={{
                padding: '40px 24px',
                textAlign: 'center',
                backgroundColor: 'var(--white)',
                borderRadius: 'var(--radius-xl)'
              }}
            >
              <Sparkles size={32} color="#EC407A" style={{ margin: '0 auto 12px' }} />
              <h3 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '8px' }}>
                Curating Cute Stationery Collections
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', maxWidth: '520px', margin: '0 auto' }}>
                Our store administrator is organizing our newest collections: Plushies & Pouches, Pastel Pens, Study Planners, and Washi Tapes. Check back shortly!
              </p>
            </div>
          )}
        </div>
      </section>

      {/* 3. FEATURED PRODUCTS SECTION */}
      <section style={{ padding: '40px 0 60px' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '32px' }}>
            <div>
              <span style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--pink-500)', textTransform: 'uppercase', letterSpacing: '1px' }}>
                Catalog Highlights
              </span>
              <h2 style={{ fontSize: '2rem', color: 'var(--pink-600)', margin: '4px 0 0' }}>
                Featured Stationery
              </h2>
            </div>
            {featuredProducts.length > 0 && (
              <Link to="/products" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--pink-600)', fontWeight: 700 }}>
                <span>Explore All</span>
                <ArrowRight size={16} />
              </Link>
            )}
          </div>

          {featuredProducts.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px' }}>
              {featuredProducts.map((prod) => (
                <ProductCard key={prod.id} product={prod} />
              ))}
            </div>
          ) : (
            /* Attractive text-based empty state per client directive */
            <div
              className="sweet-card"
              style={{
                padding: '50px 24px',
                textAlign: 'center',
                backgroundColor: 'var(--white)',
                borderRadius: 'var(--radius-xl)'
              }}
            >
              <PackageOpen size={36} color="#EC407A" style={{ margin: '0 auto 14px' }} />
              <h3 style={{ fontSize: '1.3rem', color: 'var(--text-main)', marginBottom: '8px' }}>
                New Stationery Arrivals Coming Soon!
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.94rem', maxWidth: '560px', margin: '0 auto 20px', lineHeight: 1.6 }}>
                We only showcase verified, real stock uploaded by our team. Our cute Korean study essentials, highlighters, and aesthetic desk organizers will appear here as soon as they are cataloged!
              </p>
              <Link to="/contact" className="btn btn-outline btn-sm">
                <span>Inquire About In-Store Stock</span>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* 4. ABOUT SECTION PREVIEW */}
      <section style={{ padding: '70px 0', backgroundColor: 'var(--bg-pastel)' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '40px', alignItems: 'center' }}>
            <div>
              <span style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--pink-500)', textTransform: 'uppercase', letterSpacing: '1px' }}>
                Our Sweet Story
              </span>
              <h2 style={{ fontSize: '2.2rem', color: '#260C47', margin: '8px 0 16px' }}>
                About <SweetCupInline />
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '1rem', lineHeight: 1.7, marginBottom: '20px' }}>
                <SweetCupInline /> started with a simple belief: little cute things bring the sweetest feelings.
                We bring you curated authentic Korean stationery, dreamy journaling accessories, pastel pens,
                and heartwarming gifts designed to brighten your study sessions and work desks.
              </p>
              <Link to="/about" className="btn btn-primary">
                <span>Read Our Full Story</span>
                <ArrowRight size={16} />
              </Link>
            </div>

            {/* Store Information Card */}
            <div className="sweet-card" style={{ padding: '32px', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-xl)' }}>
              <h3 style={{ fontSize: '1.3rem', color: 'var(--pink-600)', marginBottom: '16px' }}>
                Visit Our Physical Boutique
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', color: 'var(--text-muted)' }}>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <MapPin size={20} color="#EC407A" style={{ flexShrink: 0 }} />
                  <div>
                    <strong style={{ color: 'var(--text-main)', display: 'block' }}>Address</strong>
                    <span>Mama’s Joint Road, 5th Main, 3rd Cross, beside Malnad Cafe.</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <Phone size={20} color="#EC407A" style={{ flexShrink: 0 }} />
                  <div>
                    <strong style={{ color: 'var(--text-main)', display: 'block' }}>Phone</strong>
                    <a href="tel:9480078655" style={{ color: 'var(--pink-600)', fontWeight: 700 }}>
                      9480078655
                    </a>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <Mail size={20} color="#EC407A" style={{ flexShrink: 0 }} />
                  <div>
                    <strong style={{ color: 'var(--text-main)', display: 'block' }}>Email</strong>
                    <a href="mailto:thesweetcup3@gmail.com" style={{ color: 'var(--pink-600)', fontWeight: 700 }}>
                      thesweetcup3@gmail.com
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
