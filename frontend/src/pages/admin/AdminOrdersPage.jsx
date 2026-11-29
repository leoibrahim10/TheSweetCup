// frontend/src/pages/admin/AdminOrdersPage.jsx
import React, { useEffect, useState } from 'react';
import {
  ShoppingBag,
  Search,
  Filter,
  Eye,
  CheckCircle2,
  Clock,
  Truck,
  X,
  Phone,
  Mail,
  MapPin,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { api } from '../../services/api';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Detail Modal
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    loadOrders();
  }, [statusFilter]);

  async function loadOrders() {
    setLoading(true);
    try {
      const res = await api.getOrders({
        status: statusFilter !== 'all' ? statusFilter : undefined
      });
      if (res?.orders) setOrders(res.orders);
    } catch (err) {
      console.error('Failed to load orders:', err);
    } finally {
      setLoading(false);
    }
  }

  const handleOpenDetail = (order) => {
    setSelectedOrder(order);
    setModalOpen(true);
  };

  const handleUpdateStatus = async (newStatus) => {
    if (!selectedOrder) return;
    setUpdatingStatus(true);
    try {
      const res = await api.updateOrderStatus(selectedOrder.id, newStatus);
      if (res?.order) {
        setSelectedOrder(res.order);
        setOrders((prev) => prev.map((o) => (o.id === res.order.id ? res.order : o)));
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const filteredOrders = orders.filter((o) => {
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase().trim();
    return (
      o.order_number.toLowerCase().includes(q) ||
      o.customer_name.toLowerCase().includes(q) ||
      o.phone.includes(q) ||
      o.email.toLowerCase().includes(q)
    );
  });

  return (
    <div className="admin-orders-page">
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
            Customer Orders Management
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', margin: 0 }}>
            Inspect customer shipping addresses, product line items, order status, and pending payment records.
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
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
        <div style={{ position: 'relative', flex: '1 1 280px', minWidth: '240px' }}>
          <input
            type="text"
            placeholder="Search by Order #, Customer Name, Phone, Email..."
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

        {/* Status Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <label style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-muted)' }}>Status:</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="form-select"
            style={{ width: 'auto', borderRadius: 'var(--radius-full)', padding: '8px 16px' }}
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="sweet-card" style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-xl)', overflow: 'hidden' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px' }}>
            <span style={{ color: 'var(--pink-600)', fontWeight: 700 }}>Loading orders...</span>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
            No orders found matching your criteria.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--pink-50)', color: 'var(--text-muted)', borderBottom: '2px solid var(--border-color)' }}>
                  <th style={{ padding: '14px 16px' }}>Order ID</th>
                  <th style={{ padding: '14px 16px' }}>Customer Name</th>
                  <th style={{ padding: '14px 16px' }}>Contact</th>
                  <th style={{ padding: '14px 16px' }}>Items</th>
                  <th style={{ padding: '14px 16px' }}>Total Amount</th>
                  <th style={{ padding: '14px 16px' }}>Order Status</th>
                  <th style={{ padding: '14px 16px' }}>Payment Status</th>
                  <th style={{ padding: '14px 16px' }}>Date</th>
                  <th style={{ padding: '14px 16px', textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((ord) => {
                  const itemCount = (ord.items || []).reduce((sum, i) => sum + (i.quantity || 1), 0);

                  return (
                    <tr key={ord.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '12px 16px', fontWeight: 800, color: 'var(--pink-600)' }}>
                        {ord.order_number}
                      </td>
                      <td style={{ padding: '12px 16px', fontWeight: 700 }}>
                        {ord.customer_name}
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: '0.85rem' }}>
                        <div>{ord.phone}</div>
                        <div style={{ color: 'var(--text-muted)' }}>{ord.email}</div>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{ fontWeight: 700 }}>{itemCount} items</span>
                      </td>
                      <td style={{ padding: '12px 16px', fontWeight: 800, color: 'var(--text-main)' }}>
                        ₹{Number(ord.total_amount).toFixed(2)}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <span
                          className={`badge ${
                            ord.order_status === 'Delivered'
                              ? 'badge-delivered'
                              : ord.order_status === 'Cancelled'
                              ? 'badge-cancelled'
                              : ord.order_status === 'Confirmed'
                              ? 'badge-confirmed'
                              : 'badge-pending'
                          }`}
                        >
                          {ord.order_status}
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <span className="badge badge-pending">
                          {ord.payment_status} (On Hold)
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: '0.84rem' }}>
                        {new Date(ord.created_at).toLocaleDateString()}
                      </td>
                      <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                        <button
                          onClick={() => handleOpenDetail(ord)}
                          className="btn btn-outline btn-sm"
                          title="View Details"
                        >
                          <Eye size={15} />
                          <span>View</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Details & Status Update Modal */}
      {modalOpen && selectedOrder && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal-content" style={{ maxWidth: '650px' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                  Order Details
                </span>
                <h2 style={{ fontSize: '1.4rem', color: 'var(--pink-600)', margin: 0 }}>
                  {selectedOrder.order_number}
                </h2>
              </div>
              <button onClick={() => setModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={22} color="#7A656F" />
              </button>
            </div>

            {/* Order Status Controller */}
            <div
              style={{
                backgroundColor: 'var(--pink-50)',
                padding: '16px 20px',
                borderRadius: 'var(--radius-md)',
                marginBottom: '24px',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '14px'
              }}
            >
              <div>
                <strong style={{ display: 'block', fontSize: '0.88rem', color: 'var(--text-main)', marginBottom: '2px' }}>
                  Update Fulfillment Status:
                </strong>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Current: <strong>{selectedOrder.order_status}</strong>
                </span>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <select
                  value={selectedOrder.order_status}
                  onChange={(e) => handleUpdateStatus(e.target.value)}
                  disabled={updatingStatus}
                  className="form-select"
                  style={{ width: 'auto', padding: '6px 14px', borderRadius: 'var(--radius-full)' }}
                >
                  <option value="Pending">Pending</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Processing">Processing</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            {/* Customer Details Box */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '16px',
                backgroundColor: '#FAFAFA',
                padding: '16px',
                borderRadius: 'var(--radius-md)',
                marginBottom: '24px',
                fontSize: '0.9rem'
              }}
            >
              <div>
                <strong style={{ color: 'var(--text-muted)', fontSize: '0.8rem', display: 'block' }}>Customer</strong>
                <div>{selectedOrder.customer_name}</div>
              </div>
              <div>
                <strong style={{ color: 'var(--text-muted)', fontSize: '0.8rem', display: 'block' }}>Phone</strong>
                <div>{selectedOrder.phone}</div>
              </div>
              <div>
                <strong style={{ color: 'var(--text-muted)', fontSize: '0.8rem', display: 'block' }}>Email</strong>
                <div>{selectedOrder.email}</div>
              </div>
              <div>
                <strong style={{ color: 'var(--text-muted)', fontSize: '0.8rem', display: 'block' }}>Order Date</strong>
                <div>{new Date(selectedOrder.created_at).toLocaleString()}</div>
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <strong style={{ color: 'var(--text-muted)', fontSize: '0.8rem', display: 'block' }}>Delivery Address</strong>
                <div>{selectedOrder.delivery_address}</div>
              </div>
              {selectedOrder.notes && (
                <div style={{ gridColumn: '1 / -1' }}>
                  <strong style={{ color: 'var(--text-muted)', fontSize: '0.8rem', display: 'block' }}>Special Notes</strong>
                  <div style={{ fontStyle: 'italic', color: 'var(--pink-600)' }}>{selectedOrder.notes}</div>
                </div>
              )}
            </div>

            {/* Itemized List */}
            <h4 style={{ fontSize: '1rem', color: 'var(--text-main)', marginBottom: '12px' }}>
              Products Ordered
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
              {(selectedOrder.items || []).map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '8px 0',
                    borderBottom: '1px solid var(--border-color)',
                    fontSize: '0.9rem'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700 }}>{item.product_name_snapshot}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      ID: {item.item_id_snapshot} | Qty: {item.quantity} × ₹{Number(item.unit_price).toFixed(2)}
                    </div>
                  </div>
                  <div style={{ fontWeight: 800, color: 'var(--pink-600)' }}>
                    ₹{Number(item.line_total).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.25rem', fontWeight: 800, color: 'var(--pink-600)' }}>
              <span>Total Amount:</span>
              <span>₹{Number(selectedOrder.total_amount).toFixed(2)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
