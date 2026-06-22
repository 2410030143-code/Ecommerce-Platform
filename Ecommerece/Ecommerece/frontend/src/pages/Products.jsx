import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Search, SlidersHorizontal, ArrowUpDown, X, Star } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { ProductGridSkeleton } from '../components/SkeletonLoader';
import { useAuth } from '../context/AuthContext';

const Products = () => {
  const { API_URL } = useAuth();
  const location = useLocation();

  // Parsing category from URL if navigated from home page
  const queryParams = new URLSearchParams(location.search);
  const initialCategory = queryParams.get('category') || 'All';
  const initialFeatured = queryParams.get('featured') || '';

  // State variables
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [maxPrice, setMaxPrice] = useState(200000);
  const [minRating, setMinRating] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState('newest');
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Sync category state if URL search query changes
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const cat = params.get('category');
    if (cat) {
      setSelectedCategory(cat);
    }
  }, [location.search]);

  // Fetch filtered products
  const fetchProducts = async () => {
    setLoading(true);
    try {
      let url = `${API_URL}/products?category=${selectedCategory}&sort=${sort}`;
      
      if (search) url += `&search=${encodeURIComponent(search)}`;
      if (maxPrice) url += `&maxPrice=${maxPrice}`;
      if (minRating) url += `&rating=${minRating}`;
      if (inStockOnly) url += `&availability=in-stock`;
      if (initialFeatured === 'true') url += `&featured=true`;

      const response = await fetch(url);
      const data = await response.json();
      if (data.success) {
        setProducts(data.products || []);
      }
    } catch (error) {
      console.error('Failed to load products', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Debounce/Trigger fetch on filter change
    const delayDebounceFn = setTimeout(() => {
      fetchProducts();
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [selectedCategory, search, maxPrice, minRating, inStockOnly, sort, location.search]);

  const resetFilters = () => {
    setSearch('');
    setSelectedCategory('All');
    setMaxPrice(200000);
    setMinRating(0);
    setInStockOnly(false);
    setSort('newest');
  };

  const categoriesList = ['All', 'Electronics', 'Fashion', 'Home & Kitchen', 'Fitness & Sports'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">
      {/* Header and Search Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Shop Catalog</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Browse and filter through our selection of high-end items.
          </p>
        </div>

        {/* Search Bar Input */}
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search items by name or keywords..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
          />
        </div>
      </div>

      {/* Sorting & Filter Toggles */}
      <div className="flex justify-between items-center bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl px-6 py-4 shadow-sm">
        <button
          onClick={() => setShowMobileFilters(true)}
          className="flex lg:hidden items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-350 hover:text-blue-600 dark:hover:text-blue-450 transition-colors"
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filters
        </button>

        <span className="hidden lg:inline text-sm text-slate-500 dark:text-slate-400 font-medium">
          Showing <span className="text-slate-800 dark:text-slate-200 font-semibold">{products.length}</span> products
        </span>

        {/* Sorting Dropdown */}
        <div className="flex items-center gap-2.5">
          <ArrowUpDown className="w-4 h-4 text-slate-400" />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="bg-transparent text-sm text-slate-700 dark:text-slate-300 font-semibold focus:outline-none cursor-pointer hover:text-blue-500"
          >
            <option value="newest" className="dark:bg-slate-900">Newest Arrivals</option>
            <option value="price-low-high" className="dark:bg-slate-900">Price: Low to High</option>
            <option value="price-high-low" className="dark:bg-slate-900">Price: High to Low</option>
            <option value="rating" className="dark:bg-slate-900">Highest Rated</option>
          </select>
        </div>
      </div>

      {/* Main Grid Content */}
      <div className="flex gap-8 items-start">
        {/* Desktop Filter Sidebar */}
        <aside className="hidden lg:flex flex-col gap-6 w-64 flex-shrink-0 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="font-bold text-slate-850 dark:text-slate-150">Filters</h3>
            <button onClick={resetFilters} className="text-xs font-semibold text-blue-500 hover:text-blue-600 transition-colors">
              Reset All
            </button>
          </div>

          {/* Categories Filter */}
          <div className="flex flex-col gap-2">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Categories</h4>
            {categoriesList.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`text-sm text-left py-1.5 px-2.5 rounded-lg transition-colors font-medium ${
                  selectedCategory === cat
                    ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/20 font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-850/50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Price Range Filter */}
          <div className="flex flex-col gap-3 pt-4 border-t border-slate-50 dark:border-slate-800">
            <div className="flex justify-between items-center text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
              <span>Max Price</span>
              <span className="text-slate-700 dark:text-slate-300 font-semibold text-sm font-sans normal-case">
                ₹{maxPrice.toLocaleString('en-IN')}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="200000"
              step="500"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-blue-500 h-1 bg-slate-200 dark:bg-slate-800 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>₹0</span>
              <span>₹2L+</span>
            </div>
          </div>

          {/* Ratings Filter */}
          <div className="flex flex-col gap-2.5 pt-4 border-t border-slate-50 dark:border-slate-800">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Minimum Rating</h4>
            <div className="flex flex-col gap-1.5">
              {[0, 4, 3].map((stars) => (
                <button
                  key={stars}
                  onClick={() => setMinRating(stars)}
                  className={`flex items-center gap-2.5 py-1 px-2.5 rounded-lg text-sm text-left transition-colors font-medium ${
                    minRating === stars
                      ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/20 font-semibold'
                      : 'text-slate-600 dark:text-slate-450 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span className="flex items-center text-amber-400">
                    <Star className="w-3.5 h-3.5 fill-amber-400 mr-0.5" />
                    {stars === 0 ? 'Any Stars' : `${stars}★ & above`}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Availability Filter */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-50 dark:border-slate-800">
            <label htmlFor="inStock" className="text-sm font-semibold text-slate-600 dark:text-slate-400 cursor-pointer">
              Show In-Stock Only
            </label>
            <input
              type="checkbox"
              id="inStock"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="w-4 h-4 accent-blue-550 border-slate-300 dark:border-slate-700 rounded focus:ring-blue-500 cursor-pointer"
            />
          </div>
        </aside>

        {/* Product Catalog Grid */}
        <div className="flex-grow">
          {loading ? (
            <ProductGridSkeleton count={8} />
          ) : products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          ) : (
            /* Premium Empty State */
            <div className="flex flex-col items-center justify-center py-20 px-4 text-center bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl shadow-sm">
              <span className="text-6xl mb-4">📦</span>
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200">No products found</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-sm">
                We couldn't find any items matching your selected criteria. Try changing your filters or searching for something else.
              </p>
              <button
                onClick={resetFilters}
                className="mt-6 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-500/10 rounded-xl transition-all cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filters Drawer Overlay */}
      {showMobileFilters && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm"
            onClick={() => setShowMobileFilters(false)}
          ></div>

          {/* Drawer content */}
          <div className="relative w-80 max-w-full bg-white dark:bg-slate-900 h-full p-6 shadow-2xl flex flex-col gap-6 z-50 overflow-y-auto animate-slide-left">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-3">
              <h3 className="font-bold text-lg text-slate-850 dark:text-slate-150">Filters</h3>
              <button
                onClick={() => setShowMobileFilters(false)}
                className="p-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Categories */}
            <div className="flex flex-col gap-2">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Categories</h4>
              {categoriesList.map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setSelectedCategory(cat);
                    setShowMobileFilters(false);
                  }}
                  className={`text-sm text-left py-2 px-3 rounded-lg font-medium transition-colors ${
                    selectedCategory === cat
                      ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/20'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850/50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Price slider */}
            <div className="flex flex-col gap-3 pt-4 border-t border-slate-50 dark:border-slate-800">
              <div className="flex justify-between items-center text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                <span>Max Price</span>
                <span className="text-slate-700 dark:text-slate-350 font-semibold font-sans normal-case">
                  ₹{maxPrice.toLocaleString('en-IN')}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="200000"
                step="500"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-blue-500 h-1 bg-slate-200 dark:bg-slate-800 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>₹0</span>
                <span>₹2L+</span>
              </div>
            </div>

            {/* Ratings */}
            <div className="flex flex-col gap-2.5 pt-4 border-t border-slate-50 dark:border-slate-800">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Minimum Rating</h4>
              <div className="flex flex-col gap-1.5">
                {[0, 4, 3].map((stars) => (
                  <button
                    key={stars}
                    onClick={() => {
                      setMinRating(stars);
                      setShowMobileFilters(false);
                    }}
                    className={`flex items-center gap-2 py-2 px-3 rounded-lg text-sm text-left transition-colors font-medium ${
                      minRating === stars
                        ? 'text-blue-600 dark:text-blue-405 bg-blue-50 dark:bg-blue-950/20'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center text-amber-400">
                      <Star className="w-3.5 h-3.5 fill-amber-400 mr-0.5" />
                      {stars === 0 ? 'Any Stars' : `${stars}★ & above`}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Checkbox */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-50 dark:border-slate-800">
              <label htmlFor="inStockMobile" className="text-sm font-semibold text-slate-650 dark:text-slate-400 cursor-pointer">
                Show In-Stock Only
              </label>
              <input
                type="checkbox"
                id="inStockMobile"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="w-4.5 h-4.5 accent-blue-500"
              />
            </div>

            <button
              onClick={() => {
                resetFilters();
                setShowMobileFilters(false);
              }}
              className="w-full mt-auto py-2.5 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-colors"
            >
              Reset Filters
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
