// frontend/src/pages/admin/AdminInventoryPage.jsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  AlertTriangle,
  Upload,
  X
} from 'lucide-react';
import { api } from '../../services/api';
import { getProductPricing } from '../../utils/pricing';

export default function AdminInventoryPage() {
  const [inventory, setInventory] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');

  // Modals state
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentProductId, setCurrentProductId] = useState(null);

  // Form State (date_field removed per specification)
  const initialForm = {
    item_id: '',
    name: '',
    category_id: '',
    price: '',
    discounted_price: '',
    quantity: '',
    description: '',
    is_featured: false,
    is_best_seller: false,
    is_active: true,
    images: []
  };
  const [form, setForm] = useState(initialForm);
  const [imageInputUrl, setImageInputUrl] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  // Delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);

  useEffect(() => {
    loadData();
  }, [categoryFilter, stockFilter]);

  async function refreshCategories(preferredCategoryId = null) {
    try {
      const catRes = await api.getCategories();
      if (catRes?.categories) {
        const sorted = [...catRes.categories].sort(
          (a, b) => (Number(a.display_order) || 0) - (Number(b.display_order) || 0)
        );
        setCategories(sorted);
        setForm((prev) => {
          const targetId =
            preferredCategoryId !== null
              ? preferredCategoryId || sorted[0]?.id || ''
              : prev.category_id || sorted[0]?.id || '';
          return { ...prev, category_id: targetId };
        });
      }
    } catch (err) {
      console.error('Failed to load categories:', err);
    }
  }

  async function loadData() {
    setLoading(true);
    try {
      const [invRes, catRes] = await Promise.all([
        api.getInventory({
          category_id: categoryFilter !== 'all' ? categoryFilter : undefined,
          stock: stockFilter !== 'all' ? stockFilter : undefined
        }),
        api.getCategories()
      ]);

      if (invRes?.inventory) setInventory(invRes.inventory);
      if (catRes?.categories) {
        const sorted = [...catRes.categories].sort(
          (a, b) => (Number(a.display_order) || 0) - (Number(b.display_order) || 0)
        );
        setCategories(sorted);
      }
    } catch (err) {
      console.error('Failed to load inventory:', err);
    } finally {
      setLoading(false);
    }
  }

  const handleOpenAddModal = () => {
    setForm({
      ...initialForm,
      category_id: categories.length > 0 ? categories[0].id : ''
    });
    setIsEditing(false);
    setCurrentProductId(null);
    setFormError('');
    setModalOpen(true);
    refreshCategories();
  };

  const handleOpenEditModal = (prod) => {
    setForm({
      item_id: prod.item_id || '',
      name: prod.name || '',
      category_id: prod.category_id || (categories[0]?.id || ''),
      price: prod.price ?? '',
      discounted_price:
        prod.discounted_price !== null && prod.discounted_price !== undefined
          ? prod.discounted_price
          : '',
      quantity: prod.quantity ?? 0,
      description: prod.description || '',
      is_featured: Boolean(prod.is_featured),
      is_best_seller: Boolean(prod.is_best_seller),
      is_active: prod.is_active !== undefined ? Boolean(prod.is_active) : true,
      images: prod.images ? [...prod.images] : []
    });
    setIsEditing(true);
    setCurrentProductId(prod.id);
    setFormError('');
    setModalOpen(true);
    refreshCategories(prod.category_id || '');
  };

  const handleAddImageUrl = () => {
    if (!imageInputUrl.trim()) return;
    if (form.images.length >= 5) {
      setFormError('Maximum 5 images allowed per product.');
      return;
    }
    setForm({ ...form, images: [...form.images, imageInputUrl.trim()] });
    setImageInputUrl('');
    setFormError('');
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (form.images.length >= 5) {
      setFormError('Maximum 5 images allowed per product.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setFormError('Image file exceeds maximum 5MB size limit.');
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const uploadRes = await api.uploadImage({
          file_name: file.name,
          file_data: reader.result,
          content_type: file.type
        });

        if (uploadRes?.image_url) {
          setForm((prev) => ({
            ...prev,
            images: [...prev.images, uploadRes.image_url]
          }));
          setFormError('');
        }
      } catch (err) {
        setFormError('Failed to upload image: ' + err.message);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = (indexToRemove) => {
    setForm({
      ...form,
      images: form.images.filter((_, idx) => idx !== indexToRemove)
    });
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setFormError('Product name is required.');
    if (form.price === '' || isNaN(form.price) || Number(form.price) < 0)
      return setFormError('Valid non-negative price is required.');
    if (
      form.discounted_price !== '' &&
      form.discounted_price !== null &&
      form.discounted_price !== undefined
    ) {
      if (isNaN(form.discounted_price) || Number(form.discounted_price) < 0) {
        return setFormError('Discounted price must be a non-negative number.');
      }
      if (Number(form.discounted_price) >= Number(form.price)) {
        return setFormError('Discounted price must be strictly less than the regular price.');
      }
    }
    if (form.quantity === '' || isNaN(form.quantity) || parseInt(form.quantity, 10) < 0)
      return setFormError('Valid non-negative quantity is required.');
    if (!form.category_id) return setFormError('Please select a category.');

    setSaving(true);
    setFormError('');

    const payload = {
      name: form.name,
      category_id: form.category_id,
      price: Number(form.price),
      discounted_price:
        form.discounted_price === '' ||
        form.discounted_price === null ||
        form.discounted_price === undefined
          ? null
          : Number(form.discounted_price),
      quantity: parseInt(form.quantity, 10),
      description: form.description,
      is_featured: form.is_featured,
      is_best_seller: form.is_best_seller,
      is_active: form.is_active,
      images: form.images
    };

    try {
      if (isEditing) {
        await api.updateProduct(currentProductId, payload);
      } else {
        await api.createProduct(payload);
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      setFormError(err.message || 'Error saving product');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!productToDelete) return;
    try {
      await api.deleteProduct(productToDelete.id);
      setDeleteModalOpen(false);
      setProductToDelete(null);
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const filteredInventory = inventory.filter((prod) => {
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase().trim();
    return (
      (prod.item_id && prod.item_id.toLowerCase().includes(q)) ||
      (prod.name && prod.name.toLowerCase().includes(q)) ||
      (prod.description && prod.description.toLowerCase().includes(q)) ||
      (prod.category_name && prod.category_name.toLowerCase().includes(q))
    );
  });

  return (
    <div className="admin-inventory-page">
      {/* Header */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '16px',
          marginBottom: '28px'
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.9rem', color: 'var(--text-main)', margin: '0 0 6px' }}>
            Inventory Management
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', margin: 0 }}>
            Manage verified stationery products, stock counts, item IDs, and up to 5 image uploads.
          </p>
        </div>

        <button onClick={handleOpenAddModal} className="btn btn-primary">
          <Plus size={18} />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Search and Filters Bar */}
      <div
        className="sweet-card"
        style={{
          padding: '20px',
          backgroundColor: '#FFFFFF',
          marginBottom: '28px',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '16px',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        {/* Search */}
        <div style={{ position: 'relative', flex: '1 1 260px', minWidth: '240px' }}>
          <input
            type="text"
            placeholder="Search by Item ID, Name, Description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="form-input"
            style={{ paddingLeft: '38px', borderRadius: 'var(--radius-full)' }}
          />
          <Search size={18} color="#EC407A" style={{ position: 'absolute', left: '14px', top: '13px' }} />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              style={{ position: 'absolute', right: '12px', top: '12px', background: 'none', border: 'none' }}
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Category Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <label style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-muted)' }}>Category:</label>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="form-select"
            style={{ width: 'auto', borderRadius: 'var(--radius-full)', padding: '8px 16px' }}
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Stock Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <label style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-muted)' }}>Stock:</label>
          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value)}
            className="form-select"
            style={{ width: 'auto', borderRadius: 'var(--radius-full)', padding: '8px 16px' }}
          >
            <option value="all">All Stock Statuses</option>
            <option value="in_stock">In Stock Only</option>
            <option value="low_stock">Low Stock (≤ 5 units)</option>
            <option value="out_of_stock">Out of Stock (0 units)</option>
          </select>
        </div>
      </div>

      {/* Inventory Table (Zero date_field) */}
      <div className="sweet-card" style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-xl)', overflow: 'hidden' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px' }}>
            <span style={{ color: 'var(--pink-600)', fontWeight: 700 }}>Loading inventory records from Supabase...</span>
          </div>
        ) : filteredInventory.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
            No products in catalog yet. Click "Add New Product" to add your first item.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--pink-50)', color: 'var(--text-muted)', borderBottom: '2px solid var(--border-color)' }}>
                  <th style={{ padding: '14px 16px' }}>Item ID</th>
                  <th style={{ padding: '14px 16px' }}>Image</th>
                  <th style={{ padding: '14px 16px' }}>Product Name</th>
                  <th style={{ padding: '14px 16px' }}>Category</th>
                  <th style={{ padding: '14px 16px' }}>Price</th>
                  <th style={{ padding: '14px 16px' }}>Stock Qty</th>
                  <th style={{ padding: '14px 16px' }}>Availability</th>
                  <th style={{ padding: '14px 16px', textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredInventory.map((item) => {
                  const isOut = item.quantity === 0;
                  const isLow = item.quantity > 0 && item.quantity <= 5;
                  const thumb = item.images && item.images.length > 0 ? item.images[0] : '/cup-icon.svg';

                  return (
                    <tr
                      key={item.id}
                      style={{
                        borderBottom: '1px solid var(--border-color)',
                        backgroundColor: !item.is_active ? '#FAFAFA' : 'inherit',
                        opacity: !item.is_active ? 0.6 : 1
                      }}
                    >
                      <td style={{ padding: '12px 16px', fontWeight: 800, color: 'var(--pink-600)' }}>
                        {item.item_id}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <img
                          src={thumb}
                          alt={item.name}
                          style={{
                            width: '46px',
                            height: '46px',
                            borderRadius: '8px',
                            objectFit: 'cover',
                            backgroundColor: 'var(--pink-50)'
                          }}
                        />
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{item.name}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', maxWidth: '240px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {item.description}
                        </div>
                      </td>
                      <td style={{ padding: '12px 16px', fontWeight: 600 }}>{item.category_name}</td>
                      <td style={{ padding: '12px 16px', fontWeight: 800, color: 'var(--text-main)' }}>
                        {(() => {
                          const { regularPrice, activePrice, hasDiscount } = getProductPricing(item);
                          return hasDiscount ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                              <span style={{ color: 'var(--pink-600)' }}>₹{activePrice.toFixed(2)}</span>
                              <span
                                style={{
                                  fontSize: '0.78rem',
                                  fontWeight: 600,
                                  color: 'var(--text-light)',
                                  textDecoration: 'line-through'
                                }}
                              >
                                ₹{regularPrice.toFixed(2)}
                              </span>
                            </div>
                          ) : (
                            <span>₹{regularPrice.toFixed(2)}</span>
                          );
                        })()}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <span
                          style={{
                            display: 'inline-block',
                            padding: '3px 10px',
                            borderRadius: 'var(--radius-full)',
                            fontWeight: 800,
                            backgroundColor: isOut ? '#FFEBEE' : isLow ? '#FFF3E0' : '#E8F5E9',
                            color: isOut ? '#C62828' : isLow ? '#E65100' : '#2E7D32'
                          }}
                        >
                          {item.quantity} units
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        {!item.is_active ? (
                          <span className="badge badge-cancelled">Archived</span>
                        ) : isOut ? (
                          <span className="badge badge-out-of-stock">Out of Stock</span>
                        ) : isLow ? (
                          <span className="badge badge-low-stock">Low Stock</span>
                        ) : (
                          <span className="badge badge-in-stock">Available</span>
                        )}
                      </td>
                      <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                        <div style={{ display: 'inline-flex', gap: '8px' }}>
                          <button
                            onClick={() => handleOpenEditModal(item)}
                            className="btn btn-sm btn-outline"
                            title="Edit Product"
                          >
                            <Edit2 size={15} />
                          </button>
                          {item.is_active && (
                            <button
                              onClick={() => {
                                setProductToDelete(item);
                                setDeleteModalOpen(true);
                              }}
                              className="btn btn-sm"
                              style={{ backgroundColor: '#FFEBEE', color: '#D32F2F' }}
                              title="Archive / Soft Delete"
                            >
                              <Trash2 size={15} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '1.4rem', color: 'var(--pink-600)', margin: 0 }}>
                {isEditing ? 'Edit Product' : 'Add New Stationery Product'}
              </h2>
              <button onClick={() => setModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={22} color="#7A656F" />
              </button>
            </div>

            {formError && (
              <div
                style={{
                  backgroundColor: '#FFEBEE',
                  color: '#C62828',
                  padding: '12px',
                  borderRadius: 'var(--radius-md)',
                  marginBottom: '16px',
                  fontSize: '0.9rem',
                  fontWeight: 600
                }}
              >
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveProduct}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Unique Item ID</label>
                  <input
                    type="text"
                    value={isEditing ? form.item_id : 'Auto-generated on save'}
                    className="form-input"
                    readOnly
                    disabled
                    style={{
                      backgroundColor: 'var(--bg-pastel, #FFF5F8)',
                      color: 'var(--text-muted)',
                      cursor: 'not-allowed'
                    }}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <select
                    value={form.category_id}
                    onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                    className="form-select"
                    required
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  {categories.length === 0 && (
                    <p style={{ margin: '6px 0 0', fontSize: '0.8rem', color: 'var(--pink-600)', fontWeight: 600 }}>
                      No categories found yet.{' '}
                      <Link to="/admin/categories" style={{ textDecoration: 'underline', color: 'var(--pink-600)' }}>
                        Create a category first
                      </Link>
                      .
                    </p>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Product Name *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Strawberry Milk Bunny Plush Case"
                  className="form-input"
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', alignItems: 'start' }}>
                <div>
                  <div className="form-group">
                    <label className="form-label">Price (₹) *</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                      placeholder="299.00"
                      className="form-input"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      Discounted Price (₹){' '}
                      <span style={{ fontWeight: 500, color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                        (Optional)
                      </span>
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={form.discounted_price}
                      onChange={(e) => setForm({ ...form, discounted_price: e.target.value })}
                      placeholder="Leave blank for no discount"
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Stock Quantity *</label>
                  <input
                    type="number"
                    min="0"
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                    placeholder="25"
                    className="form-input"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe dimensions, features, materials, and aesthetic appeal..."
                  className="form-textarea"
                  rows={3}
                />
              </div>

              {/* Merchandising & Visibility Toggles */}
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '18px',
                  padding: '12px 16px',
                  backgroundColor: 'var(--pink-50)',
                  borderRadius: 'var(--radius-md)',
                  marginBottom: '18px'
                }}
              >
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.88rem', fontWeight: 700, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                  />
                  <span>Featured Product</span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.88rem', fontWeight: 700, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={form.is_best_seller}
                    onChange={(e) => setForm({ ...form, is_best_seller: e.target.checked })}
                  />
                  <span>Best Seller</span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.88rem', fontWeight: 700, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                  />
                  <span>Active (Visible on Storefront)</span>
                </label>
              </div>

              {/* Product Images (Up to 5 images per product) */}
              <div className="form-group" style={{ marginBottom: '24px' }}>
                <label className="form-label">
                  Product Images ({form.images.length}/5 maximum)
                </label>

                {/* Previews before saving */}
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '12px' }}>
                  {form.images.map((imgUrl, idx) => (
                    <div
                      key={idx}
                      style={{
                        position: 'relative',
                        width: '70px',
                        height: '70px',
                        borderRadius: 'var(--radius-sm)',
                        overflow: 'hidden',
                        border: '1.5px solid var(--border-color)'
                      }}
                    >
                      <img src={imgUrl} alt={`Upload ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(idx)}
                        style={{
                          position: 'absolute',
                          top: '2px',
                          right: '2px',
                          background: 'rgba(0,0,0,0.6)',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '50%',
                          width: '20px',
                          height: '20px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer'
                        }}
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>

                {form.images.length < 5 && (
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <input
                      type="url"
                      placeholder="Paste image URL..."
                      value={imageInputUrl}
                      onChange={(e) => setImageInputUrl(e.target.value)}
                      className="form-input"
                      style={{ flexGrow: 1 }}
                    />
                    <button
                      type="button"
                      onClick={handleAddImageUrl}
                      className="btn btn-secondary btn-sm"
                    >
                      Add URL
                    </button>
                    <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer', whiteSpace: 'nowrap' }}>
                      <Upload size={15} />
                      <span>Upload File</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        style={{ display: 'none' }}
                      />
                    </label>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn btn-primary">
                  {saving ? 'Saving...' : isEditing ? 'Update Product' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal (Soft Deletion) */}
      {deleteModalOpen && (
        <div className="modal-overlay" onClick={() => setDeleteModalOpen(false)}>
          <div className="modal-content" style={{ maxWidth: '440px' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <div
                style={{
                  width: '60px',
                  height: '60px',
                  backgroundColor: '#FFEBEE',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px'
                }}
              >
                <AlertTriangle size={32} color="#D32F2F" />
              </div>
              <h3 style={{ fontSize: '1.3rem', color: 'var(--text-main)', marginBottom: '8px' }}>
                Archive Product?
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', lineHeight: 1.5 }}>
                Are you sure you want to archive <strong>"{productToDelete?.name}"</strong>? This will soft-delete
                the product from the storefront catalog while preserving all past order histories.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button
                onClick={() => setDeleteModalOpen(false)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                className="btn"
                style={{ backgroundColor: '#D32F2F', color: '#fff' }}
              >
                Confirm Archive
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
