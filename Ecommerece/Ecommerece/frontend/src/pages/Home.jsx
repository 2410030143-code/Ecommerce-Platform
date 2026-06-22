import React, { useState, useEffect } from 'react';
import { ShoppingBag, ArrowRight, Monitor, Shirt, Sparkles, Dumbbell, ShieldCheck, Truck, RefreshCw } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { ProductGridSkeleton } from '../components/SkeletonLoader';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const { API_URL } = useAuth();
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const response = await fetch(`${API_URL}/products?featured=true`);
        const data = await response.json();
        if (data.success) {
          setFeaturedProducts(data.products || []);
        }
      } catch (error) {
        console.error('Failed to load featured products', error);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, [API_URL]);

  const categories = [
    { name: 'Electronics', icon: <Monitor className="w-5 h-5" />, color: 'from-blue-500/10 to-indigo-500/10 text-blue-600 dark:text-blue-400' },
    { name: 'Fashion', icon: <Shirt className="w-5 h-5" />, color: 'from-pink-500/10 to-rose-500/10 text-pink-600 dark:text-pink-405' },
    { name: 'Home & Kitchen', icon: <Sparkles className="w-5 h-5" />, color: 'from-amber-500/10 to-orange-500/10 text-amber-600 dark:text-amber-400' },
    { name: 'Fitness & Sports', icon: <Dumbbell className="w-5 h-5" />, color: 'from-emerald-500/10 to-teal-500/10 text-emerald-600 dark:text-emerald-400' },
  ];

  return (
    <div className="flex flex-col gap-16 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-900 text-white mt-4 mx-4 md:mx-8 px-8 py-20 md:py-28 shadow-2xl">
        {/* Background Gradients */}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950/60 z-0"></div>
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-blue-500/20 blur-3xl z-0 animate-pulse"></div>

        <div className="relative z-10 max-w-3xl flex flex-col gap-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold uppercase tracking-wider self-start">
            <ShoppingBag className="w-3.5 h-3.5" />
            Welcome to ShopSphere
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold leading-tight tracking-tight">
            Elevate Your <br />
            <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
              Digital Shopping
            </span>
          </h1>

          <p className="text-slate-350 text-base md:text-lg max-w-xl leading-relaxed">
            Discover curated, premium gadgets, stylish fashion, elegant home items, and state-of-the-art fitness gears. All in one lightning-fast platform.
          </p>

          <div className="flex flex-wrap gap-4 mt-2">
            <button
              onClick={() => navigate('/products')}
              className="flex items-center gap-2 px-6 py-3.5 text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-lg shadow-blue-600/20 transition-all cursor-pointer hover:shadow-blue-600/35 hover:scale-102 active:scale-98"
            >
              Shop Collection
              <ArrowRight className="w-4.5 h-4.5" />
            </button>
            <button
              onClick={() => navigate('/products?featured=true')}
              className="px-6 py-3.5 text-sm font-semibold bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white rounded-xl transition-all cursor-pointer active:scale-98"
            >
              Featured Deals
            </button>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="max-w-7xl mx-auto px-4 w-full sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 text-center max-w-xl mx-auto mb-10">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Shop by Category</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Explore our collections across handpicked categories tailored for your specific lifestyle.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {categories.map((cat) => (
            <div
              key={cat.name}
              onClick={() => navigate(`/products?category=${cat.name}`)}
              className="group flex flex-col items-center justify-center p-6 sm:p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 text-center cursor-pointer shadow-sm hover:shadow-md hover:border-slate-200 dark:hover:border-slate-700 transition-all duration-300 hover:-translate-y-1"
            >
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-tr ${cat.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                {cat.icon}
              </div>
              <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm sm:text-base">
                {cat.name}
              </h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 flex items-center gap-1 group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors">
                Browse
                <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-all transform translate-x-[-4px] group-hover:translate-x-0" />
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 w-full sm:px-6 lg:px-8">
        <div className="flex justify-between items-end mb-10">
          <div className="flex flex-col gap-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">Curated Choice</div>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Featured Products</h2>
          </div>
          <Link to="/products" className="hidden sm:flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300">
            View All Products
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : featuredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {featuredProducts.slice(0, 4).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl">
            <span className="text-4xl">📦</span>
            <p className="text-slate-500 dark:text-slate-400 mt-3 font-medium">No featured products found</p>
          </div>
        )}
      </section>

      {/* Core Values Section */}
      <section className="max-w-7xl mx-auto px-4 w-full sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 p-8 md:p-12 rounded-3xl bg-slate-50 dark:bg-slate-900/40 border border-slate-100/50 dark:border-slate-800/60">
          <div className="flex gap-4">
            <div className="w-12 h-12 flex-shrink-0 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Truck className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-semibold text-slate-800 dark:text-slate-200">Express Shipping</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">Free, secure, and tracked shipping on all items over ₹1,999. Straight to your doorstep.</p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="w-12 h-12 flex-shrink-0 rounded-xl bg-pink-500/10 text-pink-600 dark:text-pink-400 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-semibold text-slate-800 dark:text-slate-200">Security Assured</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">Strict authentication, encrypted order validation, and safe data handling protocols.</p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="w-12 h-12 flex-shrink-0 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <RefreshCw className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-semibold text-slate-800 dark:text-slate-200">Hassle-Free Returns</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">Did not like what you got? Return within 15 days with our instant reverse-pickup service.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
