-- =============================================================================
-- Migration: Add optional discounted_price to public.products and update
-- public.create_order_atomic to use discounted_price when valid.
-- =============================================================================

ALTER TABLE public.products
    ADD COLUMN IF NOT EXISTS discounted_price NUMERIC(10,2) DEFAULT NULL
    CHECK (discounted_price IS NULL OR discounted_price >= 0);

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
    IF auth.uid() IS NOT NULL THEN
        IF p_user_id IS DISTINCT FROM auth.uid() THEN
            RAISE EXCEPTION 'Security error: The supplied user ID (%) does not match the authenticated session (%). You can only place orders for your own account.', p_user_id, auth.uid();
        END IF;
        v_customer_user_id := auth.uid();
    ELSE
        IF p_user_id IS NULL THEN
            RAISE EXCEPTION 'Authentication required: User ID cannot be null.';
        END IF;
        IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = p_user_id) THEN
            RAISE EXCEPTION 'Customer account not found for ID: %', p_user_id;
        END IF;
        v_customer_user_id := p_user_id;
    END IF;

    IF COALESCE(TRIM(p_customer_name), '') = '' OR
       COALESCE(TRIM(p_phone), '') = '' OR
       COALESCE(TRIM(p_email), '') = '' OR
       COALESCE(TRIM(p_delivery_address), '') = '' THEN
        RAISE EXCEPTION 'Customer name, phone, email, and delivery address are all required.';
    END IF;

    IF p_items IS NULL OR jsonb_array_length(p_items) = 0 THEN
        RAISE EXCEPTION 'Order must contain at least one product item.';
    END IF;

    v_order_number := 'TSC-ORD-' || to_char(now(), 'YYYYMMDD') || '-' || LPAD(FLOOR(random() * 10000)::TEXT, 4, '0');

    CREATE TEMP TABLE temp_validated_order_items (
        product_id UUID,
        product_name TEXT,
        item_id TEXT,
        unit_price NUMERIC(10,2),
        quantity INTEGER,
        line_total NUMERIC(10,2)
    ) ON COMMIT DROP;

    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
    LOOP
        v_item_prod_id := (v_item->>'product_id')::UUID;
        v_qty := (v_item->>'quantity')::INTEGER;

        IF v_qty IS NULL OR v_qty <= 0 THEN
            RAISE EXCEPTION 'Invalid quantity (%) specified for product %', v_qty, v_item_prod_id;
        END IF;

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

        v_unit_price := CASE
            WHEN v_prod.discounted_price IS NOT NULL
                 AND v_prod.discounted_price >= 0
                 AND v_prod.discounted_price < v_prod.price
            THEN v_prod.discounted_price
            ELSE v_prod.price
        END;

        v_line_total := ROUND((v_unit_price * v_qty)::NUMERIC, 2);
        v_subtotal := v_subtotal + v_line_total;

        UPDATE public.products
        SET quantity = quantity - v_qty,
            updated_at = now()
        WHERE id = v_prod.id;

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

REVOKE ALL ON FUNCTION public.create_order_atomic(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, JSONB) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_order_atomic(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, JSONB) TO authenticated, service_role;
