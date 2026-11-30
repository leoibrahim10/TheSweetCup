// backend/services/dataService.js
// MongoDB-exclusive Data Service for The Sweet Cup
// Zero local mock data or fictional inventory. Communicates directly with MongoDB.

const crypto = require('crypto');
const { getDb, COLLECTIONS } = require('../config/mongodb');
const {
  hashPassword,
  verifyPassword,
  signToken,
  verifyToken,
  hashResetToken
} = require('../utils/security');

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function stripMongoId(doc) {
  if (!doc) return null;
  const { _id, ...rest } = doc;
  return rest;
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

function formatProductRecord(p, categoryMap = null) {
  if (!p) return null;
  const clean = stripMongoId(p);
  const images = Array.isArray(clean.images) ? clean.images.slice(0, 5) : [];
  const categoryName =
    (categoryMap && categoryMap.get(clean.category_id)?.name) ||
    clean.category_name ||
    'Uncategorized';

  return {
    id: clean.id,
    item_id: clean.item_id,
    category_id: clean.category_id,
    category_name: categoryName,
    name: clean.name,
    description: clean.description || '',
    price: Number(clean.price),
    discounted_price:
      clean.discounted_price !== null && clean.discounted_price !== undefined
        ? Number(clean.discounted_price)
        : null,
    quantity: Number(clean.quantity),
    is_active: Boolean(clean.is_active),
    is_featured: Boolean(clean.is_featured),
    is_best_seller: Boolean(clean.is_best_seller),
    images,
    created_at: clean.created_at,
    updated_at: clean.updated_at
  };
}

function formatOrderRecord(o) {
  if (!o) return null;
  const clean = stripMongoId(o);
  const items = Array.isArray(clean.items)
    ? clean.items
    : Array.isArray(clean.order_items)
      ? clean.order_items
      : [];

  return {
    ...clean,
    subtotal: Number(clean.subtotal) || 0,
    shipping_fee: Number(clean.shipping_fee) || 0,
    total_amount: Number(clean.total_amount) || 0,
    items,
    order_items: items
  };
}

class DataService {
  // =========================================================================
  // CATEGORIES
  // =========================================================================
  async getCategories() {
    const db = await getDb();
    const docs = await db
      .collection(COLLECTIONS.CATEGORIES)
      .find({}, { projection: { _id: 0 } })
      .sort({ display_order: 1, created_at: 1 })
      .toArray();
    return docs || [];
  }

  async getCategoryById(id) {
    const db = await getDb();
    const doc = await db
      .collection(COLLECTIONS.CATEGORIES)
      .findOne({ id }, { projection: { _id: 0 } });
    return doc || null;
  }

  async createCategory({ name, description, image_url }) {
    const db = await getDb();
    const trimmedName = String(name || '').trim();
    if (!trimmedName) {
      throw new Error('Category name is required');
    }

    const slug = trimmedName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const existing = await db.collection(COLLECTIONS.CATEGORIES).findOne({
      $or: [{ slug }, { name: new RegExp(`^${escapeRegex(trimmedName)}$`, 'i') }]
    });
    if (existing) {
      throw new Error(`Category "${trimmedName}" already exists.`);
    }

    const maxRow = await db
      .collection(COLLECTIONS.CATEGORIES)
      .find({}, { projection: { display_order: 1 } })
      .sort({ display_order: -1 })
      .limit(1)
      .next();

    const nextCategoryNumber = Math.max(0, Number(maxRow?.display_order) || 0) + 1;
    const now = new Date().toISOString();

    const doc = {
      id: crypto.randomUUID(),
      name: trimmedName,
      slug,
      description: description || '',
      image_url: image_url || '',
      display_order: nextCategoryNumber,
      created_at: now,
      updated_at: now
    };

    await db.collection(COLLECTIONS.CATEGORIES).insertOne({ ...doc });
    return doc;
  }

  async updateCategory(id, updates = {}) {
    const db = await getDb();
    const payload = {
      updated_at: new Date().toISOString()
    };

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

    const updated = await db.collection(COLLECTIONS.CATEGORIES).findOneAndUpdate(
      { id },
      { $set: payload },
      { returnDocument: 'after', projection: { _id: 0 } }
    );

    if (!updated) {
      throw new Error('Category not found.');
    }
    return updated;
  }

  async deleteCategory(id) {
    const db = await getDb();
    const activeCount = await db
      .collection(COLLECTIONS.PRODUCTS)
      .countDocuments({ category_id: id, is_active: true });

    if (activeCount > 0) {
      throw new Error(
        `Cannot delete category. There are ${activeCount} active products assigned to it. Please reassign or archive those products first.`
      );
    }

    const res = await db.collection(COLLECTIONS.CATEGORIES).deleteOne({ id });
    if (res.deletedCount === 0) {
      throw new Error('Category not found.');
    }
    return true;
  }

  // =========================================================================
  // PRODUCTS (Real MongoDB stock & pricing, max 5 images)
  // =========================================================================
  async getProducts({ category_id, search, sort, is_active, stock }) {
    const db = await getDb();
    const filter = {};

    if (is_active === 'all') {
      // Return both active and archived products
    } else if (is_active !== undefined) {
      filter.is_active = is_active === 'true' || is_active === true;
    } else {
      filter.is_active = true;
    }

    if (category_id && category_id !== 'all') {
      filter.category_id = category_id;
    }

    if (search && search.trim()) {
      const rx = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ name: rx }, { item_id: rx }, { description: rx }];
    }

    if (stock === 'in_stock') {
      filter.quantity = { $gt: 0 };
    } else if (stock === 'out_of_stock') {
      filter.quantity = 0;
    } else if (stock === 'low_stock') {
      filter.quantity = { $gt: 0, $lte: 5 };
    }

    let sortSpec = { created_at: -1 };
    if (sort === 'price_asc') {
      sortSpec = { price: 1 };
    } else if (sort === 'price_desc') {
      sortSpec = { price: -1 };
    } else if (sort === 'name') {
      sortSpec = { name: 1 };
    }

    const [products, categories] = await Promise.all([
      db
        .collection(COLLECTIONS.PRODUCTS)
        .find(filter, { projection: { _id: 0 } })
        .sort(sortSpec)
        .toArray(),
      db
        .collection(COLLECTIONS.CATEGORIES)
        .find({}, { projection: { _id: 0, id: 1, name: 1, slug: 1 } })
        .toArray()
    ]);

    const categoryMap = new Map(categories.map((c) => [c.id, c]));
    const formatted = (products || []).map((p) => formatProductRecord(p, categoryMap));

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
    const db = await getDb();
    const product = await db
      .collection(COLLECTIONS.PRODUCTS)
      .findOne({ $or: [{ id }, { item_id: id }] }, { projection: { _id: 0 } });

    if (!product) return null;

    const category = product.category_id
      ? await db
          .collection(COLLECTIONS.CATEGORIES)
          .findOne({ id: product.category_id }, { projection: { _id: 0, id: 1, name: 1 } })
      : null;

    const categoryMap = category ? new Map([[category.id, category]]) : null;
    return formatProductRecord(product, categoryMap);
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
    const db = await getDb();
    const parsedPrice = parseFloat(price);
    if (isNaN(parsedPrice) || parsedPrice < 0) {
      throw new Error('Valid non-negative price is required.');
    }
    const parsedDiscountedPrice = parseDiscountedPrice(discounted_price, parsedPrice);

    const existingProducts = await db
      .collection(COLLECTIONS.PRODUCTS)
      .find({}, { projection: { _id: 0, item_id: 1 } })
      .toArray();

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

    const validImages = Array.isArray(images) ? images.slice(0, 5) : [];
    const now = new Date().toISOString();

    const doc = {
      id: crypto.randomUUID(),
      item_id: generatedItemId,
      category_id,
      name: name.trim(),
      description: description || '',
      price: parseFloat(parsedPrice.toFixed(2)),
      discounted_price: parsedDiscountedPrice,
      quantity: parseInt(quantity, 10) || 0,
      is_active: true,
      is_featured: Boolean(is_featured),
      is_best_seller: Boolean(is_best_seller),
      images: validImages,
      created_at: now,
      updated_at: now
    };

    await db.collection(COLLECTIONS.PRODUCTS).insertOne({ ...doc });
    return formatProductRecord(doc);
  }

  async updateProduct(id, updates = {}) {
    const db = await getDb();
    const existingProd = await db
      .collection(COLLECTIONS.PRODUCTS)
      .findOne({ id }, { projection: { _id: 0 } });

    if (!existingProd) {
      throw new Error('Product not found.');
    }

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
      } else if (
        existingProd.discounted_price !== null &&
        existingProd.discounted_price !== undefined
      ) {
        parseDiscountedPrice(existingProd.discounted_price, effectiveBasePrice);
      }
    }

    if (updates.images && Array.isArray(updates.images)) {
      prodUpdates.images = updates.images.slice(0, 5);
    }

    const updated = await db.collection(COLLECTIONS.PRODUCTS).findOneAndUpdate(
      { id },
      { $set: prodUpdates },
      { returnDocument: 'after', projection: { _id: 0 } }
    );

    return formatProductRecord(updated);
  }

  async deleteProduct(id) {
    const db = await getDb();
    const updated = await db.collection(COLLECTIONS.PRODUCTS).findOneAndUpdate(
      { id },
      { $set: { is_active: false, updated_at: new Date().toISOString() } },
      { returnDocument: 'after' }
    );
    if (!updated) {
      throw new Error('Product not found.');
    }
    return { success: true, message: 'Product archived successfully' };
  }

  async updateStock(id, newQuantity) {
    const db = await getDb();
    const qty = parseInt(newQuantity, 10);
    if (isNaN(qty) || qty < 0) throw new Error('Quantity must be a non-negative number');

    const updated = await db.collection(COLLECTIONS.PRODUCTS).findOneAndUpdate(
      { id },
      { $set: { quantity: qty, updated_at: new Date().toISOString() } },
      { returnDocument: 'after', projection: { _id: 0 } }
    );
    if (!updated) {
      throw new Error('Product not found.');
    }
    return formatProductRecord(updated);
  }

  async getStockAlerts() {
    const db = await getDb();
    const [products, categories] = await Promise.all([
      db
        .collection(COLLECTIONS.PRODUCTS)
        .find(
          { is_active: true, quantity: { $lte: 10 } },
          { projection: { _id: 0, id: 1, item_id: 1, name: 1, quantity: 1, category_id: 1 } }
        )
        .sort({ quantity: 1, name: 1 })
        .toArray(),
      db
        .collection(COLLECTIONS.CATEGORIES)
        .find({}, { projection: { _id: 0, id: 1, name: 1 } })
        .toArray()
    ]);

    const categoryMap = new Map(categories.map((c) => [c.id, c]));
    const items = (products || []).map((p) => ({
      id: p.id,
      item_id: p.item_id,
      name: p.name,
      quantity: Number(p.quantity),
      category_id: p.category_id,
      category_name: categoryMap.get(p.category_id)?.name || 'Uncategorized'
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
  // ORDERS & CHECKOUT (Atomic Stock Deduction, Linked to Account, Payment on Hold)
  // =========================================================================
  async _deductStockAtomically(db, qtyByProductId) {
    const deducted = [];
    const productMap = new Map();
    const now = new Date().toISOString();

    try {
      for (const [productId, totalQty] of qtyByProductId.entries()) {
        const updatedProduct = await db.collection(COLLECTIONS.PRODUCTS).findOneAndUpdate(
          { id: productId, is_active: true, quantity: { $gte: totalQty } },
          { $inc: { quantity: -totalQty }, $set: { updated_at: now } },
          { returnDocument: 'before', projection: { _id: 0 } }
        );

        if (!updatedProduct) {
          const existing = await db
            .collection(COLLECTIONS.PRODUCTS)
            .findOne({ id: productId }, { projection: { _id: 0 } });
          if (!existing) {
            throw new Error(`Product not found (ID: ${productId})`);
          }
          if (!existing.is_active) {
            throw new Error(`Product "${existing.name}" is no longer available.`);
          }
          throw new Error(
            `Insufficient stock for "${existing.name}". Available: ${existing.quantity}, Requested: ${totalQty}`
          );
        }

        deducted.push({ id: productId, quantity: totalQty });
        productMap.set(productId, {
          product: updatedProduct,
          totalQty,
          unitPrice: getEffectiveUnitPrice(updatedProduct.price, updatedProduct.discounted_price)
        });
      }

      return { productMap, deducted };
    } catch (err) {
      await this._rollbackStock(db, deducted);
      throw err;
    }
  }

  async _rollbackStock(db, deducted) {
    const now = new Date().toISOString();
    for (const entry of deducted) {
      await db
        .collection(COLLECTIONS.PRODUCTS)
        .updateOne({ id: entry.id }, { $inc: { quantity: entry.quantity }, $set: { updated_at: now } })
        .catch(() => {});
    }
  }

  async createOrder({ user_id, customer_name, phone, email, delivery_address, items, notes }) {
    const db = await getDb();

    if (!user_id) {
      throw new Error('Authentication required: Customers must be logged in to place an order.');
    }
    if (!customer_name || !phone || !email || !delivery_address) {
      throw new Error(
        'Please provide complete customer name, phone number, email, and delivery address.'
      );
    }
    if (!Array.isArray(items) || items.length === 0) {
      throw new Error('Order must contain at least one item.');
    }

    const user = await db.collection(COLLECTIONS.USERS).findOne({ id: user_id });
    if (!user) {
      throw new Error(`Customer account not found for ID: ${user_id}`);
    }

    const qtyByProductId = new Map();
    for (const item of items) {
      const qty = parseInt(item?.quantity, 10);
      if (!item?.product_id || isNaN(qty) || qty <= 0) {
        throw new Error('Each order item must have a valid product and positive quantity.');
      }
      qtyByProductId.set(item.product_id, (qtyByProductId.get(item.product_id) || 0) + qty);
    }

    const { productMap, deducted } = await this._deductStockAtomically(db, qtyByProductId);

    try {
      let subtotal = 0;
      const orderId = crypto.randomUUID();
      const orderItemRecords = items.map((item) => {
        const qty = parseInt(item.quantity, 10);
        const entry = productMap.get(item.product_id);
        const lineTotal = parseFloat((entry.unitPrice * qty).toFixed(2));
        subtotal += lineTotal;
        return {
          id: crypto.randomUUID(),
          order_id: orderId,
          product_id: entry.product.id,
          product_name_snapshot: entry.product.name,
          item_id_snapshot: entry.product.item_id,
          unit_price: entry.unitPrice,
          quantity: qty,
          line_total: lineTotal
        };
      });

      const totalAmount = parseFloat(subtotal.toFixed(2));
      const now = new Date().toISOString();
      const dateStr = now.slice(0, 10).replace(/-/g, '');
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      const orderNumber = `TSC-ORD-${dateStr}-${randomSuffix}`;

      const orderDoc = {
        id: orderId,
        order_number: orderNumber,
        user_id,
        customer_name: customer_name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        delivery_address: delivery_address.trim(),
        subtotal: totalAmount,
        shipping_fee: 0.0,
        total_amount: totalAmount,
        order_status: 'Pending',
        payment_status: 'Pending', // STRICT COMPLIANCE: Payment is ON HOLD
        notes: notes || '',
        order_items: orderItemRecords,
        created_at: now,
        updated_at: now
      };

      await db.collection(COLLECTIONS.ORDERS).insertOne({ ...orderDoc });

      await db.collection(COLLECTIONS.PAYMENT_RECORDS).insertOne({
        id: crypto.randomUUID(),
        order_id: orderId,
        pos_transaction_id: null,
        amount: totalAmount,
        currency: 'INR',
        payment_gateway: 'On Hold',
        transaction_reference: null,
        payment_status: 'Pending',
        gateway_payload: null,
        created_at: now,
        updated_at: now
      });

      return formatOrderRecord(orderDoc);
    } catch (err) {
      await this._rollbackStock(db, deducted);
      throw err;
    }
  }

  async getOrders({ user_id, status, search, isAdmin = false } = {}) {
    const db = await getDb();
    const filter = {};

    if (!isAdmin && user_id) {
      filter.user_id = user_id;
    }

    if (status && status !== 'all') {
      filter.order_status = new RegExp(`^${escapeRegex(status)}$`, 'i');
    }

    if (search && search.trim()) {
      const rx = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [
        { order_number: rx },
        { customer_name: rx },
        { phone: rx },
        { email: rx }
      ];
    }

    const docs = await db
      .collection(COLLECTIONS.ORDERS)
      .find(filter, { projection: { _id: 0 } })
      .sort({ created_at: -1 })
      .toArray();

    return (docs || []).map(formatOrderRecord);
  }

  async getOrderById(id, requestingUserId = null, isAdmin = false) {
    const db = await getDb();
    const doc = await db
      .collection(COLLECTIONS.ORDERS)
      .findOne({ $or: [{ id }, { order_number: id }] }, { projection: { _id: 0 } });

    if (!doc) return null;

    if (!isAdmin && requestingUserId && doc.user_id !== requestingUserId) {
      throw new Error('Access denied: You are not authorized to view this order.');
    }

    return formatOrderRecord(doc);
  }

  async updateOrderStatus(id, newStatus) {
    const db = await getDb();
    const validStatuses = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
    if (!validStatuses.includes(newStatus)) {
      throw new Error(`Invalid order status. Allowed: ${validStatuses.join(', ')}`);
    }

    const updated = await db.collection(COLLECTIONS.ORDERS).findOneAndUpdate(
      { id },
      { $set: { order_status: newStatus, updated_at: new Date().toISOString() } },
      { returnDocument: 'after', projection: { _id: 0 } }
    );

    if (!updated) {
      throw new Error('Order not found.');
    }
    return formatOrderRecord(updated);
  }

  // =========================================================================
  // POS BILLING (Real MongoDB Transactions & Stock Deduction)
  // =========================================================================
  formatBillRecord(tx) {
    if (!tx) return null;
    const clean = stripMongoId(tx);
    const subtotal = Number(clean.subtotal) || 0;
    const totalAmount = Number(clean.total_amount) || 0;
    const amountReceived = Number(clean.amount_received) || 0;
    const discountAmount = parseFloat(Math.max(0, subtotal - totalAmount).toFixed(2));
    const remainingBalance = parseFloat((amountReceived - totalAmount).toFixed(2));
    const items = clean.pos_transaction_items || clean.items || [];

    return {
      ...clean,
      subtotal,
      total_amount: totalAmount,
      final_amount: totalAmount,
      discount_amount: discountAmount,
      amount_received: amountReceived,
      change_returned: Number(clean.change_returned) || 0,
      remaining_balance: remainingBalance,
      items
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
    const db = await getDb();

    if (!Array.isArray(items) || items.length === 0) {
      throw new Error('Bill must contain at least one item.');
    }

    const qtyByProductId = new Map();
    for (const item of items) {
      const qty = parseInt(item?.quantity, 10);
      if (!item?.product_id || isNaN(qty) || qty <= 0) {
        throw new Error('Each bill item must have a valid product and positive quantity.');
      }
      qtyByProductId.set(item.product_id, (qtyByProductId.get(item.product_id) || 0) + qty);
    }

    const { productMap, deducted } = await this._deductStockAtomically(db, qtyByProductId);

    try {
      let subtotal = 0;
      const billId = crypto.randomUUID();
      const itemRecords = items.map((item) => {
        const qty = parseInt(item.quantity, 10);
        const entry = productMap.get(item.product_id);
        const lineTotal = parseFloat((entry.unitPrice * qty).toFixed(2));
        subtotal += lineTotal;
        return {
          id: crypto.randomUUID(),
          pos_transaction_id: billId,
          product_id: entry.product.id,
          item_id_snapshot: entry.product.item_id,
          product_name_snapshot: entry.product.name,
          unit_price: entry.unitPrice,
          quantity: qty,
          line_total: lineTotal
        };
      });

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

      const now = new Date().toISOString();
      const dateStr = now.slice(0, 10).replace(/-/g, '');
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      const billNumber = `TSC-BILL-${dateStr}-${randomSuffix}`;

      const txDoc = {
        id: billId,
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
        status: 'Completed',
        pos_transaction_items: itemRecords,
        created_at: now,
        updated_at: now
      };

      await db.collection(COLLECTIONS.POS_TRANSACTIONS).insertOne({ ...txDoc });
      return this.formatBillRecord(txDoc);
    } catch (err) {
      await this._rollbackStock(db, deducted);
      throw err;
    }
  }

  async getBills({ search, date } = {}) {
    const db = await getDb();
    const filter = {};

    if (search && search.trim()) {
      const rx = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [
        { bill_number: rx },
        { customer_name: rx },
        { customer_phone: rx }
      ];
    }

    if (date && date.trim()) {
      const dayStart = `${date.trim()}T00:00:00.000Z`;
      const dayEnd = `${date.trim()}T23:59:59.999Z`;
      filter.created_at = { $gte: dayStart, $lte: dayEnd };
    }

    const docs = await db
      .collection(COLLECTIONS.POS_TRANSACTIONS)
      .find(filter, { projection: { _id: 0 } })
      .sort({ created_at: -1 })
      .toArray();

    return (docs || []).map((tx) => this.formatBillRecord(tx));
  }

  async getBillById(id) {
    const db = await getDb();
    const doc = await db
      .collection(COLLECTIONS.POS_TRANSACTIONS)
      .findOne({ $or: [{ id }, { bill_number: id }] }, { projection: { _id: 0 } });
    return this.formatBillRecord(doc);
  }

  // =========================================================================
  // ANALYTICS (Real MongoDB Aggregations - Zero Hardcoded Numbers)
  // =========================================================================
  async getAnalytics() {
    const db = await getDb();

    const [totalProducts, lowStockCount, outOfStockCount, totalCategories, orders] =
      await Promise.all([
        db.collection(COLLECTIONS.PRODUCTS).countDocuments({ is_active: true }),
        db
          .collection(COLLECTIONS.PRODUCTS)
          .countDocuments({ is_active: true, quantity: { $gt: 0, $lte: 5 } }),
        db.collection(COLLECTIONS.PRODUCTS).countDocuments({ is_active: true, quantity: 0 }),
        db.collection(COLLECTIONS.CATEGORIES).countDocuments({}),
        db
          .collection(COLLECTIONS.ORDERS)
          .find(
            {},
            {
              projection: {
                _id: 0,
                id: 1,
                total_amount: 1,
                order_status: 1,
                payment_status: 1,
                created_at: 1,
                order_items: 1
              }
            }
          )
          .toArray()
      ]);

    const allOrders = orders || [];
    const totalOrders = allOrders.length;
    const pendingOrders = allOrders.filter((o) => o.order_status === 'Pending').length;
    const completedOrders = allOrders.filter(
      (o) => o.order_status === 'Delivered' || o.order_status === 'Confirmed'
    ).length;

    const paidRevenue = allOrders
      .filter((o) => o.payment_status === 'Paid')
      .reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);

    const pendingOrdersValue = allOrders
      .filter((o) => o.payment_status === 'Pending')
      .reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);

    const now = new Date();
    const todayStr = now.toISOString().slice(0, 10);
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const todaySales = allOrders
      .filter((o) => o.created_at.startsWith(todayStr) && o.payment_status === 'Paid')
      .reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);

    const weeklySales = allOrders
      .filter((o) => new Date(o.created_at) >= oneWeekAgo && o.payment_status === 'Paid')
      .reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);

    const monthlySales = allOrders
      .filter((o) => new Date(o.created_at) >= oneMonthAgo && o.payment_status === 'Paid')
      .reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);

    const productSalesMap = {};
    for (const o of allOrders) {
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

    const dailyTrends = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dateKey = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric'
      });

      const dayPaid = allOrders
        .filter((o) => o.created_at.startsWith(dateKey) && o.payment_status === 'Paid')
        .reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);

      const dayPending = allOrders
        .filter((o) => o.created_at.startsWith(dateKey) && o.payment_status === 'Pending')
        .reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);

      dailyTrends.push({
        date: dateKey,
        label,
        paid_revenue: dayPaid,
        pending_order_value: dayPending,
        total_orders: allOrders.filter((o) => o.created_at.startsWith(dateKey)).length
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
  // AUTHENTICATION (MongoDB Users + scrypt + JWT)
  // =========================================================================
  async loginUser(email, password) {
    const db = await getDb();
    const normalizedEmail = String(email || '').trim().toLowerCase();

    const user = await db.collection(COLLECTIONS.USERS).findOne({ email: normalizedEmail });
    if (!user || !verifyPassword(password, user.password_hash)) {
      throw new Error('Invalid email or password');
    }

    const token = signToken({
      id: user.id,
      email: user.email,
      role: user.role || 'customer'
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name || 'Customer',
        phone: user.phone || '',
        role: user.role || 'customer'
      },
      token
    };
  }

  async registerCustomer(email, password, fullName, phone) {
    const db = await getDb();
    const normalizedEmail = String(email || '').trim().toLowerCase();

    const existing = await db.collection(COLLECTIONS.USERS).findOne({ email: normalizedEmail });
    if (existing) {
      throw new Error('An account with this email already exists.');
    }

    const now = new Date().toISOString();
    const userDoc = {
      id: crypto.randomUUID(),
      email: normalizedEmail,
      password_hash: hashPassword(password),
      full_name: fullName,
      phone: phone || '',
      role: 'customer', // Strictly customer
      created_at: now,
      updated_at: now
    };

    await db.collection(COLLECTIONS.USERS).insertOne({ ...userDoc });

    const token = signToken({
      id: userDoc.id,
      email: userDoc.email,
      role: 'customer'
    });

    return {
      user: {
        id: userDoc.id,
        email: userDoc.email,
        full_name: userDoc.full_name,
        phone: userDoc.phone,
        role: 'customer'
      },
      token
    };
  }

  async forgotPassword(email, redirectTo) {
    const db = await getDb();
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const user = await db.collection(COLLECTIONS.USERS).findOne({ email: normalizedEmail });

    if (!user) {
      return true;
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const resetTokenHash = hashResetToken(rawToken);
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();

    await db.collection(COLLECTIONS.USERS).updateOne(
      { id: user.id },
      {
        $set: {
          reset_token_hash: resetTokenHash,
          reset_token_expires_at: expiresAt,
          updated_at: new Date().toISOString()
        }
      }
    );

    const separator = redirectTo && redirectTo.includes('?') ? '&' : '?';
    const resetLink = `${redirectTo || 'http://localhost:5173/reset-password'}${separator}token_hash=${rawToken}`;
    console.log(`Password reset link generated for ${normalizedEmail}: ${resetLink}`);
    return true;
  }

  async resetPassword({ accessToken, tokenHash, newPassword }) {
    const db = await getDb();
    let userId = null;

    if (tokenHash) {
      const hashed = hashResetToken(tokenHash);
      const user = await db.collection(COLLECTIONS.USERS).findOne({
        reset_token_hash: hashed,
        reset_token_expires_at: { $gt: new Date().toISOString() }
      });

      if (!user) {
        throw new Error('Invalid or expired password reset link.');
      }
      userId = user.id;
    } else if (accessToken) {
      const decoded = verifyToken(accessToken);
      if (!decoded || !decoded.id) {
        throw new Error('Invalid or expired password reset session.');
      }
      userId = decoded.id;
    } else {
      throw new Error('Password reset token is required.');
    }

    const res = await db.collection(COLLECTIONS.USERS).updateOne(
      { id: userId },
      {
        $set: {
          password_hash: hashPassword(newPassword),
          updated_at: new Date().toISOString()
        },
        $unset: {
          reset_token_hash: '',
          reset_token_expires_at: ''
        }
      }
    );

    if (res.matchedCount === 0) {
      throw new Error('Account not found.');
    }
    return true;
  }
}

module.exports = new DataService();
