// frontend/src/pages/customer/ContactUsPage.jsx
import React, { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2, AlertCircle, Heart } from 'lucide-react';

export default function ContactUsPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!formData.email.trim() || !formData.email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!formData.message.trim()) {
      setError('Please write your message or inquiry.');
      return;
    }

    // Form successfully validated
    setSubmitted(true);
    setError('');
  };

  return (
    <div className="contact-us-page" style={{ padding: '60px 0 100px' }}>
      <div className="container">
        {/* Header */}
        <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto 50px' }}>
          <h1 style={{ fontSize: '2.6rem', color: 'var(--pink-600)', marginBottom: '12px' }}>
            Get in Touch With Us
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', lineHeight: 1.6 }}>
            Have questions about an item, custom gift boxes, or bulk stationery orders? We would love to hear from you!
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '40px',
            alignItems: 'start'
          }}
        >
          {/* Left Column: Official Store Contact Info */}
          <div
            className="sweet-card"
            style={{
              padding: '40px',
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-xl)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
              <img src="/cup-icon.svg" alt="The Sweet Cup" style={{ width: '42px', height: '42px' }} />
              <div>
                <h3 style={{ fontSize: '1.35rem', color: 'var(--pink-600)', margin: 0 }}>The Sweet Cup</h3>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  Cute things, sweet feelings
                </span>
              </div>
            </div>

            <p style={{ color: 'var(--text-muted)', fontSize: '0.94rem', lineHeight: 1.6, marginBottom: '32px' }}>
              Visit our boutique store in person to explore all pastel highlighters, journals, and plush pouches firsthand!
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
              <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                <div style={{ width: '42px', height: '42px', backgroundColor: 'var(--pink-100)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <MapPin size={20} color="#EC407A" />
                </div>
                <div>
                  <strong style={{ display: 'block', fontSize: '0.9rem', color: 'var(--text-main)', marginBottom: '4px' }}>
                    Store Address
                  </strong>
                  <span style={{ fontSize: '0.94rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                    Mama’s Joint Road, 5th Main, 3rd Cross, beside Malnad Cafe.
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                <div style={{ width: '42px', height: '42px', backgroundColor: 'var(--pink-100)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Phone size={20} color="#EC407A" />
                </div>
                <div>
                  <strong style={{ display: 'block', fontSize: '0.9rem', color: 'var(--text-main)', marginBottom: '4px' }}>
                    Phone Number
                  </strong>
                  <a href="tel:9480078655" style={{ fontSize: '0.95rem', color: 'var(--pink-600)', fontWeight: 700 }}>
                    9480078655
                  </a>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                <div style={{ width: '42px', height: '42px', backgroundColor: 'var(--pink-100)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Mail size={20} color="#EC407A" />
                </div>
                <div>
                  <strong style={{ display: 'block', fontSize: '0.9rem', color: 'var(--text-main)', marginBottom: '4px' }}>
                    Email Address
                  </strong>
                  <a href="mailto:thesweetcup3@gmail.com" style={{ fontSize: '0.95rem', color: 'var(--pink-600)', fontWeight: 700 }}>
                    thesweetcup3@gmail.com
                  </a>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                <div style={{ width: '42px', height: '42px', backgroundColor: 'var(--pink-100)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Clock size={20} color="#EC407A" />
                </div>
                <div>
                  <strong style={{ display: 'block', fontSize: '0.9rem', color: 'var(--text-main)', marginBottom: '4px' }}>
                    Store Hours
                  </strong>
                  <span style={{ fontSize: '0.92rem', color: 'var(--text-muted)' }}>
                    Monday - Sunday: 10:00 AM - 9:00 PM
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <div
            className="sweet-card"
            style={{
              padding: '40px',
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-xl)'
            }}
          >
            <h3 style={{ fontSize: '1.4rem', color: 'var(--text-main)', marginBottom: '8px' }}>
              Send Us a Message
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginBottom: '24px' }}>
              Fill in your inquiry below and we'll reply to your email promptly.
            </p>

            {error && (
              <div
                style={{
                  backgroundColor: '#FFEBEE',
                  color: '#C62828',
                  padding: '12px 18px',
                  borderRadius: 'var(--radius-md)',
                  marginBottom: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  fontSize: '0.9rem',
                  fontWeight: 600
                }}
              >
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            {submitted ? (
              <div
                style={{
                  backgroundColor: '#E8F5E9',
                  border: '1.5px solid #A5D6A7',
                  borderRadius: 'var(--radius-md)',
                  padding: '30px',
                  textAlign: 'center',
                  color: '#2E7D32'
                }}
              >
                <CheckCircle2 size={42} style={{ margin: '0 auto 12px' }} />
                <h4 style={{ fontSize: '1.2rem', marginBottom: '6px' }}>Message Sent Successfully!</h4>
                <p style={{ fontSize: '0.92rem', margin: 0, color: '#1B5E20' }}>
                  Thank you for reaching out to The Sweet Cup. Our team will get back to you shortly at {formData.email}.
                </p>
                <button
                  onClick={() => {
                    setSubmitted(false);
                    setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
                  }}
                  className="btn btn-primary btn-sm"
                  style={{ marginTop: '20px' }}
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label">Your Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Diya Sen"
                    className="form-input"
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div className="form-group">
                    <label className="form-label">Email Address *</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="name@example.com"
                      className="form-input"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Phone Number (Optional)</label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="e.g. 9876543210"
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Subject</label>
                  <input
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder="e.g. Question about Seoul Blossom Planner"
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Your Message *</label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="How can we help you make your stationery dreams come true?"
                    className="form-textarea"
                    rows={4}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-lg"
                  style={{ width: '100%', padding: '14px', fontSize: '1rem', marginTop: '10px' }}
                >
                  <Send size={18} />
                  <span>Send Message</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
