import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, ArrowLeft, Loader2, CheckCircle2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

const Checkout = () => {
  const { cartItems, total, clearCart } = useCart();
  const { token, API_URL } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  // Shipping form fields
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('India');
  const [submitting, setSubmitting] = useState(false);

  // If cart is empty, redirect back to products
  useEffect(() => {
    if (cartItems.length === 0 && !submitting) {
      showToast('Your cart is empty', 'warning');
      navigate('/products');
    }
  }, [cartItems, navigate, showToast, submitting]);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    
    if (!address || !city || !postalCode || !country) {
      showToast('Please fill in all shipping details', 'warning');
      return;
    }

    setSubmitting(true);

    try {
      // Map cartItems to schema format
      const products = cartItems.map((item) => ({
        productId: item.productId._id,
        quantity: item.quantity,
        price: item.productId.price,
      }));

      const response = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          products,
          shippingAddress: {
            address,
            city,
            postalCode,
            country,
          },
          totalAmount: total,
        }),
      });

      const data = await response.json();

      if (data.success) {
        showToast('Order created successfully!', 'success');
        clearCart(); // Clear cart state
        navigate('/orders');
      } else {
        showToast(data.message || 'Failed to place order', 'error');
      }
    } catch (error) {
      console.error('Order creation error:', error);
      showToast('Connection error placing order', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col gap-6">
      {/* Back button */}
      <div>
        <button
          onClick={() => navigate('/cart')}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to cart
        </button>
      </div>

      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Shipping & Checkout</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Provide your shipping details. No payment is required (Mock Order process).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left: Shipping Form */}
        <form onSubmit={handlePlaceOrder} className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-6 sm:p-8 rounded-3xl shadow-sm flex flex-col gap-5">
          <h3 className="font-bold text-lg text-slate-800 dark:text-slate-200 border-b border-slate-100 dark:border-slate-800 pb-3">
            Shipping Address
          </h3>

          {/* Address Line */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Street Address</label>
            <input
              type="text"
              required
              placeholder="123 Main St, Apartment 4B"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-950/20 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* City */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">City</label>
              <input
                type="text"
                required
                placeholder="Mumbai"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-950/20 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
              />
            </div>

            {/* Postal Code */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Postal Code</label>
              <input
                type="text"
                required
                placeholder="400001"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-950/20 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
              />
            </div>

            {/* Country */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Country</label>
              <input
                type="text"
                required
                placeholder="India"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-950/20 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
              />
            </div>
          </div>

          <h3 className="font-bold text-lg text-slate-800 dark:text-slate-200 border-b border-slate-100 dark:border-slate-800 pb-3 mt-4">
            Payment Method
          </h3>

          {/* Payment indicator card */}
          <div className="p-4 border border-blue-100 dark:border-blue-900/30 bg-blue-50/30 dark:bg-blue-950/10 rounded-2xl flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            <div className="flex-grow">
              <div className="text-sm font-semibold text-slate-850 dark:text-slate-150">Cash on Delivery / Free Check</div>
              <div className="text-xs text-slate-400">Order approval is instant. No payment gateway needed.</div>
            </div>
            <CreditCard className="w-5 h-5 text-slate-400" />
          </div>

          {/* Place order CTA */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 mt-4 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/20 transition-all hover:scale-101 active:scale-99 cursor-pointer disabled:bg-blue-400 disabled:cursor-not-allowed"
          >
            {submitting ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              'Place Order & Confirm'
            )}
          </button>
        </form>

        {/* Right: Summary panel */}
        <aside className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm flex flex-col gap-5">
          <h3 className="font-bold text-lg text-slate-850 dark:text-slate-150 border-b border-slate-100 dark:border-slate-800 pb-3">
            Order Review
          </h3>

          {/* Mini Items List */}
          <div className="flex flex-col gap-3.5 max-h-60 overflow-y-auto pr-1">
            {cartItems.map((item) => (
              <div key={item.productId._id} className="flex gap-3 items-center">
                <div className="w-10 h-10 rounded-lg bg-slate-50 dark:bg-slate-950 overflow-hidden flex-shrink-0 border border-slate-100 dark:border-slate-800">
                  <img src={item.productId.image} alt={item.productId.title} className="w-full h-full object-cover" />
                </div>
                <div className="flex-grow min-w-0">
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-350 truncate">{item.productId.title}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Qty: {item.quantity}</div>
                </div>
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  ₹{(item.productId.price * item.quantity).toLocaleString('en-IN')}
                </div>
              </div>
            ))}
          </div>

          {/* Pricing Totals */}
          <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex justify-between items-center text-sm font-bold text-slate-800 dark:text-slate-150">
            <span>Total to Pay</span>
            <span className="text-lg font-extrabold text-slate-950 dark:text-white font-sans">
              ₹{total.toLocaleString('en-IN')}
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Checkout;
