// frontend/src/pages/customer/PolicyPage.jsx
import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShieldCheck, FileText, Truck, RefreshCw, AlertTriangle } from 'lucide-react';

const POLICIES = {
  privacy: {
    title: 'Privacy Policy',
    icon: ShieldCheck,
    content: `
[EDITABLE PLACEHOLDER CONTENT - PENDING FINAL CLIENT APPROVAL]

1. Introduction
The Sweet Cup ("we", "our", or "us") respects your privacy and is committed to protecting your personal data. This privacy policy explains how we collect, store, and treat customer information when you use our website or visit our store.

2. Information We Collect
We collect personal information necessary to fulfill customer inquiries and orders:
- Full Name
- Contact Phone Number (9480078655)
- Email Address (thesweetcup3@gmail.com)
- Delivery Address (Mama’s Joint Road, 5th Main, 3rd Cross, beside Malnad Cafe)

3. How Your Information Is Used
Your information is strictly used for:
- Order fulfillment and delivery coordination.
- Contacting you regarding order and payment status.
- Providing customer support.

4. Data Security & Storage
We employ secure database controls and do not sell, rent, or disclose your personal contact information to unauthorized third parties.

5. Policy Updates
This policy is a draft placeholder and will be updated upon final client confirmation.
    `
  },
  terms: {
    title: 'Terms and Conditions',
    icon: FileText,
    content: `
[EDITABLE PLACEHOLDER CONTENT - PENDING FINAL CLIENT APPROVAL]

1. Agreement to Terms
By browsing or purchasing from The Sweet Cup website, you agree to comply with and be bound by these Terms and Conditions.

2. Business Identification
Business Name: The Sweet Cup
Tagline: Cute things, sweet feelings
Contact: 9480078655 | thesweetcup3@gmail.com
Store Location: Mama’s Joint Road, 5th Main, 3rd Cross, beside Malnad Cafe.

3. Product Descriptions & Stock
We strive to display our Korean stationery and gifts as accurately as possible. Available quantities are monitored and validated in real time. In the rare event an item becomes unavailable after placing an order, our staff will contact you promptly.

4. Payment Terms (Currently On Hold)
Notice: Online payment gateway integrations are currently on hold. Orders placed online carry a PENDING payment status. Payment arrangements are coordinated directly by store management prior to order dispatch.

5. Amendments
The Sweet Cup reserves the right to amend these terms at any time.
    `
  },
  shipping: {
    title: 'Shipping Policy',
    icon: Truck,
    content: `
[EDITABLE PLACEHOLDER CONTENT - PENDING FINAL CLIENT APPROVAL]

1. Order Processing Time
Orders placed on The Sweet Cup are processed within 1-2 business days from our boutique located at Mama’s Joint Road, 5th Main, 3rd Cross, beside Malnad Cafe.

2. Delivery Areas & Fulfillment
We currently fulfill stationery orders across India. Customers will receive delivery updates and dispatch notices once the order status is updated from Pending to Shipped.

3. Shipping Charges
Promotional free standard shipping is currently provided for stationery orders. Any specific expedited shipping fees will be confirmed with the customer.

4. Packaging
All stationery items are packaged with utmost care using protective materials and aesthetic pink wrapping to ensure items arrive in pristine condition.
    `
  },
  returns: {
    title: 'Return and Refund Policy',
    icon: RefreshCw,
    content: `
[EDITABLE PLACEHOLDER CONTENT - PENDING FINAL CLIENT APPROVAL]

1. Return Requests
At The Sweet Cup, customer satisfaction is our top priority. If you receive a damaged, defective, or incorrect stationery item, please contact our support team within 48 hours of delivery.

2. How to Initiate a Return Inquiry
Please contact our team with your Order Number and photos of the item:
- Phone: 9480078655
- Email: thesweetcup3@gmail.com
- Store: Mama’s Joint Road, 5th Main, 3rd Cross, beside Malnad Cafe.

3. Refund Process
Because payment gateway integration is currently on hold, approved refunds or item exchanges will be coordinated manually and directly by store administration according to the client's confirmed policy.
    `
  }
};

export default function PolicyPage() {
  const { type = 'privacy' } = useParams();
  const currentKey = POLICIES[type] ? type : 'privacy';
  const currentPolicy = POLICIES[currentKey];
  const IconComponent = currentPolicy.icon;

  return (
    <div className="policy-page" style={{ padding: '60px 0 100px' }}>
      <div className="container container-narrow">
        {/* Navigation Tabs */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '10px',
            justifyContent: 'center',
            marginBottom: '40px'
          }}
        >
          {Object.entries(POLICIES).map(([key, item]) => (
            <Link
              key={key}
              to={`/policy/${key}`}
              className={`btn btn-sm ${currentKey === key ? 'btn-primary' : 'btn-outline'}`}
            >
              {item.title}
            </Link>
          ))}
        </div>

        {/* Policy Content Card */}
        <div
          className="sweet-card"
          style={{
            padding: '48px',
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-xl)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '20px' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                backgroundColor: 'var(--pink-100)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <IconComponent size={24} color="#EC407A" />
            </div>
            <h1 style={{ fontSize: '2.2rem', color: 'var(--pink-600)', margin: 0 }}>
              {currentPolicy.title}
            </h1>
          </div>

          {/* Placeholder Alert Badge */}
          <div
            style={{
              backgroundColor: '#FFF8E1',
              border: '1px solid #FFE082',
              borderRadius: 'var(--radius-md)',
              padding: '12px 18px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              fontSize: '0.86rem',
              color: '#8D6E63',
              marginBottom: '32px'
            }}
          >
            <AlertTriangle size={18} color="#FFB300" />
            <span>
              <strong>Note:</strong> This is clearly labeled editable placeholder policy content awaiting final client legal terms.
            </span>
          </div>

          <div
            style={{
              fontSize: '1rem',
              color: 'var(--text-main)',
              lineHeight: 1.8,
              whiteSpace: 'pre-line'
            }}
          >
            {currentPolicy.content}
          </div>
        </div>
      </div>
    </div>
  );
}
