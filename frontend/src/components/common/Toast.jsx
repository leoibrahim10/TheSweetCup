// frontend/src/components/common/Toast.jsx
import React from 'react';
import { useCart } from '../../context/CartContext';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export default function Toast() {
  const { toastMessage } = useCart();
  if (!toastMessage) return null;

  return (
    <div className="toast-container">
      <div className={`toast toast-${toastMessage.type === 'error' ? 'error' : 'success'}`}>
        {toastMessage.type === 'error' ? (
          <AlertCircle size={20} color="#F44336" />
        ) : (
          <CheckCircle2 size={20} color="#4CAF50" />
        )}
        <span style={{ fontSize: '0.92rem', fontWeight: 600 }}>{toastMessage.message}</span>
      </div>
    </div>
  );
}
