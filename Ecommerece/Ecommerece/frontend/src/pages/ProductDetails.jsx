import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Star, ShoppingCart, Minus, Plus, ShieldCheck, Heart } from 'lucide-react';
import { ProductDetailSkeleton } from '../components/SkeletonLoader';
import { useCart } from '../context/CartContext';
import { useToast } from '../components/Toast';
import { useAuth } from '../context/AuthContext';

const ProductDetails = () => {
  const { id } = useParams();
  const { API_URL } = useAuth();
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await fetch(`${API_URL}/products/${id}`);
        const data = await response.json();
        if (data.success) {
          setProduct(data.product);
        } else {
          showToast('Product not found', 'error');
          navigate('/products');
        }
      } catch (error) {
        console.error('Failed to load product details', error);
        showToast('Connection error loading product', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id, API_URL]);

  const handleIncrement = () => {
    if (quantity < product.stock) {
      setQuantity((prev) => prev + 1);
    } else {
      showToast(`Cannot select more than ${product.stock} items (stock limit)`, 'warning');
    }
  };

  const handleDecrement = () => {
    if (quantity > 1) {
      setQuantity((prev) => prev - 1);
    }
  };

  const handleAddToCart = async () => {
    if (!product || product.stock <= 0) return;

    const result = await addToCart(product, quantity);
    if (result && result.success) {
      showToast(`Added ${quantity} "${product.title}" to cart!`, 'success');
    } else {
      showToast('Could not add items to cart', 'error');
    }
  };

  const getStockStatus = () => {
    if (product.stock === 0) {
      return {
        text: 'Out of Stock',
        style: 'bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400 border-rose-100 dark:border-rose-900/30',
      };
    }
    if (product.stock <= 5) {
      return {
        text: `Low Stock: Only ${product.stock} left`,
        style: 'bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-405 border-amber-100 dark:border-amber-900/30 animate-pulse',
      };
    }
    return {
      text: 'In Stock & Ready to Ship',
      style: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/30',
    };
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <ProductDetailSkeleton />
      </div>
    );
  }

  if (!product) return null;

  const stockStatus = getStockStatus();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col gap-8">
      {/* Back Button */}
      <div>
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to list
        </button>
      </div>

      {/* Detail Block */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-3xl p-6 sm:p-8 shadow-sm">
        {/* Left: Product Image */}
        <div className="relative aspect-square w-full rounded-2xl bg-slate-50 dark:bg-slate-950 overflow-hidden flex items-center justify-center border border-slate-100/50 dark:border-slate-850">
          <img
            src={product.image || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&q=80&w=600'}
            alt={product.title}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.src = 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&q=80&w=600';
            }}
          />
          <button
            onClick={() => {
              setIsFavorite(!isFavorite);
              showToast(isFavorite ? 'Removed from favorites' : 'Added to favorites', 'info');
            }}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/90 dark:bg-slate-900/90 shadow-md backdrop-blur-sm border border-slate-100 dark:border-slate-800 flex items-center justify-center text-slate-400 hover:text-rose-500 hover:scale-105 active:scale-95 transition-all"
          >
            <Heart className={`w-5 h-5 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
          </button>
        </div>

        {/* Right: Info */}
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            {/* Category tag */}
            <span className="inline-flex px-3 py-1 text-xs font-semibold uppercase tracking-wider rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400 self-start border border-blue-100/30 dark:border-blue-900/20">
              {product.category}
            </span>

            {/* Title */}
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
              {product.title}
            </h1>

            {/* Stars rating */}
            <div className="flex items-center gap-2">
              <div className="flex items-center">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star
                    key={idx}
                    className={`w-4 h-4 ${
                      idx < (product.rating || 5)
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-200 dark:text-slate-700'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-350">
                {product.rating || 5.0} Stars
              </span>
              <span className="text-sm text-slate-450 dark:text-slate-500">|</span>
              <span className="text-sm text-slate-450 dark:text-slate-500 font-medium">Verified Customer Ratings</span>
            </div>
          </div>

          {/* Pricing Box */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100/50 dark:border-slate-850/50 flex flex-col gap-1">
            <span className="text-xs text-slate-400 dark:text-slate-500 font-semibold uppercase tracking-wide">Special Price</span>
            <span className="text-4xl font-extrabold text-slate-950 dark:text-white">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
          </div>

          {/* Stock status indicator */}
          <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-sm font-semibold self-start ${stockStatus.style}`}>
            {stockStatus.text}
          </div>

          {/* Description */}
          <div className="space-y-2.5">
            <h3 className="font-bold text-slate-800 dark:text-slate-200">About this product</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Actions Block (Quantity + Cart) */}
          {product.stock > 0 ? (
            <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-slate-100 dark:border-slate-800">
              {/* Quantity selector */}
              <div className="flex items-center justify-between border border-slate-200 dark:border-slate-850 rounded-xl p-1 bg-slate-50/50 dark:bg-slate-950/20 sm:w-32">
                <button
                  onClick={handleDecrement}
                  className="p-2 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-white dark:hover:bg-slate-850 shadow-sm transition-all"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="font-bold text-slate-800 dark:text-slate-100 w-8 text-center">{quantity}</span>
                <button
                  onClick={handleIncrement}
                  className="p-2 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-white dark:hover:bg-slate-850 shadow-sm transition-all"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Add to Cart button */}
              <button
                onClick={handleAddToCart}
                className="flex-grow flex items-center justify-center gap-2 py-3 px-6 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-500/20 hover:shadow-blue-500/35 rounded-xl transition-all cursor-pointer hover:scale-102 active:scale-98"
              >
                <ShoppingCart className="w-4.5 h-4.5" />
                Add to Cart
              </button>
            </div>
          ) : (
            <div className="pt-6 border-t border-slate-100 dark:border-slate-800">
              <button
                disabled
                className="w-full py-3 px-6 text-sm font-semibold text-slate-400 bg-slate-100 dark:bg-slate-850 rounded-xl cursor-not-allowed text-center"
              >
                Out of Stock
              </button>
            </div>
          )}

          {/* Guarantee Badges */}
          <div className="flex items-center gap-2 text-xs text-slate-400 mt-2 font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>100% Original Product. Eligible for 15 Days Return.</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
