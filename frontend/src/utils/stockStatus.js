// frontend/src/utils/stockStatus.js

/**
 * Tiered customer stock status badge helper based on product.quantity.
 * Tiers:
 *   - 0        -> "Stock Unavailable" (out-of-stock red/muted)
 *   - 1..5     -> "Only X left!" (critical low-stock coral/amber)
 *   - 6..10    -> "Few stocks available" (soft peach/yellow)
 *   - > 10     -> "In Stock" (soft green/mint)
 */
export function getStockStatus(quantity) {
  const qty = Math.max(0, Number(quantity) || 0);

  if (qty === 0) {
    return {
      tier: 'out_of_stock',
      label: 'Stock Unavailable',
      isOutOfStock: true,
      className: 'badge badge-out-of-stock',
      style: {
        backgroundColor: '#FFEBEE',
        color: '#C62828'
      }
    };
  }

  if (qty >= 1 && qty <= 5) {
    return {
      tier: 'critical_low',
      label: `Only ${qty} left!`,
      isOutOfStock: false,
      className: 'badge badge-low-stock',
      style: {
        backgroundColor: '#FFF3E0',
        color: '#E65100'
      }
    };
  }

  if (qty >= 6 && qty <= 10) {
    return {
      tier: 'few_left',
      label: 'Few stocks available',
      isOutOfStock: false,
      className: 'badge badge-few-stock',
      style: {
        backgroundColor: '#FFF8E1',
        color: '#B7791F'
      }
    };
  }

  return {
    tier: 'in_stock',
    label: 'In Stock',
    isOutOfStock: false,
    className: 'badge badge-in-stock',
    style: {
      backgroundColor: '#E8F5E9',
      color: '#2E7D32'
    }
  };
}
