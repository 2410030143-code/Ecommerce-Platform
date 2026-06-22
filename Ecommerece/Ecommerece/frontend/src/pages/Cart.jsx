import React from 'react';
import { Trash2, Plus, Minus, ArrowRight, ShoppingCart } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useToast } from '../components/Toast';

const Cart = () => {
  const { cartItems, updateQuantity, removeFromCart, subtotal, tax, total } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleIncrement = (item) => {
    if (item.quantity < item.productId.stock) {
      updateQuantity(item.productId._id, item.quantity + 1);
    } else {
      showToast(`Cannot buy more than ${item.productId.stock} items (stock limit)`, 'warning');
    }
  };

  const handleDecrement = (item) => {
    if (item.quantity > 1) {
      updateQuantity(item.productId._id, item.quantity - 1);
    } else {
      handleRemove(item);
    }
  };

  const handleRemove = (item) => {
    removeFromCart(item.productId._id);
    showToast(`Removed "${item.productId.title}" from cart`, 'info');
  };

  // Render empty state
  if (cartItems.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 flex flex-col items-center justify-center text-center">
        <div className="w-20 h-20 rounded-full bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex items-center justify-center mb-6 text-slate-400">
          <ShoppingCart className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Your Cart is Empty</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-sm">
          Looks like you haven't added anything to your cart yet. Explore our curated collections to get started.
        </p>
        <button
          onClick={() => navigate('/products')}
          className="mt-6 px-6 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-500/15 rounded-xl transition-all cursor-pointer hover:scale-102 active:scale-98"
        >
          Explore Products
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Shopping Cart</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Review items, adjust quantities, and proceed to checkout.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left: Cart Items List */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          {cartItems.map((item) => (
            <div
              key={item.productId._id}
              className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl p-4 sm:p-5 flex gap-4 items-center shadow-sm"
            >
              {/* Product Thumbnail */}
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-slate-50 dark:bg-slate-950 overflow-hidden flex-shrink-0 flex items-center justify-center border border-slate-100 dark:border-slate-800/50">
                <img
                  src={item.productId.image || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&q=80&w=600'}
                  alt={item.productId.title}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Product Info */}
              <div className="flex-grow min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {item.productId.category}
                </span>
                <Link
                  to={`/products/${item.productId._id}`}
                  className="block font-bold text-slate-800 dark:text-slate-200 hover:text-blue-500 truncate text-sm sm:text-base mt-0.5"
                >
                  {item.productId.title}
                </Link>
                <div className="text-sm font-semibold text-slate-900 dark:text-white mt-1">
                  ₹{item.productId.price.toLocaleString('en-IN')}
                </div>
              </div>

              {/* Quantity Controls & Remove */}
              <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 ml-auto flex-shrink-0">
                {/* Quantity Toggle */}
                <div className="flex items-center justify-between border border-slate-200 dark:border-slate-850 rounded-lg p-0.5 bg-slate-50/50 dark:bg-slate-950/20 w-24">
                  <button
                    onClick={() => handleDecrement(item)}
                    className="p-1 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded hover:bg-white dark:hover:bg-slate-800"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-bold text-slate-850 dark:text-slate-100 text-xs">{item.quantity}</span>
                  <button
                    onClick={() => handleIncrement(item)}
                    className="p-1 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded hover:bg-white dark:hover:bg-slate-800"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Subtotal Item Cost */}
                <div className="hidden sm:block text-sm font-bold text-slate-800 dark:text-slate-200 w-20 text-right">
                  ₹{(item.productId.price * item.quantity).toLocaleString('en-IN')}
                </div>

                {/* Trash Button */}
                <button
                  onClick={() => handleRemove(item)}
                  className="p-2 rounded-lg text-slate-450 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all cursor-pointer"
                  title="Remove Item"
                >
                  <Trash2 className="w-4.5 h-4.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Right: Summary Box */}
        <aside className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm flex flex-col gap-6">
          <h3 className="font-bold text-lg text-slate-850 dark:text-slate-150 border-b border-slate-100 dark:border-slate-800 pb-3">
            Order Summary
          </h3>

          <div className="space-y-4">
            <div className="flex justify-between text-sm text-slate-500 dark:text-slate-400">
              <span>Subtotal</span>
              <span className="font-semibold text-slate-700 dark:text-slate-300 font-sans">
                ₹{subtotal.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex justify-between text-sm text-slate-500 dark:text-slate-400">
              <span>GST (18%)</span>
              <span className="font-semibold text-slate-700 dark:text-slate-300 font-sans">
                ₹{tax.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex justify-between text-sm text-slate-550 dark:text-slate-400">
              <span>Shipping</span>
              <span className="text-emerald-500 font-semibold uppercase text-xs">Free</span>
            </div>

            <div className="flex justify-between text-base font-bold text-slate-800 dark:text-slate-150 pt-4 border-t border-slate-100 dark:border-slate-800">
              <span>Total Amount</span>
              <span className="text-xl font-extrabold text-slate-950 dark:text-white font-sans">
                ₹{total.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <button
            onClick={() => navigate('/checkout')}
            className="w-full flex items-center justify-center gap-2 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/15 hover:shadow-blue-500/25 transition-all hover:scale-101 active:scale-99 cursor-pointer"
          >
            Proceed to Checkout
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="text-center text-xs text-slate-400 font-medium">
            Shipping calculated based on delivery location.
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Cart;
