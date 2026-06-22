import React from 'react';
import { Star, ShoppingCart } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useToast } from './Toast';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleAddToCart = async (e) => {
    e.preventDefault(); // Stop navigation click
    e.stopPropagation();
    
    if (product.stock <= 0) return;

    const result = await addToCart(product, 1);
    if (result && result.success) {
      showToast(`Added "${product.title}" to cart!`, 'success');
    } else {
      showToast('Could not add item to cart', 'error');
    }
  };

  const getStockBadge = () => {
    if (product.stock === 0) {
      return (
        <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-rose-50 text-rose-600 dark:bg-rose-950/30 dark:text-rose-400">
          Out of Stock
        </span>
      );
    }
    if (product.stock <= 5) {
      return (
        <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400 animate-pulse">
          Only {product.stock} left
        </span>
      );
    }
    return (
      <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400">
        In Stock
      </span>
    );
  };

  return (
    <div 
      onClick={() => navigate(`/products/${product._id}`)}
      className="group bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl p-4 flex flex-col gap-4 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer"
    >
      {/* Product Image */}
      <div className="relative w-full aspect-square bg-slate-50 dark:bg-slate-950 rounded-xl overflow-hidden flex items-center justify-center">
        <img 
          src={product.image || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&q=80&w=600'} 
          alt={product.title} 
          className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&q=80&w=600';
          }}
        />
        {/* Category Floating Tag */}
        <span className="absolute top-2.5 left-2.5 px-2.5 py-1 text-[11px] font-semibold tracking-wider bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm rounded-lg shadow-sm border border-slate-100/50 dark:border-slate-800/50 uppercase text-slate-500 dark:text-slate-400">
          {product.category}
        </span>
      </div>

      {/* Info Block */}
      <div className="flex flex-col gap-1.5 flex-grow">
        {/* Rating Row */}
        <div className="flex items-center gap-1">
          {Array.from({ length: 5 }).map((_, idx) => (
            <Star 
              key={idx} 
              className={`w-3.5 h-3.5 ${
                idx < (product.rating || 5) 
                  ? 'fill-amber-400 text-amber-400' 
                  : 'text-slate-200 dark:text-slate-700'
              }`}
            />
          ))}
          <span className="text-xs text-slate-400 dark:text-slate-500 ml-1">({product.rating || 5.0})</span>
        </div>

        {/* Title */}
        <h3 className="font-semibold text-slate-800 dark:text-slate-100 line-clamp-1 group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors">
          {product.title}
        </h3>

        {/* Description Snippet */}
        <p className="text-xs text-slate-400 dark:text-slate-500 line-clamp-2 leading-relaxed">
          {product.description}
        </p>
      </div>

      {/* Pricing and Action Row */}
      <div className="flex items-center justify-between pt-3 border-t border-slate-50 dark:border-slate-800/80 mt-auto">
        <div className="flex flex-col">
          <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">Price</span>
          <span className="text-lg font-bold text-slate-950 dark:text-white">
            ₹{product.price.toLocaleString('en-IN')}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {getStockBadge()}
          <button
            onClick={handleAddToCart}
            disabled={product.stock <= 0}
            className={`w-9 h-9 flex items-center justify-center rounded-xl transition-all duration-200 shadow-md ${
              product.stock > 0
                ? 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-blue-500/25 active:scale-95 cursor-pointer'
                : 'bg-slate-100 text-slate-400 dark:bg-slate-850 dark:text-slate-600 cursor-not-allowed shadow-none'
            }`}
            title={product.stock > 0 ? "Add to Cart" : "Out of Stock"}
          >
            <ShoppingCart className="w-4.5 h-4.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
