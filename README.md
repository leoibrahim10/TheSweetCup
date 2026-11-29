# 🌸 THE SWEET CUP – Full-Stack E-Commerce & Admin POS Platform

> **Tagline:** *Cute things, sweet feelings*  
> **Business Type:** Korean Stationery Products and Gift Items  
> **Contact Number:** 9480078655  
> **Email:** [thesweetcup3@gmail.com](mailto:thesweetcup3@gmail.com)  
> **Store Address:** Mama’s Joint Road, 5th Main, 3rd Cross, beside Malnad Cafe.  

---

## 📋 Table of Contents
1. [Architecture & Non-Negotiable Compliance](#1-architecture--non-negotiable-compliance)
2. [Branding & Visual Design](#2-branding--visual-design)
3. [Key Modules & Features](#3-key-modules--features)
4. [Important: Payment Integration Status (ON HOLD)](#4-important-payment-integration-status-on-hold)
5. [Database Architecture & Supabase Setup](#5-database-architecture--supabase-setup)
6. [Supabase Storage Configuration](#6-supabase-storage-configuration)
7. [Environment Variables](#7-environment-variables)
8. [Backend REST API Documentation](#8-backend-rest-api-documentation)
9. [Admin Credentials & Access](#9-admin-credentials--access)
10. [Local Development & Run Commands](#10-local-development--run-commands)
11. [Production Build & Verification](#11-production-build--verification)

---

## 1. Architecture & Non-Negotiable Compliance

| Component | Technology | Strict Restrictions Met |
| :--- | :--- | :--- |
| **Frontend** | React.js (Vite) | Single-Page Application, JavaScript, CSS |
| **Backend** | Node.js | **Zero Express.js, Zero NestJS, Zero Fastify, Zero Koa, Zero Next.js** |
| **HTTP Server** | Node.js built-in `http` module | Implemented custom router, CORS, and request parser using built-in modules (`http`, `url`, `crypto`, `fs`, `path`) |
| **Database** | Supabase PostgreSQL | Relational schema with RLS, foreign keys, indexes, triggers, and atomic functions |
| **Image Storage** | Supabase Storage | Multi-image support (up to 5 images per product) with local static fallback |
| **Authentication** | Supabase Auth + Admin HMAC | Role-based authorization verified on every protected API endpoint |
| **Styling** | Vanilla CSS Design System | Soft pastel pinks (`#FFF0F5`, `#FFE4E8`, `#EC407A`), rounded cards, mobile responsive |

---

## 2. Branding & Visual Design
- **Theme:** Soft pastel pink backgrounds, white product cards, rounded pill borders, cute Korean aesthetic typography.
- **Visual Assets:**
  - `cup-icon.svg`: Sweet pastel cup mascot with whipping cream, strawberry cherry heart, and blushing kawaii face.
  - `open-store-illustration.svg`: Boutique storefront illustration with the requested **OPEN** sign hanging on the entrance door, striped awning, stationery shop windows, and potted flowers.

---

## 3. Key Modules & Features

### A. Customer-Facing Shopping Experience
- **Home Page (`/`):** Hero section with branding, Shop Now button, client-provided OPEN illustration, popular categories, featured products, new arrivals, best sellers, promotional study club banner, and store details.
- **Categories Page (`/categories`):** Grid of all stationery collections fetched dynamically from the database.
- **All Products Page (`/products`):** Real-time product search, category filtering, sort by price (low to high, high to low), sort by newest, stock availability filtering, and responsive product cards with "Add to Cart" and "View Product" actions.
- **Product Details (`/product/:id`):** Multi-image gallery (up to 5 images) with thumbnail switcher, stock validation badge, bounded quantity selector, and description.
- **Shopping Cart (`/cart` & Slide-out Drawer):** Quantity adjustment, subtotal & total calculation, stock limit validation, and `localStorage` persistence.
- **Checkout Page (`/checkout`):** Customer details form with strict phone, email, and address validation. Clear notification banner that **Payment Integration is ON HOLD**.
- **Order Confirmation (`/order-confirmation/:id`):** Displays unique Order Number (`TSC-ORD-YYYYMMDD-XXXX`), customer delivery summary, itemized snapshot, and payment status `PENDING`.
- **About Us (`/about`):** Explains The Sweet Cup story as a Korean stationery and gifting business.
- **Contact Us (`/contact`):** Displays official address, phone, email, and interactive validated contact form.
- **Policy Pages (`/policy/:type`):** Clearly labeled editable placeholder pages for Privacy Policy, Terms & Conditions, Shipping Policy, and Return & Refund Policy.

### B. Administrator Dashboard (`/admin`)
- **Overview Dashboard:** Live database metrics including Total Products, Total Categories, Total Orders, Pending Orders, Completed Orders, Low-Stock items, Out-of-Stock items, Today's Sales, Weekly Sales, and Monthly Sales.
- **Inventory Management (`/admin/inventory`):**
  - Search & filter by Item ID, product name, date, price, description, category, and stock status.
  - Add product form: Item ID uniqueness check, category selector, price, quantity, configurable date field (`1 month`), description, and upload up to 5 images with image previews.
  - Soft deletion (`is_active = false`) to safeguard historical order and billing records.
  - Low-stock highlight (qty $\le$ 5) and out-of-stock badge (qty = 0).
- **Category Management (`/admin/categories`):** Create, view, edit, and delete categories. Built-in relational validation prevents deletion if active products exist in the category.
- **Orders Management (`/admin/orders`):** Full table of customer orders, status filtering, order details modal, and order status updates (Pending, Confirmed, Processing, Shipped, Delivered, Cancelled).
- **Billing Software / POS (`/admin/billing`):**
  - Designed for in-store checkout counter.
  - Product selector auto-fetches name and price.
  - Quantity controls with live stock validation.
  - Configurable discount: Percentage (%) or Fixed amount (₹).
  - Final payable amount, amount received input, and change/balance calculation.
  - Automatic inventory stock deduction.
  - Printable receipt generator (formatted for 80mm POS receipt printers).
  - Historical bill search by bill number or date.
- **Sales Analytics (`/admin/analytics`):**
  - Daily, weekly, and monthly sales reports.
  - **Financial Strictness:** Paid revenue is computed exclusively from genuinely paid transactions. Pending online orders are segregated as pending value and never falsely counted as realized revenue.
  - Interactive daily sales trends chart and best-selling products leaderboard.
- **Settings (`/admin/settings`):** Configurable date field explanations, discount formulas, and diagnostic panels.

---

## 4. Important: Payment Integration Status (ON HOLD)

Per client requirements:
> **PAYMENT GATEWAY INTEGRATION IS CURRENTLY ON HOLD.**
> - Do NOT integrate or display UPI, Google Pay, PhonePe, Paytm, Credit/Debit cards, Net banking, or Cash on Delivery.
> - Do NOT collect payment details.
> - Create orders with `payment_status = 'Pending'`.
> - Display prominent notice that payment options will be available soon.
> - The database schema (`orders`, `bills`, `payment_records`) is architecturally prepared for instant gateway activation when instructed.

---

## 5. Database Architecture & Supabase Setup

The database schema is fully defined in [`supabase/schema.sql`](file:///c:/Users/Lenovo/OneDrive/Desktop/THE_SWEET_CUP/supabase/schema.sql) and initial seed data in [`supabase/seed.sql`](file:///c:/Users/Lenovo/OneDrive/Desktop/THE_SWEET_CUP/supabase/seed.sql).

### To setup on Supabase:
1. Create a new project in [Supabase](https://supabase.com).
2. Go to the **SQL Editor** in your Supabase dashboard.
3. Paste and run the contents of [`supabase/schema.sql`](file:///c:/Users/Lenovo/OneDrive/Desktop/THE_SWEET_CUP/supabase/schema.sql).
4. Paste and run the contents of [`supabase/seed.sql`](file:///c:/Users/Lenovo/OneDrive/Desktop/THE_SWEET_CUP/supabase/seed.sql).
5. Copy your **Project URL** and **Service Role Key** (or Anon Key) from **Project Settings -> API**.
6. Place them in `backend/.env`.

---

## 6. Supabase Storage Configuration
1. In your Supabase Dashboard, go to **Storage**.
2. Click **New Bucket** and name it `product-images`.
3. Set the bucket to **Public** so product images can be viewed by customers.
4. Add the bucket policy allowing upload permissions for service-role/admin.

*(Note: If Supabase Storage keys are not set, the backend automatically saves uploaded images to `backend/uploads/` and serves them statically via the Node.js HTTP server).*

---

## 7. Environment Variables

Create `backend/.env` (see [`backend/.env.example`](file:///c:/Users/Lenovo/OneDrive/Desktop/THE_SWEET_CUP/backend/.env.example)):
```env
PORT=5000
NODE_ENV=development
JWT_SECRET=the-sweet-cup-super-secure-jwt-secret-key-2026

# Supabase Credentials (Optional for local testing; populated for live Supabase)
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=your-anon-public-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-secret-key

# Business Branding
BUSINESS_NAME="The Sweet Cup"
BUSINESS_TAGLINE="Cute things, sweet feelings"
BUSINESS_PHONE="9480078655"
BUSINESS_EMAIL="thesweetcup3@gmail.com"
BUSINESS_ADDRESS="Mama’s Joint Road, 5th Main, 3rd Cross, beside Malnad Cafe"
```

---

## 8. Backend REST API Documentation

All endpoints are built using the native Node.js `http` module:

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server status and framework confirmation |
| `GET` | `/api/categories` | Public | List all categories |
| `POST` | `/api/categories` | Admin | Create new category |
| `PUT` | `/api/categories/:id` | Admin | Update category |
| `DELETE` | `/api/categories/:id` | Admin | Delete category (checks for active products) |
| `GET` | `/api/products` | Public | List products (supports `search`, `category_id`, `sort`, `stock`) |
| `GET` | `/api/products/:id` | Public | Get product details with up to 5 images |
| `POST` | `/api/products` | Admin | Create product with up to 5 images |
| `PUT` | `/api/products/:id` | Admin | Update product details |
| `DELETE` | `/api/products/:id` | Admin | Soft-delete product |
| `GET` | `/api/inventory` | Admin | Comprehensive inventory catalog |
| `PUT` | `/api/inventory/:id/stock` | Admin | Direct stock update |
| `POST` | `/api/orders` | Public | Checkout order creation (Payment on hold) |
| `GET` | `/api/orders` | Admin | List customer orders |
| `GET` | `/api/orders/:id` | Public/Admin | Order details |
| `PUT` | `/api/orders/:id/status` | Admin | Update order status |
| `POST` | `/api/billing` | Admin | Create in-store POS bill with stock deduction |
| `GET` | `/api/billing` | Admin | List historical bills |
| `GET` | `/api/analytics` | Admin | Overview metrics, daily/weekly/monthly sales, best sellers |
| `POST` | `/api/upload` | Admin | Upload image (Supabase Storage / local fallback) |
| `POST` | `/api/auth/login` | Admin | Authenticate administrator |
| `GET` | `/api/auth/me` | Admin | Verify active session |

---

## 9. Admin Credentials & Access

To access the Admin Portal:
1. Go to `/admin/login` or click **Admin** in the navigation bar.
2. Default administrator credentials:
   - **Email:** `thesweetcup3@gmail.com`
   - **Password:** `admin123`
3. Upon signing in, the administrator can manage inventory, categories, customer orders, POS billing, and sales analytics.

---

## 10. Local Development & Run Commands

### 1. Start the Backend Server (Pure Node.js built-in HTTP server)
```bash
cd backend
npm start
```
*Server runs at `http://localhost:5000`*

### 2. Start the Frontend (React.js + Vite)
In a second terminal window:
```bash
cd frontend
npm run dev
```
*Frontend runs at `http://localhost:5173`*

---

## 11. Production Build & Verification

To verify or create a production build of the React frontend:
```bash
cd frontend
npm run build
```
This produces an optimized production bundle inside `frontend/dist/`.
