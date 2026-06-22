import React, { useState, useEffect } from 'react';
import { LayoutDashboard, ShoppingBag, ShoppingCart, Users, Plus, Edit, Trash2, Loader2, CheckCircle2, ChevronRight, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { StatsSkeleton, TableSkeleton } from '../components/SkeletonLoader';

const AdminDashboard = () => {
  const { token, API_URL } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('overview'); // overview, products, orders
  
  // Loading states
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [productsLoading, setProductsLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] = useState(true);

  // Data states
  const [analytics, setAnalytics] = useState({ totalProducts: 0, totalOrders: 0, totalUsers: 0, revenue: 0 });
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);

  // Modal states
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null); // If null, we are adding a product
  
  // Form fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('Electronics');
  const [stock, setStock] = useState('');
  const [image, setImage] = useState('');
  const [rating, setRating] = useState(5);
  const [featured, setFeatured] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);

  // Load analytics
  const fetchAnalytics = async () => {
    setAnalyticsLoading(true);
    try {
      const response = await fetch(`${API_URL}/admin/analytics`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (data.success) {
        setAnalytics(data.analytics);
      }
    } catch (error) {
      console.error('Failed to load analytics', error);
    } finally {
      setAnalyticsLoading(false);
    }
  };

  // Load products
  const fetchProducts = async () => {
    setProductsLoading(true);
    try {
      const response = await fetch(`${API_URL}/products`);
      const data = await response.json();
      if (data.success) {
        setProducts(data.products || []);
      }
    } catch (error) {
      console.error('Failed to load products', error);
    } finally {
      setProductsLoading(false);
    }
  };

  // Load orders
  const fetchOrders = async () => {
    setOrdersLoading(true);
    try {
      const response = await fetch(`${API_URL}/orders/all`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (data.success) {
        setOrders(data.orders || []);
      }
    } catch (error) {
      console.error('Failed to load orders', error);
    } finally {
      setOrdersLoading(false);
    }
  };

  // Fetch initial tab data
  useEffect(() => {
    fetchAnalytics();
    fetchProducts();
    fetchOrders();
  }, [token, API_URL]);

  // Open Product Modal for Create
  const handleCreateOpen = () => {
    setEditingProduct(null);
    setTitle('');
    setDescription('');
    setPrice('');
    setCategory('Electronics');
    setStock('');
    setImage('');
    setRating(5);
    setFeatured(false);
    setProductModalOpen(true);
  };

  // Open Product Modal for Edit
  const handleEditOpen = (product) => {
    setEditingProduct(product);
    setTitle(product.title);
    setDescription(product.description);
    setPrice(product.price);
    setCategory(product.category);
    setStock(product.stock);
    setImage(product.image);
    setRating(product.rating || 5);
    setFeatured(product.featured || false);
    setProductModalOpen(true);
  };

  // Save Product (Create or Update)
  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!title || !description || price === '' || stock === '') {
      showToast('Please fill out all required fields', 'warning');
      return;
    }

    setSavingProduct(true);
    const method = editingProduct ? 'PUT' : 'POST';
    const endpoint = editingProduct ? `${API_URL}/products/${editingProduct._id}` : `${API_URL}/products`;

    try {
      const response = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          description,
          price: Number(price),
          category,
          stock: Number(stock),
          image: image || undefined,
          rating: Number(rating),
          featured,
        }),
      });

      const data = await response.json();
      if (data.success) {
        showToast(editingProduct ? 'Product updated successfully' : 'Product created successfully', 'success');
        setProductModalOpen(false);
        fetchProducts();
        fetchAnalytics(); // stats changed
      } else {
        showToast(data.message || 'Error saving product', 'error');
      }
    } catch (error) {
      showToast('Server connection error saving product', 'error');
    } finally {
      setSavingProduct(false);
    }
  };

  // Delete Product
  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;

    try {
      const response = await fetch(`${API_URL}/products/${productId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (data.success) {
        showToast('Product deleted successfully', 'success');
        fetchProducts();
        fetchAnalytics();
      } else {
        showToast(data.message || 'Error deleting product', 'error');
      }
    } catch (error) {
      showToast('Server connection error deleting product', 'error');
    }
  };

  // Update Order Status
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const response = await fetch(`${API_URL}/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await response.json();
      if (data.success) {
        showToast(`Order status updated to "${newStatus}"`, 'success');
        fetchOrders();
        fetchAnalytics();
      } else {
        showToast(data.message || 'Failed to update order status', 'error');
      }
    } catch (error) {
      showToast('Server connection error updating order', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Admin Dashboard</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Manage product inventory, track total orders, view revenues, and configure items.
        </p>
      </div>

      {/* Tabs list */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-1 overflow-x-auto">
        <button
          onClick={() => setActiveTab('overview')}
          className={`flex items-center gap-2 px-5 py-3 border-b-2 font-semibold text-sm transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'overview'
              ? 'border-blue-500 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          <LayoutDashboard className="w-4 h-4" />
          Overview Metrics
        </button>
        <button
          onClick={() => setActiveTab('products')}
          className={`flex items-center gap-2 px-5 py-3 border-b-2 font-semibold text-sm transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'products'
              ? 'border-blue-500 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          Manage Products ({products.length})
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`flex items-center gap-2 px-5 py-3 border-b-2 font-semibold text-sm transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'orders'
              ? 'border-blue-500 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          <ShoppingCart className="w-4 h-4" />
          Manage Orders ({orders.length})
        </button>
      </div>

      {/* Tab 1: Overview */}
      {activeTab === 'overview' && (
        <div className="flex flex-col gap-8">
          {analyticsLoading ? (
            <StatsSkeleton />
          ) : (
            /* Stats Cards */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Total Revenue */}
              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-6 rounded-2xl flex items-center justify-between shadow-sm hover:shadow-md transition-all">
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Revenue</p>
                  <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
                    ₹{analytics.revenue.toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                  <span className="text-xl font-bold">₹</span>
                </div>
              </div>

              {/* Total Orders */}
              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-6 rounded-2xl flex items-center justify-between shadow-sm hover:shadow-md transition-all">
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Orders</p>
                  <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{analytics.totalOrders}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-650 dark:text-indigo-400 flex items-center justify-center">
                  <ShoppingCart className="w-5 h-5" />
                </div>
              </div>

              {/* Total Products */}
              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-6 rounded-2xl flex items-center justify-between shadow-sm hover:shadow-md transition-all">
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Products</p>
                  <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{analytics.totalProducts}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                  <ShoppingBag className="w-5 h-5" />
                </div>
              </div>

              {/* Registered Users */}
              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-6 rounded-2xl flex items-center justify-between shadow-sm hover:shadow-md transition-all">
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Registered Users</p>
                  <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{analytics.totalUsers}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <Users className="w-5 h-5" />
                </div>
              </div>
            </div>
          )}

          {/* Quick Actions List */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm">
            <h3 className="font-bold text-base text-slate-800 dark:text-slate-200 mb-4 border-b border-slate-50 dark:border-slate-850 pb-2">Quick Commands</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                onClick={() => { setActiveTab('products'); handleCreateOpen(); }}
                className="flex items-center justify-between p-4 rounded-xl border border-slate-250 hover:border-blue-500 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-850 cursor-pointer text-left transition-all"
              >
                <div>
                  <div className="text-sm font-semibold text-slate-800 dark:text-slate-250">Add a New Product</div>
                  <div className="text-xs text-slate-400 mt-0.5">Publish a product listing with categories and stocks.</div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-400" />
              </button>
              <button
                onClick={() => setActiveTab('orders')}
                className="flex items-center justify-between p-4 rounded-xl border border-slate-250 hover:border-blue-500 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-850 cursor-pointer text-left transition-all"
              >
                <div>
                  <div className="text-sm font-semibold text-slate-800 dark:text-slate-250">Track & Update Orders</div>
                  <div className="text-xs text-slate-400 mt-0.5">Manage user orders and progress shipment statuses.</div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-400" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Manage Products */}
      {activeTab === 'products' && (
        <div className="flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200">Catalog Inventory</h2>
            <button
              onClick={handleCreateOpen}
              className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-md cursor-pointer transition-all active:scale-95"
            >
              <Plus className="w-4 h-4" />
              Add Product
            </button>
          </div>

          {productsLoading ? (
            <TableSkeleton rows={6} />
          ) : products.length > 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-3xl overflow-hidden shadow-sm overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[650px]">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-850 text-slate-450 uppercase text-[10px] font-bold tracking-wider">
                    <th className="py-4 px-6">Product</th>
                    <th className="py-4 px-6">Category</th>
                    <th className="py-4 px-6">Price</th>
                    <th className="py-4 px-6">Stock</th>
                    <th className="py-4 px-6 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-850 text-sm">
                  {products.map((prod) => (
                    <tr key={prod._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/20 text-slate-700 dark:text-slate-300">
                      <td className="py-4 px-6 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 overflow-hidden flex-shrink-0">
                          <img src={prod.image} alt={prod.title} className="w-full h-full object-cover" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 dark:text-white truncate max-w-xs">{prod.title}</p>
                          {prod.featured && (
                            <span className="inline-flex px-1.5 py-0.5 text-[9px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/35 dark:text-amber-400 rounded mt-0.5">Featured</span>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-6 font-medium">{prod.category}</td>
                      <td className="py-4 px-6 font-bold text-slate-900 dark:text-white font-sans">
                        ₹{prod.price.toLocaleString('en-IN')}
                      </td>
                      <td className="py-4 px-6">
                        <span className={`font-semibold ${prod.stock === 0 ? 'text-rose-500' : 'text-slate-500 dark:text-slate-400'}`}>
                          {prod.stock} units
                        </span>
                      </td>
                      <td className="py-4 px-6 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleEditOpen(prod)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-950/20 cursor-pointer"
                            title="Edit"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(prod._id)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-16 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl">
              <span className="text-4xl">📦</span>
              <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">No products in inventory.</p>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Manage Orders */}
      {activeTab === 'orders' && (
        <div className="flex flex-col gap-4">
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200">Customer Orders</h2>

          {ordersLoading ? (
            <TableSkeleton rows={5} />
          ) : orders.length > 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-3xl overflow-hidden shadow-sm overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[750px]">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-850 text-slate-450 uppercase text-[10px] font-bold tracking-wider">
                    <th className="py-4 px-6">Order ID</th>
                    <th className="py-4 px-6">Customer</th>
                    <th className="py-4 px-6">Date</th>
                    <th className="py-4 px-6">Total Amount</th>
                    <th className="py-4 px-6">Status</th>
                    <th className="py-4 px-6 text-center">Update Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-850 text-sm">
                  {orders.map((ord) => (
                    <tr key={ord._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/20 text-slate-700 dark:text-slate-300">
                      <td className="py-4 px-6 font-bold text-slate-800 dark:text-slate-200">{ord.orderNumber}</td>
                      <td className="py-4 px-6">
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">{ord.user?.name || 'Deleted User'}</p>
                          <p className="text-xs text-slate-400">{ord.user?.email}</p>
                        </div>
                      </td>
                      <td className="py-4 px-6 font-medium text-slate-500 dark:text-slate-400">
                        {new Date(ord.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="py-4 px-6 font-bold text-slate-900 dark:text-white font-sans">
                        ₹{ord.totalAmount?.toLocaleString('en-IN')}
                      </td>
                      <td className="py-4 px-6">
                        <span className={`px-2.5 py-1 text-[11px] font-bold rounded-lg border ${
                          ord.status === 'Pending' ? 'text-amber-500 bg-amber-50/30 border-amber-250 dark:text-amber-400 dark:bg-amber-950/10' :
                          ord.status === 'Processing' ? 'text-blue-500 bg-blue-50/30 border-blue-250 dark:text-blue-400 dark:bg-blue-950/10' :
                          ord.status === 'Shipped' ? 'text-indigo-500 bg-indigo-50/30 border-indigo-250 dark:text-indigo-400 dark:bg-indigo-950/10' :
                          'text-emerald-500 bg-emerald-50/30 border-emerald-250 dark:text-emerald-400 dark:bg-emerald-950/10'
                        }`}>
                          {ord.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-center">
                        <select
                          value={ord.status}
                          onChange={(e) => handleUpdateOrderStatus(ord._id, e.target.value)}
                          className="px-2 py-1 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold bg-white dark:bg-slate-900 cursor-pointer focus:outline-none focus:ring-1 focus:ring-blue-550"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Processing">Processing</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-16 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl">
              <span className="text-4xl">📦</span>
              <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">No orders found in store history.</p>
            </div>
          )}
        </div>
      )}

      {/* Product Add/Edit Modal */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm" onClick={() => setProductModalOpen(false)}></div>

          {/* Modal body */}
          <div className="relative w-full max-w-xl bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-2xl z-10 border border-slate-100 dark:border-slate-800 max-h-[90vh] overflow-y-auto animate-scale-in">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-5">
              <h3 className="font-extrabold text-lg text-slate-850 dark:text-slate-150">
                {editingProduct ? 'Edit Product Details' : 'Add New Product'}
              </h3>
              <button
                onClick={() => setProductModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveProduct} className="flex flex-col gap-4">
              {/* Title */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Product Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. iPhone 15 Pro"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50/20 dark:bg-slate-950/20 text-slate-805 dark:text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              {/* Description */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Description</label>
                <textarea
                  rows="3"
                  required
                  placeholder="Write a compelling overview of features, sizing, and details..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50/20 dark:bg-slate-950/20 text-slate-805 dark:text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none"
                ></textarea>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Price */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Price (₹)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="59999"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full px-4 py-2 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50/20 dark:bg-slate-950/20 text-slate-805 dark:text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                {/* Stock */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Units in Stock</label>
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="10"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full px-4 py-2 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50/20 dark:bg-slate-950/20 text-slate-805 dark:text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Category */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-4 py-2 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50/20 dark:bg-slate-950/20 text-slate-805 dark:text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                  >
                    <option value="Electronics">Electronics</option>
                    <option value="Fashion">Fashion</option>
                    <option value="Home & Kitchen">Home & Kitchen</option>
                    <option value="Fitness & Sports">Fitness & Sports</option>
                  </select>
                </div>

                {/* Rating (optional) */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Stars Rating (1-5)</label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={rating}
                    onChange={(e) => setRating(e.target.value)}
                    className="w-full px-4 py-2 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50/20 dark:bg-slate-950/20 text-slate-805 dark:text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Image URL */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Image URL (Optional)</label>
                <input
                  type="text"
                  placeholder="https://example.com/image.jpg"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50/20 dark:bg-slate-950/20 text-slate-805 dark:text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              {/* Featured toggle */}
              <div className="flex items-center gap-3 py-2 border-t border-slate-100 dark:border-slate-800 mt-2">
                <input
                  type="checkbox"
                  id="featured"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="w-4.5 h-4.5 accent-blue-500 cursor-pointer"
                />
                <label htmlFor="featured" className="text-sm font-semibold text-slate-650 dark:text-slate-350 cursor-pointer">
                  Promote to Home Page "Featured Products"
                </label>
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={savingProduct}
                className="w-full flex items-center justify-center mt-4 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/15 transition-all hover:scale-101 active:scale-99 cursor-pointer disabled:bg-blue-400 disabled:cursor-not-allowed"
              >
                {savingProduct ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Save Product Changes'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
