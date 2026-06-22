import React, { useState, useEffect } from 'react';
import { Package, Clock, ShieldCheck, Truck, CheckCircle2, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { TableSkeleton } from '../components/SkeletonLoader';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

const Orders = () => {
  const { token, API_URL } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await fetch(`${API_URL}/orders`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await response.json();
        if (data.success) {
          setOrders(data.orders || []);
        } else {
          showToast(data.message || 'Failed to fetch orders', 'error');
        }
      } catch (error) {
        console.error('Failed to fetch orders:', error);
        showToast('Connection error loading orders', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [token, API_URL]);

  // Translate status to numeric step
  const getStatusStep = (status) => {
    switch (status) {
      case 'Pending':
        return 1;
      case 'Processing':
        return 2;
      case 'Shipped':
        return 3;
      case 'Delivered':
        return 4;
      default:
        return 1;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending':
        return 'text-amber-500 bg-amber-50 dark:bg-amber-950/20 dark:text-amber-450 border-amber-100 dark:border-amber-900/30';
      case 'Processing':
        return 'text-blue-500 bg-blue-50 dark:bg-blue-950/20 dark:text-blue-450 border-blue-100 dark:border-blue-900/30';
      case 'Shipped':
        return 'text-indigo-500 bg-indigo-50 dark:bg-indigo-950/20 dark:text-indigo-450 border-indigo-100 dark:border-indigo-900/30';
      case 'Delivered':
        return 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 dark:text-emerald-450 border-emerald-100 dark:border-emerald-900/30';
      default:
        return 'text-slate-550 bg-slate-50 border-slate-100';
    }
  };

  // Render empty state
  if (!loading && orders.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 flex flex-col items-center justify-center text-center">
        <div className="w-20 h-20 rounded-full bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex items-center justify-center mb-6 text-slate-400">
          <Package className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">No Orders Placed Yet</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-sm">
          You haven't ordered anything yet. Head over to our catalog and pick your favorite items!
        </p>
        <button
          onClick={() => navigate('/products')}
          className="mt-6 px-6 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-500/15 rounded-xl transition-all cursor-pointer hover:scale-102 active:scale-98"
        >
          Explore Catalog
          <ArrowRight className="w-4 h-4 inline ml-2" />
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Order Tracking</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Monitor shipment status and review order details.
        </p>
      </div>

      {loading ? (
        <TableSkeleton rows={4} />
      ) : (
        <div className="flex flex-col gap-8">
          {orders.map((order) => {
            const currentStep = getStatusStep(order.status);

            return (
              <div
                key={order._id}
                className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-3xl overflow-hidden shadow-sm flex flex-col"
              >
                {/* Order Header Summary */}
                <div className="bg-slate-50 dark:bg-slate-950 px-6 py-5 border-b border-slate-100 dark:border-slate-850 flex flex-wrap gap-4 justify-between items-center">
                  <div className="flex items-center gap-4">
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Order Number</p>
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-150">{order.orderNumber}</p>
                    </div>
                    <div className="h-8 w-px bg-slate-200 dark:bg-slate-800"></div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Date Placed</p>
                      <p className="text-sm font-semibold text-slate-600 dark:text-slate-350">
                        {new Date(order.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div>
                      <p className="text-[10px] font-bold text-slate-450 uppercase tracking-wider text-right">Total Amount</p>
                      <p className="text-base font-extrabold text-slate-950 dark:text-white">
                        ₹{order.totalAmount?.toLocaleString('en-IN')}
                      </p>
                    </div>
                    {/* Status Badge */}
                    <span className={`px-3 py-1 rounded-xl text-xs font-bold border ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                  </div>
                </div>

                {/* Progress Tracking Timeline */}
                <div className="px-6 py-8 border-b border-slate-50 dark:border-slate-850 flex items-center justify-center">
                  <div className="flex items-center w-full max-w-2xl relative">
                    {/* Progress Track Line */}
                    <div className="absolute left-0 right-0 h-1 bg-slate-100 dark:bg-slate-800 -translate-y-1/2 top-1/2 -z-0"></div>
                    <div 
                      className="absolute left-0 h-1 bg-blue-500 -translate-y-1/2 top-1/2 -z-0 transition-all duration-500"
                      style={{ width: `${((currentStep - 1) / 3) * 100}%` }}
                    ></div>

                    {/* Step 1: Pending */}
                    <div className="flex flex-col items-center flex-grow relative z-10">
                      <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all ${
                        currentStep >= 1 
                          ? 'border-blue-500 bg-blue-500 text-white' 
                          : 'border-slate-250 bg-white dark:bg-slate-900 text-slate-400'
                      }`}>
                        {currentStep > 1 ? <CheckCircle2 className="w-4.5 h-4.5" /> : <Clock className="w-4 h-4" />}
                      </div>
                      <span className="text-[10px] font-bold mt-2 text-slate-500 dark:text-slate-450 uppercase tracking-wider">Pending</span>
                    </div>

                    {/* Step 2: Processing */}
                    <div className="flex flex-col items-center flex-grow relative z-10">
                      <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all ${
                        currentStep >= 2 
                          ? 'border-blue-500 bg-blue-500 text-white' 
                          : 'border-slate-200 bg-white dark:bg-slate-900 text-slate-400'
                      }`}>
                        {currentStep > 2 ? <CheckCircle2 className="w-4.5 h-4.5" /> : <ShieldCheck className="w-4 h-4" />}
                      </div>
                      <span className="text-[10px] font-bold mt-2 text-slate-500 dark:text-slate-450 uppercase tracking-wider">Processing</span>
                    </div>

                    {/* Step 3: Shipped */}
                    <div className="flex flex-col items-center flex-grow relative z-10">
                      <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all ${
                        currentStep >= 3 
                          ? 'border-blue-500 bg-blue-500 text-white' 
                          : 'border-slate-200 bg-white dark:bg-slate-900 text-slate-400'
                      }`}>
                        {currentStep > 3 ? <CheckCircle2 className="w-4.5 h-4.5" /> : <Truck className="w-4.5 h-4.5" />}
                      </div>
                      <span className="text-[10px] font-bold mt-2 text-slate-500 dark:text-slate-450 uppercase tracking-wider">Shipped</span>
                    </div>

                    {/* Step 4: Delivered */}
                    <div className="flex flex-col items-center flex-grow relative z-10">
                      <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all ${
                        currentStep >= 4 
                          ? 'border-blue-500 bg-blue-500 text-white' 
                          : 'border-slate-200 bg-white dark:bg-slate-900 text-slate-400'
                      }`}>
                        <CheckCircle2 className="w-4.5 h-4.5" />
                      </div>
                      <span className="text-[10px] font-bold mt-2 text-slate-500 dark:text-slate-450 uppercase tracking-wider">Delivered</span>
                    </div>
                  </div>
                </div>

                {/* Items & Shipping info */}
                <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-8">
                  {/* Products */}
                  <div className="md:col-span-2 flex flex-col gap-4">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Items Ordered</h4>
                    <div className="flex flex-col gap-3">
                      {order.products.map((item) => (
                        <div key={item._id} className="flex gap-4 items-center">
                          <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-slate-950 overflow-hidden flex-shrink-0 border border-slate-100 dark:border-slate-800">
                            <img
                              src={item.productId?.image}
                              alt={item.productId?.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="flex-grow min-w-0">
                            <p className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate">
                              {item.productId?.title || 'Unknown Product'}
                            </p>
                            <p className="text-xs text-slate-450 dark:text-slate-500 mt-0.5">
                              Qty: {item.quantity} × ₹{item.price.toLocaleString('en-IN')}
                            </p>
                          </div>
                          <div className="text-sm font-bold text-slate-850 dark:text-slate-250">
                            ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Delivery Location */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Delivery Details</h4>
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100/50 dark:border-slate-850/50 text-sm leading-relaxed text-slate-650 dark:text-slate-350">
                      <p className="font-semibold text-slate-800 dark:text-slate-200 mb-1">Shipping Address</p>
                      <p>{order.shippingAddress?.address}</p>
                      <p>
                        {order.shippingAddress?.city} - {order.shippingAddress?.postalCode}
                      </p>
                      <p>{order.shippingAddress?.country}</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Orders;
