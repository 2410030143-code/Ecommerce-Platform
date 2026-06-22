import React from 'react';

// Single Product Card Skeleton
export const ProductCardSkeleton = () => {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-4 flex flex-col gap-4 animate-pulse">
      {/* Image Block */}
      <div className="w-full aspect-square bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
      
      {/* Info Block */}
      <div className="flex flex-col gap-2 flex-grow">
        <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/3"></div>
        <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-3/4"></div>
        <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/4 mt-1"></div>
      </div>
      
      {/* Price & Cart Button Row */}
      <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-50 dark:border-slate-800">
        <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-1/3"></div>
        <div className="h-9 bg-slate-200 dark:bg-slate-800 rounded-lg w-24"></div>
      </div>
    </div>
  );
};

// Grid of Product Card Skeletons
export const ProductGridSkeleton = ({ count = 8 }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <ProductCardSkeleton key={idx} />
      ))}
    </div>
  );
};

// Product Details Page Skeleton
export const ProductDetailSkeleton = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 animate-pulse">
      {/* Product Image Area */}
      <div className="w-full aspect-square bg-slate-200 dark:bg-slate-800 rounded-3xl"></div>

      {/* Product Details Area */}
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-24"></div>
          <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded w-4/5"></div>
          <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded w-32 mt-1"></div>
        </div>

        <div className="h-12 bg-slate-200 dark:bg-slate-800 rounded w-1/3"></div>

        <div className="space-y-2 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-full"></div>
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-full"></div>
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-2/3"></div>
        </div>

        <div className="flex gap-4 pt-6">
          <div className="h-12 bg-slate-200 dark:bg-slate-800 rounded-xl w-32"></div>
          <div className="h-12 bg-slate-200 dark:bg-slate-800 rounded-xl flex-grow"></div>
        </div>
      </div>
    </div>
  );
};

// Admin Stats Cards Skeleton
export const StatsSkeleton = () => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
      {Array.from({ length: 4 }).map((_, idx) => (
        <div key={idx} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-20"></div>
            <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-16"></div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-slate-200 dark:bg-slate-800"></div>
        </div>
      ))}
    </div>
  );
};

// Table List Skeleton (for Orders and Product Admin lists)
export const TableSkeleton = ({ rows = 5 }) => {
  return (
    <div className="w-full bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden animate-pulse">
      <div className="h-12 bg-slate-100 dark:bg-slate-800 w-full border-b border-slate-200 dark:border-slate-700"></div>
      <div className="p-4 space-y-4">
        {Array.from({ length: rows }).map((_, idx) => (
          <div key={idx} className="flex justify-between items-center py-2 border-b border-slate-50 dark:border-slate-800 last:border-0">
            <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded w-1/4"></div>
            <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded w-1/6"></div>
            <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded w-12"></div>
            <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-lg w-20"></div>
          </div>
        ))}
      </div>
    </div>
  );
};
