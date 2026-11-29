// frontend/src/context/CartContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import { getProductPricing } from '../utils/pricing';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('tsc_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem('tsc_cart', JSON.stringify(cartItems));
    } catch (err) {
      console.error('Failed to save cart to localStorage', err);
    }
  }, [cartItems]);

  const showToast = (message, type = 'success') => {
    setToastMessage({ message, type, id: Date.now() });
    setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  const addToCart = (product, quantity = 1) => {
    const qty = parseInt(quantity, 10) || 1;
    const availableStock = product.quantity !== undefined ? product.quantity : 999;

    if (availableStock <= 0) {
      showToast(`Sorry, "${product.name}" is currently out of stock.`, 'error');
      return false;
    }

    const { regularPrice, discountedPrice, hasDiscount, activePrice } = getProductPricing(product);
    let addedSuccessfully = false;

    setCartItems((prevItems) => {
      const existingIndex = prevItems.findIndex((item) => item.id === product.id);

      if (existingIndex > -1) {
        const currentQty = prevItems[existingIndex].quantity;
        const newQty = currentQty + qty;

        if (newQty > availableStock) {
          showToast(
            `Cannot add more. Maximum available stock for "${product.name}" is ${availableStock}.`,
            'error'
          );
          return prevItems;
        }

        const updated = [...prevItems];
        updated[existingIndex] = {
          ...updated[existingIndex],
          price: activePrice,
          original_price: regularPrice,
          discounted_price: hasDiscount ? discountedPrice : null,
          max_stock: availableStock,
          quantity: newQty
        };
        addedSuccessfully = true;
        return updated;
      } else {
        if (qty > availableStock) {
          showToast(`Cannot add ${qty}. Only ${availableStock} in stock.`, 'error');
          return prevItems;
        }

        addedSuccessfully = true;
        return [
          ...prevItems,
          {
            id: product.id,
            item_id: product.item_id,
            name: product.name,
            price: activePrice,
            original_price: regularPrice,
            discounted_price: hasDiscount ? discountedPrice : null,
            image: product.images && product.images.length > 0 ? product.images[0] : '',
            max_stock: availableStock,
            quantity: qty
          }
        ];
      }
    });

    if (addedSuccessfully) {
      showToast(`Added "${product.name}" to your cart! 🛍️`);
      setIsCartOpen(true);
      return true;
    }
    return false;
  };

  const updateQuantity = (productId, newQuantity) => {
    setCartItems((prevItems) => {
      return prevItems
        .map((item) => {
          if (item.id === productId) {
            if (newQuantity <= 0) return null;
            if (newQuantity > item.max_stock) {
              showToast(`Only ${item.max_stock} units available in stock.`, 'error');
              return { ...item, quantity: item.max_stock };
            }
            return { ...item, quantity: newQuantity };
          }
          return item;
        })
        .filter(Boolean);
    });
  };

  const removeFromCart = (productId) => {
    setCartItems((prev) => prev.filter((item) => item.id !== productId));
    showToast('Item removed from cart.');
  };

  const clearCart = () => {
    setCartItems([]);
    localStorage.removeItem('tsc_cart');
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cartItems.reduce(
    (sum, item) => sum + getProductPricing(item).activePrice * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        cartSubtotal,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        toastMessage,
        showToast
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
