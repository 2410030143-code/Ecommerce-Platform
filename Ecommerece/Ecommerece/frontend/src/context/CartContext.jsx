import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user, token, API_URL } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);

  // Calculate totals
  const subtotal = cartItems.reduce((sum, item) => {
    const price = item.productId?.price || 0;
    return sum + price * item.quantity;
  }, 0);
  
  const tax = Math.round(subtotal * 0.18); // 18% GST
  const total = subtotal + tax;
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  // Fetch Cart from Backend
  const fetchBackendCart = useCallback(async (authToken) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/cart`, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });
      const data = await response.json();
      if (data.success && data.cart) {
        setCartItems(data.cart.items || []);
      }
    } catch (error) {
      console.error('Failed to fetch cart from server:', error);
    } finally {
      setLoading(false);
    }
  }, [API_URL]);

  // Load cart initially
  useEffect(() => {
    if (user && token) {
      // Sync/Merge guest cart to DB if there are items
      const guestCart = localStorage.getItem('shopsphere_guest_cart');
      if (guestCart) {
        const parsedGuestCart = JSON.parse(guestCart);
        if (parsedGuestCart.length > 0) {
          const syncCart = async () => {
            for (const item of parsedGuestCart) {
              await fetch(`${API_URL}/cart`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                  productId: item.productId._id,
                  quantity: item.quantity,
                }),
              });
            }
            localStorage.removeItem('shopsphere_guest_cart');
            fetchBackendCart(token);
          };
          syncCart();
          return;
        }
      }
      fetchBackendCart(token);
    } else {
      // Load guest cart from local storage
      const guestCart = localStorage.getItem('shopsphere_guest_cart');
      if (guestCart) {
        setCartItems(JSON.parse(guestCart));
      } else {
        setCartItems([]);
      }
    }
  }, [user, token, API_URL, fetchBackendCart]);

  // Save guest cart helper
  const saveGuestCart = (items) => {
    setCartItems(items);
    localStorage.setItem('shopsphere_guest_cart', JSON.stringify(items));
  };

  // Add Item to Cart
  const addToCart = async (product, quantity = 1) => {
    if (user && token) {
      // Backend Cart Add
      try {
        const response = await fetch(`${API_URL}/cart`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ productId: product._id, quantity }),
        });
        const data = await response.json();
        if (data.success && data.cart) {
          setCartItems(data.cart.items);
          return { success: true };
        }
      } catch (error) {
        console.error('Error adding to cart:', error);
        return { success: false, message: 'Server error adding item' };
      }
    } else {
      // Guest Cart Add
      const updatedItems = [...cartItems];
      const existingItemIndex = updatedItems.findIndex(
        (item) => item.productId._id === product._id
      );

      if (existingItemIndex > -1) {
        updatedItems[existingItemIndex].quantity += quantity;
      } else {
        updatedItems.push({ productId: product, quantity });
      }
      saveGuestCart(updatedItems);
      return { success: true };
    }
  };

  // Update Item Quantity
  const updateQuantity = async (productId, quantity) => {
    if (quantity <= 0) {
      return removeFromCart(productId);
    }

    if (user && token) {
      try {
        const response = await fetch(`${API_URL}/cart`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ productId, quantity }),
        });
        const data = await response.json();
        if (data.success && data.cart) {
          setCartItems(data.cart.items);
        }
      } catch (error) {
        console.error('Error updating quantity:', error);
      }
    } else {
      const updatedItems = cartItems.map((item) =>
        item.productId._id === productId ? { ...item, quantity } : item
      );
      saveGuestCart(updatedItems);
    }
  };

  // Remove Item from Cart
  const removeFromCart = async (productId) => {
    if (user && token) {
      try {
        const response = await fetch(`${API_URL}/cart/${productId}`, {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await response.json();
        if (data.success && data.cart) {
          setCartItems(data.cart.items);
        }
      } catch (error) {
        console.error('Error removing item:', error);
      }
    } else {
      const updatedItems = cartItems.filter((item) => item.productId._id !== productId);
      saveGuestCart(updatedItems);
    }
  };

  // Clear Cart
  const clearCart = async () => {
    if (user && token) {
      try {
        await fetch(`${API_URL}/cart/clear`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setCartItems([]);
      } catch (error) {
        console.error('Error clearing cart:', error);
      }
    } else {
      saveGuestCart([]);
    }
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        loading,
        cartCount,
        subtotal,
        tax,
        total,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
