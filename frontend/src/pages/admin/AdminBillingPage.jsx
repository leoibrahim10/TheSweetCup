// frontend/src/pages/admin/AdminBillingPage.jsx
import React, { useEffect, useState } from 'react';
import {
  Plus,
  Trash2,
  Printer,
  Search,
  AlertCircle,
  Clock,
  X
} from 'lucide-react';
import { api } from '../../services/api';
import { getProductPricing } from '../../utils/pricing';

export default function AdminBillingPage() {
  const [activeTab, setActiveTab] = useState('new'); // 'new' or 'history'
  const [products, setProducts] = useState([]);
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);

  // New Bill Item Entry
  const [selectedProductId, setSelectedProductId] = useState('');
  const [itemIdSearch, setItemIdSearch] = useState('');
  const [itemNameSearch, setItemNameSearch] = useState('');
  const [entryPrice, setEntryPrice] = useState('');
  const [entryQty, setEntryQty] = useState(1);

  // Active Bill State
  const [billItems, setBillItems] = useState([]);
  const [customerName, setCustomerName] = useState('Walk-in Customer');
  const [customerPhone, setCustomerPhone] = useState('');
  const [discountType, setDiscountType] = useState('percentage'); // 'percentage' or 'fixed'
  const [discountValue, setDiscountValue] = useState(0);
  const [amountReceived, setAmountReceived] = useState('');
  const [paymentMode, setPaymentMode] = useState('Cash');

  // Receipt Modal State
  const [printedBill, setPrintedBill] = useState(null);
  const [billModalOpen, setBillModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // History Search
  const [historySearch, setHistorySearch] = useState('');

  useEffect(() => {
    loadBillingData();
  }, []);

  async function loadBillingData() {
    setLoading(true);
    try {
      const [prodRes, billRes] = await Promise.all([
        api.getInventory({ stock: 'in_stock', is_active: 'true' }),
        api.getBills()
      ]);

      if (prodRes?.inventory) {
        setProducts(
          prodRes.inventory.filter((p) => p.is_active && Number(p.quantity) > 0)
        );
      }
      if (billRes?.bills) setBills(billRes.bills);
    } catch (err) {
      console.error('Failed to load billing data:', err);
      setErrorMsg(err.message || 'Failed to load billing data.');
    } finally {
      setLoading(false);
    }
  }

  const applyProductSelection = (prod) => {
    if (!prod) {
      setSelectedProductId('');
      setEntryPrice('');
      return;
    }
    const { activePrice } = getProductPricing(prod);
    setSelectedProductId(prod.id);
    setItemIdSearch(prod.item_id || '');
    setItemNameSearch(prod.name || '');
    setEntryPrice(activePrice.toFixed(2));
    setEntryQty(1);
    setErrorMsg('');
  };

  const handleSelectChange = (productId) => {
    const prod = products.find((p) => p.id === productId);
    if (!prod) {
      setSelectedProductId('');
      setItemIdSearch('');
      setItemNameSearch('');
      setEntryPrice('');
      return;
    }
    applyProductSelection(prod);
  };

  const handleItemIdInput = (val) => {
    setItemIdSearch(val);
    const trimmed = val.trim().toLowerCase();
    if (!trimmed) {
      setSelectedProductId('');
      setItemNameSearch('');
      setEntryPrice('');
      return;
    }
    const exactMatch = products.find((p) => (p.item_id || '').toLowerCase() === trimmed);
    if (exactMatch) {
      applyProductSelection(exactMatch);
    } else {
      setSelectedProductId('');
      setEntryPrice('');
    }
  };

  const handleItemNameInput = (val) => {
    setItemNameSearch(val);
    const trimmed = val.trim().toLowerCase();
    if (!trimmed) {
      setSelectedProductId('');
      setItemIdSearch('');
      setEntryPrice('');
      return;
    }
    const exactMatch = products.find((p) => (p.name || '').toLowerCase() === trimmed);
    if (exactMatch) {
      applyProductSelection(exactMatch);
    } else {
      setSelectedProductId('');
      setEntryPrice('');
    }
  };

  const filteredProducts = products.filter((p) => {
    const idTerm = itemIdSearch.trim().toLowerCase();
    const nameTerm = itemNameSearch.trim().toLowerCase();
    if (selectedProductId) return true;
    const matchId = !idTerm || (p.item_id || '').toLowerCase().includes(idTerm);
    const matchName = !nameTerm || (p.name || '').toLowerCase().includes(nameTerm);
    return matchId && matchName;
  });

  const selectedProduct = products.find((p) => p.id === selectedProductId) || null;

  // Handle adding an item to the bill
  const handleAddItem = () => {
    const prod =
      selectedProduct ||
      products.find(
        (p) =>
          (itemIdSearch.trim() && p.item_id.toLowerCase() === itemIdSearch.trim().toLowerCase()) ||
          (itemNameSearch.trim() && p.name.toLowerCase() === itemNameSearch.trim().toLowerCase())
      );

    if (!prod) {
      setErrorMsg('Please select a valid in-stock product.');
      return;
    }

    const qty = parseInt(entryQty, 10);
    if (isNaN(qty) || qty <= 0) {
      setErrorMsg('Quantity must be at least 1.');
      return;
    }
    if (qty > prod.quantity) {
      setErrorMsg(`Cannot add ${qty}. Only ${prod.quantity} available in stock.`);
      return;
    }

    const { activePrice } = getProductPricing(prod);
    const existingIndex = billItems.findIndex((i) => i.product_id === prod.id);
    if (existingIndex > -1) {
      const newQty = billItems[existingIndex].quantity + qty;
      if (newQty > prod.quantity) {
        setErrorMsg(`Total quantity (${newQty}) exceeds available stock (${prod.quantity}).`);
        return;
      }
      const updated = [...billItems];
      updated[existingIndex].quantity = newQty;
      updated[existingIndex].unit_price = activePrice;
      updated[existingIndex].line_total = parseFloat((newQty * activePrice).toFixed(2));
      setBillItems(updated);
    } else {
      setBillItems([
        ...billItems,
        {
          product_id: prod.id,
          item_id: prod.item_id,
          name: prod.name,
          unit_price: activePrice,
          quantity: qty,
          max_stock: prod.quantity,
          line_total: parseFloat((qty * activePrice).toFixed(2))
        }
      ]);
    }

    setSelectedProductId('');
    setItemIdSearch('');
    setItemNameSearch('');
    setEntryPrice('');
    setEntryQty(1);
    setErrorMsg('');
  };

  const handleRemoveItem = (index) => {
    setBillItems(billItems.filter((_, idx) => idx !== index));
  };

  const handleUpdateItemQty = (index, newQty) => {
    const qty = parseInt(newQty, 10);
    if (isNaN(qty) || qty <= 0) return;
    const item = billItems[index];
    if (qty > item.max_stock) {
      setErrorMsg(`Only ${item.max_stock} units available in stock.`);
      return;
    }

    const updated = [...billItems];
    updated[index].quantity = qty;
    updated[index].line_total = parseFloat((qty * item.unit_price).toFixed(2));
    setBillItems(updated);
    setErrorMsg('');
  };

  // Calculations
  const subtotal = billItems.reduce((sum, item) => sum + item.line_total, 0);

  let calculatedDiscount = 0;
  const numDiscountVal = Math.max(0, parseFloat(discountValue) || 0);
  if (discountType === 'percentage') {
    calculatedDiscount = (subtotal * Math.min(numDiscountVal, 100)) / 100;
  } else {
    calculatedDiscount = numDiscountVal;
  }
  calculatedDiscount = Math.min(calculatedDiscount, subtotal);

  const finalAmount = Math.max(0, subtotal - calculatedDiscount);
  const numAmountReceived = amountReceived === '' ? 0 : Math.max(0, parseFloat(amountReceived) || 0);
  const remainingBalance = numAmountReceived - finalAmount;

  // Handle Save Bill
  const handleSaveBill = async () => {
    if (billItems.length === 0) {
      setErrorMsg('Please add at least one item to generate a bill.');
      return;
    }
    if (amountReceived !== '' && (isNaN(parseFloat(amountReceived)) || parseFloat(amountReceived) < 0)) {
      setErrorMsg('Paid Price must be a valid non-negative amount.');
      return;
    }

    setSaving(true);
    setErrorMsg('');

    try {
      const payload = {
        customer_name: customerName.trim() || 'Walk-in Customer',
        customer_phone: customerPhone.trim(),
        items: billItems.map((item) => ({
          product_id: item.product_id,
          quantity: item.quantity
        })),
        discount_type: discountType,
        discount_value: numDiscountVal,
        amount_received: amountReceived === '' ? finalAmount : numAmountReceived,
        payment_mode: paymentMode
      };

      const res = await api.createBill(payload);

      if (res?.success && res?.bill) {
        setPrintedBill(res.bill);
        setBillModalOpen(true);

        // Reset current bill form
        setBillItems([]);
        setCustomerName('Walk-in Customer');
        setCustomerPhone('');
        setDiscountValue(0);
        setAmountReceived('');

        // Reload data to reflect updated stock and bill list
        loadBillingData();
      } else {
        throw new Error(res.message || 'Failed to save bill');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Error finalizing bill');
    } finally {
      setSaving(false);
    }
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  const filteredBills = bills.filter((b) => {
    if (!historySearch.trim()) return true;
    const q = historySearch.toLowerCase().trim();
    return (
      b.bill_number.toLowerCase().includes(q) ||
      (b.customer_name && b.customer_name.toLowerCase().includes(q)) ||
      (b.customer_phone && b.customer_phone.includes(q))
    );
  });

  return (
    <div className="admin-billing-page">
      {/* Header and Tab Switches */}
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
            In-Store Billing Software (POS)
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', margin: 0 }}>
            Quick counter sales, configurable percentage/fixed discounts, live stock deduction, and thermal receipts.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => setActiveTab('new')}
            className={`btn btn-sm ${activeTab === 'new' ? 'btn-primary' : 'btn-outline'}`}
          >
            <Plus size={16} />
            <span>New Counter Bill</span>
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`btn btn-sm ${activeTab === 'history' ? 'btn-primary' : 'btn-outline'}`}
          >
            <Clock size={16} />
            <span>Bill History ({bills.length})</span>
          </button>
        </div>
      </div>

      {errorMsg && (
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
            fontWeight: 700
          }}
        >
          <AlertCircle size={18} />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* TAB 1: NEW BILL INTERFACE */}
      {activeTab === 'new' && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
            gap: '30px',
            alignItems: 'start'
          }}
        >
          {/* Left: Product Selector & Itemized Table */}
          <div className="sweet-card" style={{ padding: '28px', backgroundColor: '#FFFFFF' }}>
            <h3 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '18px' }}>
              Select Items
            </h3>

            {/* Product Select Dropdown */}
            <div className="form-group" style={{ marginBottom: '14px' }}>
              <label className="form-label">Select Product</label>
              <select
                value={selectedProductId}
                onChange={(e) => handleSelectChange(e.target.value)}
                className="form-select"
                disabled={loading}
              >
                <option value="">
                  {loading ? 'Loading active stock...' : '-- Select Product (Item ID — Name) --'}
                </option>
                {filteredProducts.map((p) => {
                  const { activePrice } = getProductPricing(p);
                  return (
                    <option key={p.id} value={p.id}>
                      {p.item_id} — {p.name} (₹{activePrice.toFixed(2)} | Stock: {p.quantity})
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Searchable / Auto-Populated Item ID, Item Name, Unit Price, Qty */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                gap: '12px',
                marginBottom: '22px',
                alignItems: 'end'
              }}
            >
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Item ID</label>
                <input
                  type="text"
                  list="pos-item-ids"
                  value={itemIdSearch}
                  onChange={(e) => handleItemIdInput(e.target.value)}
                  placeholder="e.g. TSC-0001"
                  className="form-input"
                />
                <datalist id="pos-item-ids">
                  {products.map((p) => (
                    <option key={p.id} value={p.item_id}>
                      {p.name}
                    </option>
                  ))}
                </datalist>
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Item Name</label>
                <input
                  type="text"
                  list="pos-item-names"
                  value={itemNameSearch}
                  onChange={(e) => handleItemNameInput(e.target.value)}
                  placeholder="Search item name"
                  className="form-input"
                />
                <datalist id="pos-item-names">
                  {products.map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.item_id}
                    </option>
                  ))}
                </datalist>
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Price (₹)</label>
                <input
                  type="text"
                  value={entryPrice ? `₹${entryPrice}` : ''}
                  placeholder="Auto"
                  className="form-input"
                  readOnly
                  disabled
                  style={{
                    backgroundColor: 'var(--bg-pastel, #FFF5F8)',
                    color: 'var(--pink-600)',
                    fontWeight: 700
                  }}
                />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">
                  Quantity{selectedProduct ? ` (Max ${selectedProduct.quantity})` : ''}
                </label>
                <input
                  type="number"
                  min="1"
                  max={selectedProduct ? selectedProduct.quantity : undefined}
                  value={entryQty}
                  onChange={(e) => setEntryQty(e.target.value)}
                  className="form-input"
                />
              </div>

              <button
                type="button"
                onClick={handleAddItem}
                className="btn btn-primary"
                style={{ height: '44px', padding: '0 20px' }}
              >
                <Plus size={18} />
                <span>Add Item</span>
              </button>
            </div>

            {/* Bill Line Items Table */}
            <div style={{ overflowX: 'auto', marginBottom: '20px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.88rem' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--pink-50)', color: 'var(--text-muted)', borderBottom: '2px solid var(--border-color)' }}>
                    <th style={{ padding: '10px 12px' }}>Item ID</th>
                    <th style={{ padding: '10px 12px' }}>Product</th>
                    <th style={{ padding: '10px 12px' }}>Price</th>
                    <th style={{ padding: '10px 12px' }}>Qty</th>
                    <th style={{ padding: '10px 12px' }}>Total</th>
                    <th style={{ padding: '10px 12px', textAlign: 'center' }}>Remove</th>
                  </tr>
                </thead>
                <tbody>
                  {billItems.length === 0 ? (
                    <tr>
                      <td colSpan="6" style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)' }}>
                        No items added yet. Select a product above to add to bill.
                      </td>
                    </tr>
                  ) : (
                    billItems.map((item, idx) => (
                      <tr key={item.product_id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                        <td style={{ padding: '10px 12px', fontWeight: 700, color: 'var(--pink-600)' }}>
                          {item.item_id}
                        </td>
                        <td style={{ padding: '10px 12px', fontWeight: 600 }}>{item.name}</td>
                        <td style={{ padding: '10px 12px' }}>₹{item.unit_price.toFixed(2)}</td>
                        <td style={{ padding: '10px 12px' }}>
                          <input
                            type="number"
                            min="1"
                            max={item.max_stock}
                            value={item.quantity}
                            onChange={(e) => handleUpdateItemQty(idx, e.target.value)}
                            style={{
                              width: '60px',
                              padding: '4px 6px',
                              borderRadius: '6px',
                              border: '1px solid var(--border-color)',
                              textAlign: 'center'
                            }}
                          />
                        </td>
                        <td style={{ padding: '10px 12px', fontWeight: 800 }}>
                          ₹{item.line_total.toFixed(2)}
                        </td>
                        <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                          <button
                            onClick={() => handleRemoveItem(idx)}
                            style={{ background: 'none', border: 'none', color: '#D32F2F', cursor: 'pointer' }}
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right: Calculations, Discount & Finalization */}
          <div className="sweet-card" style={{ padding: '28px', backgroundColor: '#FFFFFF' }}>
            <h3 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '18px' }}>
              Billing Summary & Payment
            </h3>

            {/* Customer Details */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '20px' }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Customer Name</label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="form-input"
                />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Phone (Optional)</label>
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="e.g. 9480078655"
                  className="form-input"
                />
              </div>
            </div>

            {/* Configurable Discount Selection */}
            <div
              style={{
                backgroundColor: 'var(--pink-50)',
                padding: '16px',
                borderRadius: 'var(--radius-md)',
                marginBottom: '20px'
              }}
            >
              <label className="form-label" style={{ marginBottom: '8px', display: 'block' }}>
                Configurable Discount
              </label>

              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <select
                  value={discountType}
                  onChange={(e) => setDiscountType(e.target.value)}
                  className="form-select"
                  style={{ width: '130px', padding: '8px' }}
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed (₹)</option>
                </select>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={discountValue}
                  onChange={(e) => setDiscountValue(e.target.value)}
                  placeholder="0"
                  className="form-input"
                  style={{ width: '100px' }}
                />

                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  = -₹{calculatedDiscount.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Amounts Calculations */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                <span>Subtotal:</span>
                <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>₹{subtotal.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#D81B60' }}>
                <span>
                  Discount Applied ({discountType === 'percentage' ? `${numDiscountVal}%` : `₹${numDiscountVal}`}):
                </span>
                <span style={{ fontWeight: 700 }}>-₹{calculatedDiscount.toFixed(2)}</span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '1.35rem',
                  fontWeight: 800,
                  color: 'var(--pink-600)',
                  borderTop: '1px dashed var(--border-color)',
                  paddingTop: '10px'
                }}
              >
                <span>Total Payable:</span>
                <span>₹{finalAmount.toFixed(2)}</span>
              </div>
            </div>

            {/* Payment Collection */}
            <div
              style={{
                borderTop: '1px solid var(--border-color)',
                paddingTop: '18px',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
                marginBottom: '24px'
              }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Paid Price (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={amountReceived}
                    onChange={(e) => setAmountReceived(e.target.value)}
                    placeholder={finalAmount.toFixed(2)}
                    className="form-input"
                  />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Payment Mode</label>
                  <select
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value)}
                    className="form-select"
                  >
                    <option value="Cash">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="Card">Card</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              {/* Balance / Change to return */}
              <div
                style={{
                  backgroundColor: remainingBalance >= 0 ? '#E8F5E9' : '#FFF3E0',
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-md)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontWeight: 800
                }}
              >
                <span style={{ color: remainingBalance >= 0 ? '#2E7D32' : '#E65100' }}>
                  {remainingBalance >= 0 ? 'Balance / Change Returned:' : 'Pending Balance Due:'}
                </span>
                <span style={{ fontSize: '1.15rem', color: remainingBalance >= 0 ? '#2E7D32' : '#E65100' }}>
                  ₹{Math.abs(remainingBalance).toFixed(2)}
                </span>
              </div>
            </div>

            <button
              onClick={handleSaveBill}
              disabled={saving || billItems.length === 0}
              className="btn btn-primary btn-lg"
              style={{ width: '100%', padding: '16px', fontSize: '1.05rem' }}
            >
              {saving ? 'Processing & Updating Stock...' : 'Generate Bill & Print Receipt'}
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: BILL HISTORY */}
      {activeTab === 'history' && (
        <div className="sweet-card" style={{ padding: '28px', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-xl)' }}>
          {/* Search History */}
          <div style={{ position: 'relative', maxWidth: '400px', marginBottom: '24px' }}>
            <input
              type="text"
              placeholder="Search by Bill #, Customer Name, Phone..."
              value={historySearch}
              onChange={(e) => setHistorySearch(e.target.value)}
              className="form-input"
              style={{ paddingLeft: '38px', borderRadius: 'var(--radius-full)' }}
            />
            <Search size={18} color="#EC407A" style={{ position: 'absolute', left: '14px', top: '13px' }} />
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--pink-50)', color: 'var(--text-muted)', borderBottom: '2px solid var(--border-color)' }}>
                  <th style={{ padding: '12px 16px' }}>Bill Number</th>
                  <th style={{ padding: '12px 16px' }}>Customer</th>
                  <th style={{ padding: '12px 16px' }}>Items</th>
                  <th style={{ padding: '12px 16px' }}>Subtotal</th>
                  <th style={{ padding: '12px 16px' }}>Discount</th>
                  <th style={{ padding: '12px 16px' }}>Total Payable</th>
                  <th style={{ padding: '12px 16px' }}>Paid Mode</th>
                  <th style={{ padding: '12px 16px' }}>Date</th>
                  <th style={{ padding: '12px 16px', textAlign: 'center' }}>Print</th>
                </tr>
              </thead>
              <tbody>
                {filteredBills.length === 0 ? (
                  <tr>
                    <td colSpan="9" style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)' }}>
                      No bills recorded yet.
                    </td>
                  </tr>
                ) : (
                  filteredBills.map((b) => (
                    <tr key={b.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '12px 16px', fontWeight: 800, color: 'var(--pink-600)' }}>
                        {b.bill_number}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ fontWeight: 700 }}>{b.customer_name}</div>
                        {b.customer_phone && (
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{b.customer_phone}</div>
                        )}
                      </td>
                      <td style={{ padding: '12px 16px' }}>{(b.items || []).length} items</td>
                      <td style={{ padding: '12px 16px' }}>₹{Number(b.subtotal).toFixed(2)}</td>
                      <td style={{ padding: '12px 16px', color: '#D81B60' }}>
                        -₹{Number(b.discount_amount || 0).toFixed(2)}
                      </td>
                      <td style={{ padding: '12px 16px', fontWeight: 800, color: 'var(--text-main)' }}>
                        ₹{Number(b.total_amount ?? b.final_amount ?? 0).toFixed(2)}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <span className="badge badge-in-stock">{b.payment_mode || 'Cash'}</span>
                      </td>
                      <td style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: '0.84rem' }}>
                        {new Date(b.created_at).toLocaleString()}
                      </td>
                      <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                        <button
                          onClick={() => {
                            setPrintedBill(b);
                            setBillModalOpen(true);
                          }}
                          className="btn btn-outline btn-sm"
                          title="View / Print Receipt"
                        >
                          <Printer size={15} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PRINTABLE RECEIPT MODAL */}
      {billModalOpen && printedBill && (
        <div className="modal-overlay" onClick={() => setBillModalOpen(false)}>
          <div className="modal-content" style={{ maxWidth: '440px', padding: '24px' }} onClick={(e) => e.stopPropagation()}>
            <div className="no-print" style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '12px' }}>
              <button onClick={() => setBillModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={20} color="#7A656F" />
              </button>
            </div>

            {/* RECEIPT TEMPLATE (Standard POS 80mm format) */}
            <div id="printable-receipt" style={{ fontFamily: 'monospace', color: '#000', padding: '10px 0' }}>
              {/* Header */}
              <div style={{ textAlign: 'center', marginBottom: '14px' }}>
                <h2 style={{ fontSize: '18px', fontWeight: 'bold', margin: '0 0 4px', textTransform: 'uppercase' }}>
                  The Sweet Cup
                </h2>
                <div style={{ fontSize: '11px', margin: '2px 0' }}>Cute things, sweet feelings</div>
                <div style={{ fontSize: '11px', margin: '2px 0' }}>Mama’s Joint Road, 5th Main, 3rd Cross, beside Malnad Cafe</div>
                <div style={{ fontSize: '11px', margin: '2px 0' }}>Phone: 9480078655</div>
                <div style={{ fontSize: '11px', margin: '2px 0' }}>Email: thesweetcup3@gmail.com</div>
              </div>

              <div style={{ borderTop: '1px dashed #000', margin: '8px 0' }} />

              {/* Bill Details */}
              <div style={{ fontSize: '11px', lineHeight: 1.5, marginBottom: '8px' }}>
                <div><strong>Bill No:</strong> {printedBill.bill_number}</div>
                <div><strong>Date & Time:</strong> {new Date(printedBill.created_at).toLocaleString()}</div>
                <div><strong>Customer:</strong> {printedBill.customer_name} {printedBill.customer_phone ? `(${printedBill.customer_phone})` : ''}</div>
                <div><strong>Payment Mode:</strong> {printedBill.payment_mode || 'Cash'}</div>
              </div>

              <div style={{ borderTop: '1px dashed #000', margin: '8px 0' }} />

              {/* Items Table */}
              <table style={{ width: '100%', fontSize: '11px', borderCollapse: 'collapse', textAlign: 'left', margin: '8px 0' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #000' }}>
                    <th style={{ padding: '4px 0' }}>Item</th>
                    <th style={{ padding: '4px 0', textAlign: 'center' }}>Qty</th>
                    <th style={{ padding: '4px 0', textAlign: 'right' }}>Price</th>
                    <th style={{ padding: '4px 0', textAlign: 'right' }}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {(printedBill.items || []).map((it, idx) => (
                    <tr key={idx}>
                      <td style={{ padding: '3px 0' }}>
                        <div>{it.product_name_snapshot}</div>
                        <div style={{ fontSize: '9px', color: '#555' }}>ID: {it.item_id_snapshot}</div>
                      </td>
                      <td style={{ padding: '3px 0', textAlign: 'center' }}>{it.quantity}</td>
                      <td style={{ padding: '3px 0', textAlign: 'right' }}>₹{Number(it.unit_price).toFixed(2)}</td>
                      <td style={{ padding: '3px 0', textAlign: 'right' }}>₹{Number(it.line_total).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div style={{ borderTop: '1px dashed #000', margin: '8px 0' }} />

              {/* Totals */}
              <div style={{ fontSize: '11px', lineHeight: 1.6, textAlign: 'right' }}>
                <div>Subtotal: ₹{Number(printedBill.subtotal).toFixed(2)}</div>
                {Number(printedBill.discount_amount) > 0 && (
                  <div>
                    Discount ({printedBill.discount_type === 'percentage' ? `${printedBill.discount_value}%` : `₹${printedBill.discount_value}`}): -₹{Number(printedBill.discount_amount).toFixed(2)}
                  </div>
                )}
                <div style={{ fontSize: '14px', fontWeight: 'bold', margin: '4px 0' }}>
                  TOTAL PAYABLE: ₹{Number(printedBill.total_amount ?? printedBill.final_amount ?? 0).toFixed(2)}
                </div>
                <div>Paid Price: ₹{Number(printedBill.amount_received).toFixed(2)}</div>
                {Number(printedBill.remaining_balance) >= 0 ? (
                  <div>Balance / Change: ₹{Number(printedBill.remaining_balance).toFixed(2)}</div>
                ) : (
                  <div>Balance Due: ₹{Math.abs(Number(printedBill.remaining_balance)).toFixed(2)}</div>
                )}
              </div>

              <div style={{ borderTop: '1px dashed #000', margin: '12px 0' }} />

              {/* Footer Note */}
              <div style={{ textAlign: 'center', fontSize: '11px', lineHeight: 1.4 }}>
                <div>✨ Thank you for shopping with us! ✨</div>
                <div>Cute things, sweet feelings 🌸</div>
              </div>
            </div>

            {/* Print Trigger Button */}
            <div className="no-print" style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button
                onClick={handlePrintReceipt}
                className="btn btn-primary"
                style={{ width: '100%', padding: '12px' }}
              >
                <Printer size={16} />
                <span>Print Receipt</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
