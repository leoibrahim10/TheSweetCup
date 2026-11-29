// backend/services/dataService.js
// Supabase-exclusive Data Service for The Sweet Cup
// Zero local mock data or fictional inventory. Communicates directly with Supabase PostgreSQL.

const { supabase, isSupabaseConfigured } = require('../config/supabase');

function ensureSupabase() {
  if (!isSupabaseConfigured() || !supabase) {
    throw new Error('Supabase database is not configured. Please check SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.');
  }
}

function getEffectiveUnitPrice(price, discountedPrice) {
  const regular = Number(price);
  if (
    discountedPrice !== null &&
    discountedPrice !== undefined &&
    discountedPrice !== '' &&
    !isNaN(Number(discountedPrice)) &&
    Number(discountedPrice) >= 0 &&
    Number(discountedPrice) < regular
  ) {
    return Number(discountedPrice);
  }
  return regular;
}

function parseDiscountedPrice(rawDiscountedPrice, basePrice) {
  if (rawDiscountedPrice === undefined || rawDiscountedPrice === null || rawDiscountedPrice === '') {
    return null;
  }
  const parsed = parseFloat(rawDiscountedPrice);
  if (isNaN(parsed) || parsed < 0) {
    throw new Error('Discounted price must be a non-negative number.');
  }
  if (parsed >= basePrice) {
    throw new Error('Discounted price must be strictly less than the regular price.');
  }
  return parseFloat(parsed.toFixed(2));
}

function formatProductRecord(p) {
  const sortedImages = (p.product_images || [])
    .sort((a, b) => (a.display_order || 0) - (b.display_order || 0))
    .map((img) => img.image_url);

  return {
    id: p.id,
    item_id: p.item_id,
    category_id: p.category_id,
    category_name: p.categories?.name || 'Uncategorized',
    name: p.name,
    description: p.description,
    price: Number(p.price),
    discounted_price:
      p.discounted_price !== null && p.discounted_price !== undefined
        ? Number(p.discounted_price)
        : null,
    quantity: Number(p.quantity),
    is_active: p.is_active,
    is_featured: p.is_featured,
    is_best_seller: p.is_best_seller,
    images: sortedImages,
    created_at: p.created_at,
    updated_at: p.updated_at
  };
}

class DataService {
  // =========================================================================
  // CATEGORIES
  // =========================================================================
  async getCategories() {
    ensureSupabase();
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: true });

    if (error) {
      // If table doesn't exist yet, throw clear error
      if (error.code === 'PGRST205' || error.message.includes('schema cache')) {
        throw new Error("Supabase tables not initialized. Please run 'supabase/schema.sql' in your Supabase SQL Editor.");
      }
      throw new Error(error.message);
    }
    return data || [];
  }

  async getCategoryById(id) {
    ensureSupabase();
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return data;
  }

  async createCategory({ name, description, image_url }) {
    ensureSupabase();
    const slug = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    // Automatically calculate the next sequential Category Number (starting at 1 if empty)
    const { data: maxRow, error: maxErr } = await supabase
      .from('categories')
      .select('display_order')
      .order('display_order', { ascending: false, nullsFirst: false })
      .limit(1)
      .maybeSingle();

    if (maxErr) throw new Error(maxErr.message);

    const nextCategoryNumber = Math.max(0, Number(maxRow?.display_order) || 0) + 1;

    const { data, error } = await supabase
      .from('categories')
      .insert([
        {
          name: name.trim(),
          slug,
          description: description || '',
          image_url: image_url || '',
          display_order: nextCategoryNumber
        }
      ])
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  }

  async updateCategory(id, updates = {}) {
    ensureSupabase();
    const payload = {
      updated_at: new Date().toISOString()
    };

    // Keep existing display_order (Category Number) fixed; only update editable fields
    if (updates.name !== undefined) {
      const trimmedName = String(updates.name).trim();
      if (!trimmedName) {
        throw new Error('Category name is required');
      }
      payload.name = trimmedName;
      payload.slug = trimmedName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
    }
    if (updates.description !== undefined) {
      payload.description = updates.description;
    }
    if (updates.image_url !== undefined) {
      payload.image_url = updates.image_url;
    }

    const { data, error } = await supabase
      .from('categories')
      .update(payload)
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  }

  async deleteCategory(id) {
    ensureSupabase();
    // Safety check: Prevent deletion if active products exist in category
    const { count, error: countErr } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true })
      .eq('category_id', id)
      .eq('is_active', true);

    if (countErr) throw new Error(countErr.message);

    if (count && count > 0) {
      throw new Error(
        `Cannot delete category. There are ${count} active products assigned to it. Please reassign or archive those products first.`
      );
    }

    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return true;
  }

  // =========================================================================
  // PRODUCTS (Zero date_field, real database stock only)
  // =========================================================================
  async getProducts({ category_id, search, sort, is_active, stock }) {
    ensureSupabase();
    let query = supabase
      .from('products')
      .select(`
        id,
        item_id,
        category_id,
        name,
        description,
        price,
        discounted_price,
        quantity,
        is_active,
        is_featured,
        is_best_seller,
        created_at,
        updated_at,
        categories ( id, name, slug ),
        product_images ( id, image_url, display_order )
      `);

    // Filter active products (pass is_active='all' for admin inventory to see archived items too)
    if (is_active === 'all') {
      // No is_active filter; return both active and deactivated products
    } else if (is_active !== undefined) {
      const activeFlag = is_active === 'true' || is_active === true;
      query = query.eq('is_active', activeFlag);
    } else {
      query = query.eq('is_active', true);
    }

    // Filter by Category
    if (category_id && category_id !== 'all') {
      query = query.eq('category_id', category_id);
    }

    // Filter by Search Query
    if (search && search.trim()) {
      const q = search.trim();
      query = query.or(`name.ilike.%${q}%,item_id.ilike.%${q}%,description.ilike.%${q}%`);
    }

    // Filter by Stock Status
    if (stock === 'in_stock') {
      query = query.gt('quantity', 0);
    } else if (stock === 'out_of_stock') {
      query = query.eq('quantity', 0);
    } else if (stock === 'low_stock') {
      query = query.gt('quantity', 0).lte('quantity', 5);
    }

    // Sorting
    if (sort === 'price_asc') {
      query = query.order('price', { ascending: true });
    } else if (sort === 'price_desc') {
      query = query.order('price', { ascending: false });
    } else if (sort === 'name') {
      query = query.order('name', { ascending: true });
    } else {
      query = query.order('created_at', { ascending: false });
    }

    const { data, error } = await query;
    if (error) {
      if (error.code === 'PGRST205' || error.message.includes('schema cache')) {
        throw new Error("Supabase tables not initialized. Please run 'supabase/schema.sql' in your Supabase SQL Editor.");
      }
      throw new Error(error.message);
    }

    const formatted = (data || []).map(formatProductRecord);
    if (sort === 'price_asc') {
      formatted.sort(
        (a, b) =>
          getEffectiveUnitPrice(a.price, a.discounted_price) -
          getEffectiveUnitPrice(b.price, b.discounted_price)
      );
    } else if (sort === 'price_desc') {
      formatted.sort(
        (a, b) =>
          getEffectiveUnitPrice(b.price, b.discounted_price) -
          getEffectiveUnitPrice(a.price, a.discounted_price)
      );
    }
    return formatted;
  }

  async getProductById(id) {
    ensureSupabase();
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

    let query = supabase
      .from('products')
      .select(`
        id,
        item_id,
        category_id,
        name,
        description,
        price,
        discounted_price,
        quantity,
        is_active,
        is_featured,
        is_best_seller,
        created_at,
        updated_at,
        categories ( id, name, slug ),
        product_images ( id, image_url, display_order )
      `);

    if (isUuid) {
      query = query.eq('id', id);
    } else {
      query = query.eq('item_id', id);
    }

    const { data, error } = await query.maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) return null;

    return formatProductRecord(data);
  }

  async createProduct({
    category_id,
    name,
    description,
    price,
    discounted_price,
    quantity,
    images = [],
    is_featured = false,
    is_best_seller = false
  }) {
    ensureSupabase();
    const parsedPrice = parseFloat(price);
    if (isNaN(parsedPrice) || parsedPrice < 0) {
      throw new Error('Valid non-negative price is required.');
    }
    const parsedDiscountedPrice = parseDiscountedPrice(discounted_price, parsedPrice);

    // Auto-generate a unique, sequential item_id (e.g. TSC-0001, TSC-0002, ...)
    const { data: existingProducts, error: seqErr } = await supabase
      .from('products')
      .select('item_id');

    if (seqErr) throw new Error(seqErr.message);

    let maxNum = 0;
    const existingSet = new Set();
    for (const row of existingProducts || []) {
      if (row.item_id) {
        existingSet.add(row.item_id.trim().toUpperCase());
        const match = /^TSC-(\d+)$/i.exec(row.item_id.trim());
        if (match) {
          const num = parseInt(match[1], 10);
          if (!isNaN(num) && num > maxNum) maxNum = num;
        }
      }
    }

    let nextNum = maxNum + 1;
    let generatedItemId = `TSC-${String(nextNum).padStart(4, '0')}`;
    while (existingSet.has(generatedItemId)) {
      nextNum += 1;
      generatedItemId = `TSC-${String(nextNum).padStart(4, '0')}`;
    }

    const { data: product, error: prodErr } = await supabase
      .from('products')
      .insert([
        {
          item_id: generatedItemId,
          category_id,
          name: name.trim(),
          description: description || '',
          price: parseFloat(parsedPrice.toFixed(2)),
          discounted_price: parsedDiscountedPrice,
          quantity: parseInt(quantity, 10) || 0,
          is_active: true,
          is_featured: Boolean(is_featured),
          is_best_seller: Boolean(is_best_seller)
        }
      ])
      .select()
      .single();

    if (prodErr) throw new Error(prodErr.message);

    // Insert up to 5 images
    const validImages = Array.isArray(images) ? images.slice(0, 5) : [];
    if (validImages.length > 0) {
      const imageRecords = validImages.map((imgUrl, idx) => ({
        product_id: product.id,
        image_url: imgUrl,
        display_order: idx + 1
      }));
      await supabase.from('product_images').insert(imageRecords);
    }

    return {
      ...product,
      price: Number(product.price),
      discounted_price:
        product.discounted_price !== null && product.discounted_price !== undefined
          ? Number(product.discounted_price)
          : null,
      images: validImages
    };
  }

  async updateProduct(id, updates = {}) {
    ensureSupabase();
    const prodUpdates = {
      updated_at: new Date().toISOString()
    };

    if (updates.name !== undefined) prodUpdates.name = updates.name.trim();
    if (updates.category_id !== undefined) prodUpdates.category_id = updates.category_id;
    if (updates.description !== undefined) prodUpdates.description = updates.description;
    if (updates.quantity !== undefined) prodUpdates.quantity = parseInt(updates.quantity, 10);
    if (updates.is_active !== undefined) prodUpdates.is_active = Boolean(updates.is_active);
    if (updates.is_featured !== undefined) prodUpdates.is_featured = Boolean(updates.is_featured);
    if (updates.is_best_seller !== undefined) prodUpdates.is_best_seller = Boolean(updates.is_best_seller);

    if (updates.price !== undefined || updates.discounted_price !== undefined) {
      const { data: existingProd, error: fetchErr } = await supabase
        .from('products')
        .select('price, discounted_price')
        .eq('id', id)
        .maybeSingle();

      if (fetchErr || !existingProd) {
        throw new Error('Product not found.');
      }

      const effectiveBasePrice =
        updates.price !== undefined ? parseFloat(updates.price) : Number(existingProd.price);
      if (isNaN(effectiveBasePrice) || effectiveBasePrice < 0) {
        throw new Error('Valid non-negative price is required.');
      }
      if (updates.price !== undefined) {
        prodUpdates.price = parseFloat(effectiveBasePrice.toFixed(2));
      }

      if (updates.discounted_price !== undefined) {
        prodUpdates.discounted_price = parseDiscountedPrice(
          updates.discounted_price,
          effectiveBasePrice
        );
      } else if (existingProd.discounted_price !== null && existingProd.discounted_price !== undefined) {
        parseDiscountedPrice(existingProd.discounted_price, effectiveBasePrice);
      }
    }

    const { data: product, error: prodErr } = await supabase
      .from('products')
      .update(prodUpdates)
      .eq('id', id)
      .select()
      .single();

    if (prodErr) throw new Error(prodErr.message);

    // Update images if provided
    if (updates.images && Array.isArray(updates.images)) {
      await supabase.from('product_images').delete().eq('product_id', id);
      const validImages = updates.images.slice(0, 5);
      if (validImages.length > 0) {
        const imageRecords = validImages.map((imgUrl, idx) => ({
          product_id: id,
          image_url: imgUrl,
          display_order: idx + 1
        }));
        await supabase.from('product_images').insert(imageRecords);
      }
      product.images = validImages;
    }

    return product;
  }

  async deleteProduct(id) {
    ensureSupabase();
    // Soft delete to protect historical order data
    const { data, error } = await supabase
      .from('products')
      .update({ is_active: false, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return { success: true, message: 'Product archived successfully' };
  }

  async updateStock(id, newQuantity) {
    ensureSupabase();
    const qty = parseInt(newQuantity, 10);
    if (isNaN(qty) || qty < 0) throw new Error('Quantity must be a non-negative number');

    const { data, error } = await supabase
      .from('products')
      .update({ quantity: qty, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  }

  async getStockAlerts() {
    ensureSupabase();
    const { data, error } = await supabase
      .from('products')
      .select(`
        id,
        item_id,
        name,
        quantity,
        category_id,
        categories ( name )
      `)
      .eq('is_active', true)
      .lte('quantity', 10)
      .order('quantity', { ascending: true })
      .order('name', { ascending: true });

    if (error) throw new Error(error.message);

    const items = (data || []).map((p) => ({
      id: p.id,
      item_id: p.item_id,
      name: p.name,
      quantity: Number(p.quantity),
      category_id: p.category_id,
      category_name: p.categories?.name || 'Uncategorized'
    }));

    const out_of_stock = items.filter((p) => p.quantity === 0);
    const critical_low = items.filter((p) => p.quantity >= 1 && p.quantity <= 5);
    const low_stock = items.filter((p) => p.quantity >= 6 && p.quantity <= 10);

    return {
      out_of_stock,
      critical_low,
      low_stock,
      total_alerts: items.length
    };
  }

  // =========================================================================
  // ORDERS & CHECKOUT (Atomic Transaction, Linked to Customer Account, Payment on Hold)
  // =========================================================================
  async createOrder({ user_id, customer_name, phone, email, delivery_address, items, notes }) {
    ensureSupabase();

    if (!user_id) {
      throw new Error('Authentication required: Customers must be logged in to place an order.');
    }
    if (!customer_name || !phone || !email || !delivery_address) {
      throw new Error('Please provide complete customer name, phone number, email, and delivery address.');
    }
    if (!Array.isArray(items) || items.length === 0) {
      throw new Error('Order must contain at least one item.');
    }

    // Try executing the PostgreSQL atomic RPC function
    const { data: rpcResult, error: rpcError } = await supabase.rpc('create_order_atomic', {
      p_user_id: user_id,
      p_customer_name: customer_name.trim(),
      p_phone: phone.trim(),
      p_email: email.trim(),
      p_delivery_address: delivery_address.trim(),
      p_notes: notes || '',
      p_items: items
    });

    if (!rpcError && rpcResult) {
      return rpcResult;
    }

    // Fallback: If RPC function is not yet installed in Supabase SQL editor, execute secure server transaction
    if (rpcError) {
      console.warn('RPC create_order_atomic failed, using direct verified server transaction:', rpcError.message);
    }

    // 1. Fetch real prices and stock from Supabase products table
    let subtotal = 0;
    const validatedItems = [];

    for (const item of items) {
      const { data: product, error: fetchErr } = await supabase
        .from('products')
        .select('id, item_id, name, price, discounted_price, quantity, is_active')
        .eq('id', item.product_id)
        .single();

      if (fetchErr || !product) {
        throw new Error(`Product not found (ID: ${item.product_id})`);
      }
      if (!product.is_active) {
        throw new Error(`Product "${product.name}" is no longer available.`);
      }
      if (product.quantity < item.quantity) {
        throw new Error(`Insufficient stock for "${product.name}". Available: ${product.quantity}, Requested: ${item.quantity}`);
      }

      const unitPrice = getEffectiveUnitPrice(product.price, product.discounted_price);
      const lineTotal = parseFloat((unitPrice * item.quantity).toFixed(2));
      subtotal += lineTotal;

      validatedItems.push({
        product,
        unitPrice,
        quantity: item.quantity,
        lineTotal
      });
    }

    // 2. Deduct stock safely
    for (const v of validatedItems) {
      const newStock = v.product.quantity - v.quantity;
      await supabase
        .from('products')
        .update({ quantity: newStock, updated_at: new Date().toISOString() })
        .eq('id', v.product.id);
    }

    // 3. Create Order
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const orderNumber = `TSC-ORD-${dateStr}-${randomSuffix}`;

    const { data: order, error: orderErr } = await supabase
      .from('orders')
      .insert([
        {
          order_number: orderNumber,
          user_id,
          customer_name: customer_name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          delivery_address: delivery_address.trim(),
          subtotal: parseFloat(subtotal.toFixed(2)),
          shipping_fee: 0.0,
          total_amount: parseFloat(subtotal.toFixed(2)),
          order_status: 'Pending',
          payment_status: 'Pending', // STRICT COMPLIANCE: Payment is ON HOLD
          notes: notes || ''
        }
      ])
      .select()
      .single();

    if (orderErr) throw new Error(orderErr.message);

    // 4. Create Order Items Snapshots
    const orderItemRecords = validatedItems.map((v) => ({
      order_id: order.id,
      product_id: v.product.id,
      product_name_snapshot: v.product.name,
      item_id_snapshot: v.product.item_id,
      unit_price: v.unitPrice,
      quantity: v.quantity,
      line_total: v.lineTotal
    }));

    await supabase.from('order_items').insert(orderItemRecords);

    return {
      ...order,
      items: orderItemRecords
    };
  }

  async getOrders({ user_id, status, search, isAdmin = false } = {}) {
    ensureSupabase();
    let query = supabase
      .from('orders')
      .select(`
        *,
        order_items (
          id,
          product_id,
          product_name_snapshot,
          item_id_snapshot,
          unit_price,
          quantity,
          line_total
        )
      `)
      .order('created_at', { ascending: false });

    // Customer can only view their own orders
    if (!isAdmin && user_id) {
      query = query.eq('user_id', user_id);
    }

    if (status && status !== 'all') {
      query = query.ilike('order_status', status);
    }

    if (search && search.trim()) {
      const q = search.trim();
      query = query.or(`order_number.ilike.%${q}%,customer_name.ilike.%${q}%,phone.ilike.%${q}%,email.ilike.%${q}%`);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return data || [];
  }

  async getOrderById(id, requestingUserId = null, isAdmin = false) {
    ensureSupabase();
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

    let query = supabase
      .from('orders')
      .select(`
        *,
        order_items (
          id,
          product_id,
          product_name_snapshot,
          item_id_snapshot,
          unit_price,
          quantity,
          line_total
        )
      `);

    if (isUuid) {
      query = query.eq('id', id);
    } else {
      query = query.eq('order_number', id);
    }

    const { data, error } = await query.maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) return null;

    // Security check: Customer can only view their own order
    if (!isAdmin && requestingUserId && data.user_id !== requestingUserId) {
      throw new Error('Access denied: You are not authorized to view this order.');
    }

    return data;
  }

  async updateOrderStatus(id, newStatus) {
    ensureSupabase();
    const validStatuses = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
    if (!validStatuses.includes(newStatus)) {
      throw new Error(`Invalid order status. Allowed: ${validStatuses.join(', ')}`);
    }

    const { data, error } = await supabase
      .from('orders')
      .update({ order_status: newStatus, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  }

  // =========================================================================
  // POS BILLING (Real Supabase Transactions & Stock Deduction)
  // =========================================================================
  formatBillRecord(tx) {
    if (!tx) return null;
    const subtotal = Number(tx.subtotal) || 0;
    const totalAmount = Number(tx.total_amount) || 0;
    const amountReceived = Number(tx.amount_received) || 0;
    const discountAmount = parseFloat(Math.max(0, subtotal - totalAmount).toFixed(2));
    const remainingBalance = parseFloat((amountReceived - totalAmount).toFixed(2));

    return {
      ...tx,
      subtotal,
      total_amount: totalAmount,
      final_amount: totalAmount,
      discount_amount: discountAmount,
      amount_received: amountReceived,
      change_returned: Number(tx.change_returned) || 0,
      remaining_balance: remainingBalance,
      items: tx.pos_transaction_items || tx.items || []
    };
  }

  async createBill({
    customer_name,
    customer_phone,
    items,
    discount_type = 'percentage',
    discount_value = 0,
    amount_received = 0,
    payment_mode = 'Cash',
    cashier_id = null
  }) {
    ensureSupabase();

    if (!Array.isArray(items) || items.length === 0) {
      throw new Error('Bill must contain at least one item.');
    }

    // Aggregate requested quantities per product to accurately validate stock
    const qtyByProductId = new Map();
    for (const item of items) {
      const qty = parseInt(item?.quantity, 10);
      if (!item?.product_id || isNaN(qty) || qty <= 0) {
        throw new Error('Each bill item must have a valid product and positive quantity.');
      }
      qtyByProductId.set(
        item.product_id,
        (qtyByProductId.get(item.product_id) || 0) + qty
      );
    }

    const productMap = new Map();
    for (const [productId, totalQty] of qtyByProductId.entries()) {
      const { data: product, error: fetchErr } = await supabase
        .from('products')
        .select('id, item_id, name, price, discounted_price, quantity, is_active')
        .eq('id', productId)
        .single();

      if (fetchErr || !product) {
        throw new Error(`Product not found (ID: ${productId})`);
      }
      if (!product.is_active) {
        throw new Error(`Product "${product.name}" is inactive and cannot be billed.`);
      }
      if (Number(product.quantity) < totalQty) {
        throw new Error(
          `Insufficient stock for "${product.name}". Available: ${product.quantity}, Requested: ${totalQty}`
        );
      }

      productMap.set(productId, {
        product,
        totalQty,
        unitPrice: getEffectiveUnitPrice(product.price, product.discounted_price)
      });
    }

    let subtotal = 0;
    const validatedLines = [];
    for (const item of items) {
      const qty = parseInt(item.quantity, 10);
      const entry = productMap.get(item.product_id);
      const lineTotal = parseFloat((entry.unitPrice * qty).toFixed(2));
      subtotal += lineTotal;
      validatedLines.push({
        product: entry.product,
        unitPrice: entry.unitPrice,
        quantity: qty,
        lineTotal
      });
    }

    subtotal = parseFloat(subtotal.toFixed(2));
    const validDiscountType = discount_type === 'fixed' ? 'fixed' : 'percentage';
    const rawDiscountVal = Math.max(0, parseFloat(discount_value) || 0);
    let discountAmount =
      validDiscountType === 'percentage'
        ? (subtotal * Math.min(rawDiscountVal, 100)) / 100
        : rawDiscountVal;
    discountAmount = parseFloat(Math.min(discountAmount, subtotal).toFixed(2));

    const totalAmount = parseFloat(Math.max(0, subtotal - discountAmount).toFixed(2));
    const paidAmount = parseFloat(Math.max(0, parseFloat(amount_received) || 0).toFixed(2));
    const remainingBalance = parseFloat((paidAmount - totalAmount).toFixed(2));
    const changeReturned = parseFloat(Math.max(0, remainingBalance).toFixed(2));

    const allowedPaymentModes = ['Cash', 'UPI', 'Card', 'Other'];
    const safePaymentMode = allowedPaymentModes.includes(payment_mode) ? payment_mode : 'Cash';

    // Deduct stock for each distinct product
    for (const entry of productMap.values()) {
      const newStock = Number(entry.product.quantity) - entry.totalQty;
      const { error: stockErr } = await supabase
        .from('products')
        .update({ quantity: newStock, updated_at: new Date().toISOString() })
        .eq('id', entry.product.id);

      if (stockErr) throw new Error(stockErr.message);
    }

    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const billNumber = `TSC-BILL-${dateStr}-${randomSuffix}`;

    const { data: tx, error: txErr } = await supabase
      .from('pos_transactions')
      .insert([
        {
          bill_number: billNumber,
          customer_name: (customer_name || 'Walk-in Customer').trim() || 'Walk-in Customer',
          customer_phone: (customer_phone || '').trim(),
          subtotal,
          discount_type: validDiscountType,
          discount_value: rawDiscountVal,
          total_amount: totalAmount,
          amount_received: paidAmount,
          change_returned: changeReturned,
          payment_mode: safePaymentMode,
          cashier_id: cashier_id || null,
          status: 'Completed'
        }
      ])
      .select()
      .single();

    if (txErr) throw new Error(txErr.message);

    const itemRecords = validatedLines.map((line) => ({
      pos_transaction_id: tx.id,
      product_id: line.product.id,
      item_id_snapshot: line.product.item_id,
      product_name_snapshot: line.product.name,
      unit_price: line.unitPrice,
      quantity: line.quantity,
      line_total: line.lineTotal
    }));

    const { data: insertedItems, error: itemsErr } = await supabase
      .from('pos_transaction_items')
      .insert(itemRecords)
      .select();

    if (itemsErr) throw new Error(itemsErr.message);

    return this.formatBillRecord({
      ...tx,
      items: insertedItems || itemRecords
    });
  }

  async getBills({ search, date } = {}) {
    ensureSupabase();
    let query = supabase
      .from('pos_transactions')
      .select(`
        *,
        pos_transaction_items (
          id,
          pos_transaction_id,
          product_id,
          item_id_snapshot,
          product_name_snapshot,
          unit_price,
          quantity,
          line_total
        )
      `)
      .order('created_at', { ascending: false });

    if (search && search.trim()) {
      const q = search.trim();
      query = query.or(
        `bill_number.ilike.%${q}%,customer_name.ilike.%${q}%,customer_phone.ilike.%${q}%`
      );
    }

    if (date && date.trim()) {
      const dayStart = `${date.trim()}T00:00:00.000Z`;
      const dayEnd = `${date.trim()}T23:59:59.999Z`;
      query = query.gte('created_at', dayStart).lte('created_at', dayEnd);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data || []).map((tx) => this.formatBillRecord(tx));
  }

  async getBillById(id) {
    ensureSupabase();
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

    let query = supabase
      .from('pos_transactions')
      .select(`
        *,
        pos_transaction_items (
          id,
          pos_transaction_id,
          product_id,
          item_id_snapshot,
          product_name_snapshot,
          unit_price,
          quantity,
          line_total
        )
      `);

    if (isUuid) {
      query = query.eq('id', id);
    } else {
      query = query.eq('bill_number', id);
    }

    const { data, error } = await query.maybeSingle();
    if (error) throw new Error(error.message);
    return this.formatBillRecord(data);
  }

  // =========================================================================
  // ANALYTICS (Real Database Aggregations - Zero Hardcoded Numbers)
  // =========================================================================
  async getAnalytics() {
    ensureSupabase();

    // 1. Products counts
    const { count: totalProducts } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true);

    const { count: lowStockCount } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true)
      .gt('quantity', 0)
      .lte('quantity', 5);

    const { count: outOfStockCount } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true)
      .eq('quantity', 0);

    // 2. Categories count
    const { count: totalCategories } = await supabase
      .from('categories')
      .select('*', { count: 'exact', head: true });

    // 3. Orders counts
    const { data: allOrders } = await supabase
      .from('orders')
      .select(`
        id,
        total_amount,
        order_status,
        payment_status,
        created_at,
        order_items (
          product_id,
          product_name_snapshot,
          item_id_snapshot,
          quantity,
          line_total
        )
      `);

    const orders = allOrders || [];
    const totalOrders = orders.length;
    const pendingOrders = orders.filter((o) => o.order_status === 'Pending').length;
    const completedOrders = orders.filter((o) => o.order_status === 'Delivered' || o.order_status === 'Confirmed').length;

    // Financial Strictness: Genuine Paid Revenue vs Pending Online Orders Value
    const paidRevenue = orders
      .filter((o) => o.payment_status === 'Paid')
      .reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);

    const pendingOrdersValue = orders
      .filter((o) => o.payment_status === 'Pending')
      .reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);

    // Sales by time window
    const now = new Date();
    const todayStr = now.toISOString().slice(0, 10);
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const todaySales = orders
      .filter((o) => o.created_at.startsWith(todayStr) && o.payment_status === 'Paid')
      .reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);

    const weeklySales = orders
      .filter((o) => new Date(o.created_at) >= oneWeekAgo && o.payment_status === 'Paid')
      .reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);

    const monthlySales = orders
      .filter((o) => new Date(o.created_at) >= oneMonthAgo && o.payment_status === 'Paid')
      .reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);

    // Best-sellers aggregation
    const productSalesMap = {};
    for (const o of orders) {
      for (const item of o.order_items || []) {
        const id = item.product_id || item.item_id_snapshot;
        if (!productSalesMap[id]) {
          productSalesMap[id] = {
            product_id: item.product_id,
            name: item.product_name_snapshot,
            item_id: item.item_id_snapshot,
            units_sold: 0,
            total_revenue: 0
          };
        }
        productSalesMap[id].units_sold += Number(item.quantity) || 0;
        productSalesMap[id].total_revenue += Number(item.line_total) || 0;
      }
    }

    const bestSellers = Object.values(productSalesMap).sort((a, b) => b.units_sold - a.units_sold);

    // Daily trends (last 7 days)
    const dailyTrends = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dateKey = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

      const dayPaid = orders
        .filter((o) => o.created_at.startsWith(dateKey) && o.payment_status === 'Paid')
        .reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);

      const dayPending = orders
        .filter((o) => o.created_at.startsWith(dateKey) && o.payment_status === 'Pending')
        .reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);

      dailyTrends.push({
        date: dateKey,
        label,
        paid_revenue: dayPaid,
        pending_order_value: dayPending,
        total_orders: orders.filter((o) => o.created_at.startsWith(dateKey)).length
      });
    }

    return {
      overview: {
        total_products: totalProducts || 0,
        total_categories: totalCategories || 0,
        total_orders: totalOrders,
        pending_orders: pendingOrders,
        completed_orders: completedOrders,
        low_stock_count: lowStockCount || 0,
        out_of_stock_count: outOfStockCount || 0,
        today_sales: parseFloat(todaySales.toFixed(2)),
        weekly_sales: parseFloat(weeklySales.toFixed(2)),
        monthly_sales: parseFloat(monthlySales.toFixed(2)),
        actual_paid_revenue: parseFloat(paidRevenue.toFixed(2)),
        pending_orders_value: parseFloat(pendingOrdersValue.toFixed(2))
      },
      best_sellers: bestSellers.slice(0, 5),
      daily_trends: dailyTrends
    };
  }

  // =========================================================================
  // AUTHENTICATION HELPER
  // =========================================================================
  async loginWithSupabase(email, password) {
    ensureSupabase();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error || !data?.user) {
      throw new Error(error?.message || 'Invalid email or password');
    }

    // Fetch profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('id, full_name, email, phone, role')
      .eq('id', data.user.id)
      .maybeSingle();

    return {
      user: {
        id: data.user.id,
        email: data.user.email,
        full_name: profile?.full_name || data.user.user_metadata?.full_name || 'Customer',
        phone: profile?.phone || data.user.user_metadata?.phone || '',
        role: profile?.role || 'customer'
      },
      token: data.session?.access_token
    };
  }

  async registerCustomer(email, password, fullName, phone) {
    ensureSupabase();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          phone: phone || ''
        }
      }
    });

    if (error || !data?.user) {
      throw new Error(error?.message || 'Registration failed');
    }

    // Ensure profile row exists
    await supabase
      .from('profiles')
      .upsert({
        id: data.user.id,
        email: data.user.email,
        full_name: fullName,
        phone: phone || '',
        role: 'customer' // Strictly customer
      });

    return {
      user: {
        id: data.user.id,
        email: data.user.email,
        full_name: fullName,
        phone: phone || '',
        role: 'customer'
      },
      token: data.session?.access_token
    };
  }

  async forgotPassword(email, redirectTo) {
    ensureSupabase();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo
    });

    if (error) {
      throw new Error(error.message);
    }
    return true;
  }

  async resetPassword({ accessToken, tokenHash, newPassword }) {
    ensureSupabase();
    let userId = null;

    if (tokenHash) {
      const { data, error } = await supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type: 'recovery'
      });
      if (error || !data?.user) {
        throw new Error(error?.message || 'Invalid or expired password reset link.');
      }
      userId = data.user.id;
    } else if (accessToken) {
      const { data, error } = await supabase.auth.getUser(accessToken);
      if (error || !data?.user) {
        throw new Error(error?.message || 'Invalid or expired password reset session.');
      }
      userId = data.user.id;
    } else {
      throw new Error('Password reset token is required.');
    }

    const { error: updateErr } = await supabase.auth.admin.updateUserById(userId, {
      password: newPassword
    });

    if (updateErr) {
      throw new Error(updateErr.message);
    }
    return true;
  }
}

module.exports = new DataService();
