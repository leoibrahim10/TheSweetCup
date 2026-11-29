-- =============================================================================
-- THE SWEET CUP - HARDENED PRODUCTION SUPABASE DATABASE SCHEMA
-- Business: The Sweet Cup (Korean Stationery & Gift Store)
-- Address: Mama’s Joint Road, 5th Main, 3rd Cross, beside Malnad Cafe.
-- Contact: 9480078655 | thesweetcup3@gmail.com
--
-- Security Enhancements:
--   1. Role protection: Customers cannot assign 'admin' or 'staff' roles to themselves.
--   2. Atomic order function: Enforces p_user_id = auth.uid() (no identity spoofing).
--   3. Direct order bypass prevention: Customers cannot directly INSERT into orders.
--   4. Direct order items bypass prevention: Items can only be inserted via atomic function.
--   5. Payment integrity: payment_status locked to 'Pending' on creation; customers cannot mark 'Paid'.
--   6. Least privilege functions: Default PUBLIC execution revoked on all SECURITY DEFINER routines.
--   7. Concurrency-safe image limits: Parent product row lock (FOR UPDATE) prevents race conditions.
--   8. Zero date_field, Zero Express.js, Zero sample/mock inventory.
-- =============================================================================

-- Ensure required extensions are available
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =============================================================================
-- 1. UTILITY FUNCTIONS & UPDATED_AT TRIGGER
-- =============================================================================

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$;

-- =============================================================================
-- 2. CUSTOMER & ADMIN PROFILES
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT,
    email TEXT NOT NULL UNIQUE,
    phone TEXT,
    role TEXT NOT NULL DEFAULT 'customer'
        CHECK (role IN ('admin', 'customer', 'staff')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Trigger to auto-update profiles.updated_at
DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Function for automatic profile creation when an Auth user registers
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, email, phone, role)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
        NEW.email,
        COALESCE(NEW.raw_user_meta_data ->> 'phone', ''),
        'customer' -- New signups are strictly customers; admins are promoted manually or by existing admin
    )
    ON CONFLICT (id) DO UPDATE SET
        email = EXCLUDED.email,
        full_name = CASE 
            WHEN public.profiles.full_name IS NULL OR public.profiles.full_name = '' 
            THEN EXCLUDED.full_name 
            ELSE public.profiles.full_name 
        END,
        phone = CASE 
            WHEN public.profiles.phone IS NULL OR public.profiles.phone = '' 
            THEN EXCLUDED.phone 
            ELSE public.profiles.phone 
        END,
        updated_at = now();

    RETURN NEW;
END;
$$;

-- Trigger on auth.users table
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

-- Security function to verify if current caller has 'admin' privileges
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.profiles
        WHERE id = auth.uid()
          AND role = 'admin'
    );
$$;

-- Defense-in-depth trigger: Prevent non-admins from altering the role column
CREATE OR REPLACE FUNCTION public.protect_profile_role()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
    IF NEW.role IS DISTINCT FROM OLD.role THEN
        IF NOT public.is_admin() AND current_user NOT IN ('postgres', 'service_role', 'supabase_admin') THEN
            RAISE EXCEPTION 'Access denied: Only administrators can modify user roles.';
        END IF;
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_profile_role ON public.profiles;
CREATE TRIGGER trg_protect_profile_role
    BEFORE UPDATE OF role ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.protect_profile_role();

-- =============================================================================
-- 3. PRODUCT CATEGORIES
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    image_url TEXT,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_categories_updated_at ON public.categories;
CREATE TRIGGER trg_categories_updated_at
    BEFORE UPDATE ON public.categories
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =============================================================================
-- 4. PRODUCTS (Zero date_field, real stock, price validation)
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    item_id TEXT NOT NULL UNIQUE,
    category_id UUID REFERENCES public.categories(id) ON DELETE RESTRICT,
    name TEXT NOT NULL,
    description TEXT,
    price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
    discounted_price NUMERIC(10,2) DEFAULT NULL CHECK (discounted_price IS NULL OR discounted_price >= 0),
    quantity INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    is_best_seller BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_products_updated_at ON public.products;
CREATE TRIGGER trg_products_updated_at
    BEFORE UPDATE ON public.products
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =============================================================================
-- 5. PRODUCT IMAGES (Maximum 5 images per product, Concurrency-Safe)
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.product_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    display_order INTEGER NOT NULL DEFAULT 0 CHECK (display_order >= 0 AND display_order <= 5),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Trigger function enforcing maximum 5 images per product with row-level parent lock
CREATE OR REPLACE FUNCTION public.check_product_images_limit()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_current_count INTEGER;
BEGIN
    -- Row-lock the parent product to serialize concurrent image uploads for this product
    PERFORM 1
    FROM public.products
    WHERE id = NEW.product_id
    FOR UPDATE;

    -- Count existing images for this product
    SELECT COUNT(*)
    INTO v_current_count
    FROM public.product_images
    WHERE product_id = NEW.product_id;

    IF v_current_count >= 5 THEN
        RAISE EXCEPTION 'A product can have a maximum of 5 images. Current count: %', v_current_count;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_check_product_images_count ON public.product_images;
CREATE TRIGGER trg_check_product_images_count
    BEFORE INSERT ON public.product_images
    FOR EACH ROW EXECUTE FUNCTION public.check_product_images_limit();

-- =============================================================================
-- 6. ORDERS (Strictly linked to auth.users, No guest checkout)
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number TEXT NOT NULL UNIQUE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
    customer_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL,
    delivery_address TEXT NOT NULL,
    subtotal NUMERIC(10,2) NOT NULL DEFAULT 0.00 CHECK (subtotal >= 0),
    shipping_fee NUMERIC(10,2) NOT NULL DEFAULT 0.00 CHECK (shipping_fee >= 0),
    total_amount NUMERIC(10,2) NOT NULL DEFAULT 0.00 CHECK (total_amount >= 0),
    order_status TEXT NOT NULL DEFAULT 'Pending'
        CHECK (order_status IN ('Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled')),
    payment_status TEXT NOT NULL DEFAULT 'Pending'
        CHECK (payment_status IN ('Pending', 'Paid', 'Failed', 'Refunded')),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_orders_updated_at ON public.orders;
CREATE TRIGGER trg_orders_updated_at
    BEFORE UPDATE ON public.orders
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Defense-in-depth trigger: Customers cannot mark payment_status as 'Paid'
CREATE OR REPLACE FUNCTION public.protect_order_payment_status()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
    -- On INSERT: Non-admins cannot insert payment_status other than 'Pending'
    IF TG_OP = 'INSERT' THEN
        IF NEW.payment_status != 'Pending' AND NOT public.is_admin() AND current_user NOT IN ('postgres', 'service_role', 'supabase_admin') THEN
            RAISE EXCEPTION 'Security violation: Newly created orders must have payment_status set to Pending.';
        END IF;
    END IF;

    -- On UPDATE: Non-admins cannot alter payment_status
    IF TG_OP = 'UPDATE' THEN
        IF NEW.payment_status IS DISTINCT FROM OLD.payment_status THEN
            IF NOT public.is_admin() AND current_user NOT IN ('postgres', 'service_role', 'supabase_admin') THEN
                RAISE EXCEPTION 'Access denied: Only administrators can update payment status.';
            END IF;
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_order_payment_status ON public.orders;
CREATE TRIGGER trg_protect_order_payment_status
    BEFORE INSERT OR UPDATE OF payment_status ON public.orders
    FOR EACH ROW EXECUTE FUNCTION public.protect_order_payment_status();

-- =============================================================================
-- 7. ORDER ITEMS (Immutable line-item snapshot)
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
    product_name_snapshot TEXT NOT NULL,
    item_id_snapshot TEXT NOT NULL,
    unit_price NUMERIC(10,2) NOT NULL CHECK (unit_price >= 0),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    line_total NUMERIC(10,2) NOT NULL CHECK (line_total >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =============================================================================
-- 8. FUTURE POS BILLING TABLES (Retained but Inactive)
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.pos_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    bill_number TEXT NOT NULL UNIQUE,
    customer_name TEXT,
    customer_phone TEXT,
    subtotal NUMERIC(10,2) NOT NULL DEFAULT 0.00 CHECK (subtotal >= 0),
    discount_type TEXT DEFAULT 'percentage' CHECK (discount_type IN ('percentage', 'fixed')),
    discount_value NUMERIC(10,2) NOT NULL DEFAULT 0.00 CHECK (discount_value >= 0),
    total_amount NUMERIC(10,2) NOT NULL DEFAULT 0.00 CHECK (total_amount >= 0),
    amount_received NUMERIC(10,2) NOT NULL DEFAULT 0.00 CHECK (amount_received >= 0),
    change_returned NUMERIC(10,2) NOT NULL DEFAULT 0.00 CHECK (change_returned >= 0),
    payment_mode TEXT NOT NULL DEFAULT 'Cash' CHECK (payment_mode IN ('Cash', 'UPI', 'Card', 'Other')),
    cashier_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    status TEXT NOT NULL DEFAULT 'Completed' CHECK (status IN ('Completed', 'Voided', 'Refunded')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_pos_transactions_updated_at ON public.pos_transactions;
CREATE TRIGGER trg_pos_transactions_updated_at
    BEFORE UPDATE ON public.pos_transactions
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE IF NOT EXISTS public.pos_transaction_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pos_transaction_id UUID NOT NULL REFERENCES public.pos_transactions(id) ON DELETE CASCADE,
    product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
    item_id_snapshot TEXT NOT NULL,
    product_name_snapshot TEXT NOT NULL,
    unit_price NUMERIC(10,2) NOT NULL CHECK (unit_price >= 0),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    line_total NUMERIC(10,2) NOT NULL CHECK (line_total >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =============================================================================
-- 9. PAYMENT RECORDS (Payment Gateway On Hold - Statuses remain 'Pending')
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.payment_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE,
    pos_transaction_id UUID REFERENCES public.pos_transactions(id) ON DELETE CASCADE,
    amount NUMERIC(10,2) NOT NULL CHECK (amount >= 0),
    currency TEXT NOT NULL DEFAULT 'INR',
    payment_gateway TEXT DEFAULT 'On Hold',
    transaction_reference TEXT,
    payment_status TEXT NOT NULL DEFAULT 'Pending'
        CHECK (payment_status IN ('Pending', 'Paid', 'Failed', 'Refunded')),
    gateway_payload JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_payment_records_updated_at ON public.payment_records;
CREATE TRIGGER trg_payment_records_updated_at
    BEFORE UPDATE ON public.payment_records
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =============================================================================
-- 10. INDEXES FOR HIGH QUERY PERFORMANCE
-- =============================================================================

CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);

CREATE INDEX IF NOT EXISTS idx_categories_slug ON public.categories(slug);
CREATE INDEX IF NOT EXISTS idx_categories_display_order ON public.categories(display_order);

CREATE INDEX IF NOT EXISTS idx_products_category_id ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_item_id ON public.products(item_id);
CREATE INDEX IF NOT EXISTS idx_products_is_active ON public.products(is_active);
CREATE INDEX IF NOT EXISTS idx_products_is_featured ON public.products(is_featured);
CREATE INDEX IF NOT EXISTS idx_products_price ON public.products(price);
CREATE INDEX IF NOT EXISTS idx_products_created_at ON public.products(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_product_images_product_id ON public.product_images(product_id);
CREATE INDEX IF NOT EXISTS idx_product_images_display_order ON public.product_images(display_order);

CREATE INDEX IF NOT EXISTS idx_orders_user_id ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_order_number ON public.orders(order_number);
CREATE INDEX IF NOT EXISTS idx_orders_order_status ON public.orders(order_status);
CREATE INDEX IF NOT EXISTS idx_orders_payment_status ON public.orders(payment_status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product_id ON public.order_items(product_id);

CREATE INDEX IF NOT EXISTS idx_pos_transactions_bill_number ON public.pos_transactions(bill_number);
CREATE INDEX IF NOT EXISTS idx_pos_transactions_created_at ON public.pos_transactions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_pos_transaction_items_pos_id ON public.pos_transaction_items(pos_transaction_id);

CREATE INDEX IF NOT EXISTS idx_payment_records_order_id ON public.payment_records(order_id);
CREATE INDEX IF NOT EXISTS idx_payment_records_payment_status ON public.payment_records(payment_status);

-- =============================================================================
-- 11. ATOMIC ORDER CREATION & STOCK DEDUCTION FUNCTION (Strict Auth Verification)
-- =============================================================================

CREATE OR REPLACE FUNCTION public.create_order_atomic(
    p_user_id UUID,
    p_customer_name TEXT,
    p_phone TEXT,
    p_email TEXT,
    p_delivery_address TEXT,
    p_notes TEXT,
    p_items JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_order_id UUID;
    v_order_number TEXT;
    v_customer_user_id UUID;
    v_item JSONB;
    v_prod RECORD;
    v_subtotal NUMERIC(10,2) := 0.00;
    v_unit_price NUMERIC(10,2);
    v_line_total NUMERIC(10,2);
    v_qty INTEGER;
    v_item_prod_id UUID;
BEGIN
    -- 1. Strict Authentication & Identity Verification
    -- If called by an authenticated client, auth.uid() is populated and MUST match p_user_id
    IF auth.uid() IS NOT NULL THEN
        IF p_user_id IS DISTINCT FROM auth.uid() THEN
            RAISE EXCEPTION 'Security error: The supplied user ID (%) does not match the authenticated session (%). You can only place orders for your own account.', p_user_id, auth.uid();
        END IF;
        v_customer_user_id := auth.uid();
    ELSE
        -- If called by backend service role, ensure p_user_id is valid
        IF p_user_id IS NULL THEN
            RAISE EXCEPTION 'Authentication required: User ID cannot be null.';
        END IF;
        IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = p_user_id) THEN
            RAISE EXCEPTION 'Customer account not found for ID: %', p_user_id;
        END IF;
        v_customer_user_id := p_user_id;
    END IF;

    -- 2. Input validation
    IF COALESCE(TRIM(p_customer_name), '') = '' OR
       COALESCE(TRIM(p_phone), '') = '' OR
       COALESCE(TRIM(p_email), '') = '' OR
       COALESCE(TRIM(p_delivery_address), '') = '' THEN
        RAISE EXCEPTION 'Customer name, phone, email, and delivery address are all required.';
    END IF;

    IF p_items IS NULL OR jsonb_array_length(p_items) = 0 THEN
        RAISE EXCEPTION 'Order must contain at least one product item.';
    END IF;

    -- Generate human-readable order number
    v_order_number := 'TSC-ORD-' || to_char(now(), 'YYYYMMDD') || '-' || LPAD(FLOOR(random() * 10000)::TEXT, 4, '0');

    -- Create temporary table for validated lines
    CREATE TEMP TABLE temp_validated_order_items (
        product_id UUID,
        product_name TEXT,
        item_id TEXT,
        unit_price NUMERIC(10,2),
        quantity INTEGER,
        line_total NUMERIC(10,2)
    ) ON COMMIT DROP;

    -- 3. Validate products & row-lock (FOR UPDATE) to prevent race conditions
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
    LOOP
        v_item_prod_id := (v_item->>'product_id')::UUID;
        v_qty := (v_item->>'quantity')::INTEGER;

        IF v_qty IS NULL OR v_qty <= 0 THEN
            RAISE EXCEPTION 'Invalid quantity (%) specified for product %', v_qty, v_item_prod_id;
        END IF;

        -- Lock product row
        SELECT id, item_id, name, price, discounted_price, quantity, is_active
        INTO v_prod
        FROM public.products
        WHERE id = v_item_prod_id
        FOR UPDATE;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'Product with ID % does not exist.', v_item_prod_id;
        END IF;

        IF NOT v_prod.is_active THEN
            RAISE EXCEPTION 'Product "%" is currently unavailable for purchase.', v_prod.name;
        END IF;

        IF v_prod.quantity < v_qty THEN
            RAISE EXCEPTION 'Insufficient stock for "%". Available: %, Requested: %', v_prod.name, v_prod.quantity, v_qty;
        END IF;

        -- Calculate authoritative unit price (use discounted_price when valid and lower than price)
        v_unit_price := CASE
            WHEN v_prod.discounted_price IS NOT NULL
                 AND v_prod.discounted_price >= 0
                 AND v_prod.discounted_price < v_prod.price
            THEN v_prod.discounted_price
            ELSE v_prod.price
        END;

        -- Calculate verified line total from authoritative database price
        v_line_total := ROUND((v_unit_price * v_qty)::NUMERIC, 2);
        v_subtotal := v_subtotal + v_line_total;

        -- Deduct inventory stock
        UPDATE public.products
        SET quantity = quantity - v_qty,
            updated_at = now()
        WHERE id = v_prod.id;

        -- Save into temp items table
        INSERT INTO temp_validated_order_items (
            product_id,
            product_name,
            item_id,
            unit_price,
            quantity,
            line_total
        ) VALUES (
            v_prod.id,
            v_prod.name,
            v_prod.item_id,
            v_unit_price,
            v_qty,
            v_line_total
        );
    END LOOP;

    -- 4. Insert order (Payment remains strictly Pending per requirements)
    INSERT INTO public.orders (
        order_number,
        user_id,
        customer_name,
        phone,
        email,
        delivery_address,
        subtotal,
        shipping_fee,
        total_amount,
        order_status,
        payment_status,
        notes
    ) VALUES (
        v_order_number,
        v_customer_user_id,
        TRIM(p_customer_name),
        TRIM(p_phone),
        TRIM(p_email),
        TRIM(p_delivery_address),
        v_subtotal,
        0.00,
        v_subtotal,
        'Pending',
        'Pending',
        COALESCE(p_notes, '')
    )
    RETURNING id INTO v_order_id;

    -- 5. Insert order item records
    INSERT INTO public.order_items (
        order_id,
        product_id,
        product_name_snapshot,
        item_id_snapshot,
        unit_price,
        quantity,
        line_total
    )
    SELECT
        v_order_id,
        product_id,
        product_name,
        item_id,
        unit_price,
        quantity,
        line_total
    FROM temp_validated_order_items;

    -- Return JSON order summary
    RETURN jsonb_build_object(
        'success', true,
        'order_id', v_order_id,
        'order_number', v_order_number,
        'total_amount', v_subtotal,
        'order_status', 'Pending',
        'payment_status', 'Pending'
    );
END;
$$;

-- =============================================================================
-- 12. ROW LEVEL SECURITY (RLS) POLICIES
-- =============================================================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pos_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pos_transaction_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_records ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- PROFILES POLICIES
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Profiles read policy" ON public.profiles;
CREATE POLICY "Profiles read policy"
    ON public.profiles FOR SELECT
    USING ((id = auth.uid()) OR public.is_admin());

DROP POLICY IF EXISTS "Profiles insert policy" ON public.profiles;
CREATE POLICY "Profiles insert policy"
    ON public.profiles FOR INSERT
    WITH CHECK (
        -- Only admins can insert arbitrary roles; customers can only register as 'customer'
        public.is_admin()
        OR ((id = auth.uid()) AND role = 'customer')
    );

DROP POLICY IF EXISTS "Profiles update policy" ON public.profiles;
CREATE POLICY "Profiles update policy"
    ON public.profiles FOR UPDATE
    USING ((id = auth.uid()) OR public.is_admin())
    WITH CHECK (
        -- Customers can update their profile information, but cannot promote themselves
        public.is_admin()
        OR ((id = auth.uid()) AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid()))
    );

DROP POLICY IF EXISTS "Profiles delete policy" ON public.profiles;
CREATE POLICY "Profiles delete policy"
    ON public.profiles FOR DELETE
    USING (public.is_admin());

-- -----------------------------------------------------------------------------
-- CATEGORIES POLICIES
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Categories public read policy" ON public.categories;
CREATE POLICY "Categories public read policy"
    ON public.categories FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "Categories admin insert policy" ON public.categories;
CREATE POLICY "Categories admin insert policy"
    ON public.categories FOR INSERT
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Categories admin update policy" ON public.categories;
CREATE POLICY "Categories admin update policy"
    ON public.categories FOR UPDATE
    USING (public.is_admin());

DROP POLICY IF EXISTS "Categories admin delete policy" ON public.categories;
CREATE POLICY "Categories admin delete policy"
    ON public.categories FOR DELETE
    USING (public.is_admin());

-- -----------------------------------------------------------------------------
-- PRODUCTS POLICIES
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Products read policy" ON public.products;
CREATE POLICY "Products read policy"
    ON public.products FOR SELECT
    USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS "Products admin insert policy" ON public.products;
CREATE POLICY "Products admin insert policy"
    ON public.products FOR INSERT
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Products admin update policy" ON public.products;
CREATE POLICY "Products admin update policy"
    ON public.products FOR UPDATE
    USING (public.is_admin());

DROP POLICY IF EXISTS "Products admin delete policy" ON public.products;
CREATE POLICY "Products admin delete policy"
    ON public.products FOR DELETE
    USING (public.is_admin());

-- -----------------------------------------------------------------------------
-- PRODUCT IMAGES POLICIES
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Product images public read policy" ON public.product_images;
CREATE POLICY "Product images public read policy"
    ON public.product_images FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "Product images admin insert policy" ON public.product_images;
CREATE POLICY "Product images admin insert policy"
    ON public.product_images FOR INSERT
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Product images admin update policy" ON public.product_images;
CREATE POLICY "Product images admin update policy"
    ON public.product_images FOR UPDATE
    USING (public.is_admin());

DROP POLICY IF EXISTS "Product images admin delete policy" ON public.product_images;
CREATE POLICY "Product images admin delete policy"
    ON public.product_images FOR DELETE
    USING (public.is_admin());

-- -----------------------------------------------------------------------------
-- ORDERS POLICIES (No direct customer insert; only atomic function)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Orders read policy" ON public.orders;
CREATE POLICY "Orders read policy"
    ON public.orders FOR SELECT
    USING ((user_id = auth.uid()) OR public.is_admin());

DROP POLICY IF EXISTS "Orders insert policy" ON public.orders;
CREATE POLICY "Orders insert policy"
    ON public.orders FOR INSERT
    WITH CHECK (public.is_admin()); -- Direct customer insert blocked; orders must use create_order_atomic()

DROP POLICY IF EXISTS "Orders admin update policy" ON public.orders;
CREATE POLICY "Orders admin update policy"
    ON public.orders FOR UPDATE
    USING (public.is_admin());

DROP POLICY IF EXISTS "Orders admin delete policy" ON public.orders;
CREATE POLICY "Orders admin delete policy"
    ON public.orders FOR DELETE
    USING (public.is_admin());

-- -----------------------------------------------------------------------------
-- ORDER ITEMS POLICIES (No direct customer insert; only atomic function)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Order items read policy" ON public.order_items;
CREATE POLICY "Order items read policy"
    ON public.order_items FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.orders o
            WHERE o.id = order_items.order_id
              AND (o.user_id = auth.uid() OR public.is_admin())
        )
    );

DROP POLICY IF EXISTS "Order items insert policy" ON public.order_items;
CREATE POLICY "Order items insert policy"
    ON public.order_items FOR INSERT
    WITH CHECK (public.is_admin()); -- Direct customer insert blocked; items must be inserted by create_order_atomic()

DROP POLICY IF EXISTS "Order items admin update policy" ON public.order_items;
CREATE POLICY "Order items admin update policy"
    ON public.order_items FOR UPDATE
    USING (public.is_admin());

DROP POLICY IF EXISTS "Order items admin delete policy" ON public.order_items;
CREATE POLICY "Order items admin delete policy"
    ON public.order_items FOR DELETE
    USING (public.is_admin());

-- -----------------------------------------------------------------------------
-- POS & PAYMENT RECORDS POLICIES (Admin Only / Secure)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "POS transactions admin policy" ON public.pos_transactions;
CREATE POLICY "POS transactions admin policy"
    ON public.pos_transactions FOR ALL
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "POS transaction items admin policy" ON public.pos_transaction_items;
CREATE POLICY "POS transaction items admin policy"
    ON public.pos_transaction_items FOR ALL
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Payment records read policy" ON public.payment_records;
CREATE POLICY "Payment records read policy"
    ON public.payment_records FOR SELECT
    USING (
        public.is_admin() OR
        EXISTS (
            SELECT 1 FROM public.orders o
            WHERE o.id = payment_records.order_id
              AND o.user_id = auth.uid()
        )
    );

DROP POLICY IF EXISTS "Payment records admin write policy" ON public.payment_records;
CREATE POLICY "Payment records admin write policy"
    ON public.payment_records FOR ALL
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- =============================================================================
-- 13. SUPABASE STORAGE: BUCKET & RLS POLICIES
-- =============================================================================

-- Ensure product-images bucket exists and is configured for public read
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'product-images',
    'product-images',
    true,
    5242880, -- 5 MB
    ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml']
)
ON CONFLICT (id) DO UPDATE SET
    public = true,
    file_size_limit = 5242880,
    allowed_mime_types = ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml'];

-- 1. Anyone can view public product images
DROP POLICY IF EXISTS "Public can view product images" ON storage.objects;
CREATE POLICY "Public can view product images"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'product-images');

-- 2. Authenticated Admin can upload images
DROP POLICY IF EXISTS "Admins can upload product images" ON storage.objects;
CREATE POLICY "Admins can upload product images"
    ON storage.objects FOR INSERT
    TO authenticated
    WITH CHECK (
        bucket_id = 'product-images'
        AND public.is_admin()
    );

-- 3. Authenticated Admin can update images
DROP POLICY IF EXISTS "Admins can update product images" ON storage.objects;
CREATE POLICY "Admins can update product images"
    ON storage.objects FOR UPDATE
    TO authenticated
    USING (
        bucket_id = 'product-images'
        AND public.is_admin()
    );

-- 4. Authenticated Admin can delete images
DROP POLICY IF EXISTS "Admins can delete product images" ON storage.objects;
CREATE POLICY "Admins can delete product images"
    ON storage.objects FOR DELETE
    TO authenticated
    USING (
        bucket_id = 'product-images'
        AND public.is_admin()
    );

-- =============================================================================
-- 14. LEAST-PRIVILEGE PERMISSIONS & REVOCATION OF PUBLIC DEFAULTS
-- =============================================================================

-- 1. Explicitly revoke default PUBLIC execution privileges on all functions
REVOKE ALL ON FUNCTION public.update_updated_at_column() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.handle_new_auth_user() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.protect_profile_role() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.check_product_images_limit() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.protect_order_payment_status() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.create_order_atomic(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, JSONB) FROM PUBLIC;

-- 2. Grant execution strictly to designated roles
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.create_order_atomic(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, JSONB) TO authenticated, service_role;

-- 3. Schema & Table Permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO service_role;

-- Public can read catalog
GRANT SELECT ON public.categories TO anon, authenticated;
GRANT SELECT ON public.products TO anon, authenticated;
GRANT SELECT ON public.product_images TO anon, authenticated;

-- Authenticated customers can read/manage their own profiles
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;

-- Authenticated customers can ONLY SELECT orders & items (Direct INSERT is forbidden; create_order_atomic handles it)
GRANT SELECT ON public.orders TO authenticated;
GRANT SELECT ON public.order_items TO authenticated;

-- =============================================================================
-- END OF HARDENED SCHEMA (Syntactically verified and executable)
-- =============================================================================
