import React from 'react';
import { Link } from 'react-router-dom';
import { Eye, Heart, ShoppingCart, Star } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { calcDiscountPercent, formatCompactCount, formatUGX } from '../utils/format.js';

export default function ProductCard({ product, view = 'grid' }) {
  const { addToCart, toggleWishlist, isWishlisted } = useCart();
  const discount = calcDiscountPercent(product.priceUgx, product.compareAtUgx);
  const saved = isWishlisted(product.id);
  const outOfStock = Number(product.stock ?? 0) <= 0;

  const badgeText =
    discount > 0
      ? `-${discount}%`
      : product.badges?.[0] || (product.isNewArrival ? 'New' : null);

  const badgeColor =
    discount > 0
      ? 'bg-rose-600 text-white'
      : badgeText === 'Bestseller' || badgeText === 'Trending' || badgeText === 'Hot Deal'
        ? 'bg-emerald-600 text-white'
        : 'bg-[#0057FF] text-white';

  if (view === 'list') {
    return (
      <article className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col sm:flex-row gap-4 hover:shadow-lg hover:border-[#0057FF]/30 transition">
        <Link
          to={`/product/${product.id}`}
          className="relative w-full sm:w-44 h-44 bg-slate-50 rounded-xl overflow-hidden shrink-0 flex items-center justify-center"
        >
          {badgeText && (
            <span className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${badgeColor}`}>
              {badgeText}
            </span>
          )}
          <img
            src={product.images?.[0]}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover hover:scale-105 transition duration-300"
          />
        </Link>

        <div className="flex-1 flex flex-col justify-between gap-2 min-w-0">
          <div>
            <div className="flex items-start justify-between gap-2">
              <Link
                to={`/product/${product.id}`}
                className="font-bold text-[#0A1638] hover:text-[#0057FF] text-base leading-snug"
              >
                {product.name}
              </Link>
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Save to wishlist"
                className={`p-1.5 rounded-full border shrink-0 transition ${
                  saved ? 'border-rose-200 bg-rose-50 text-rose-600' : 'border-slate-200 text-slate-400 hover:text-rose-500'
                }`}
              >
                <Heart className={`w-4 h-4 ${saved ? 'fill-rose-500' : ''}`} />
              </button>
            </div>
            <p className="text-sm text-slate-500 mt-1 line-clamp-2">{product.shortDesc}</p>
            <div className="flex items-center gap-1.5 mt-2 text-xs text-slate-500">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span className="font-semibold text-slate-700">{product.rating || 4.8}</span>
              <span>({formatCompactCount(product.reviewCount || 0)})</span>
              <span className="mx-1">•</span>
              <span className={outOfStock ? 'text-rose-600 font-medium' : 'text-emerald-600 font-medium'}>
                {outOfStock ? 'Out of Stock' : 'In Stock'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-extrabold text-[#040E33]">{formatUGX(product.priceUgx)}</span>
              {product.compareAtUgx > product.priceUgx && (
                <span className="text-xs text-slate-400 line-through">{formatUGX(product.compareAtUgx)}</span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={outOfStock}
                onClick={() => addToCart(product)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0057FF] hover:bg-[#0044CC] disabled:bg-slate-300 text-white text-sm font-semibold transition cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" />
                {outOfStock ? 'Sold Out' : 'Add to Cart'}
              </button>
              <Link
                to={`/product/${product.id}`}
                className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:border-[#0057FF] hover:text-[#0057FF] transition"
                aria-label="View product"
              >
                <Eye className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="bg-white rounded-2xl border border-slate-200/80 p-3 flex flex-col hover:shadow-lg hover:border-[#0057FF]/30 transition group">
      <div className="relative aspect-square rounded-xl bg-slate-50 overflow-hidden mb-3">
        {badgeText && (
          <span className={`absolute top-2 left-2 z-10 px-2.5 py-0.5 rounded-full text-[11px] font-bold shadow-sm ${badgeColor}`}>
            {badgeText}
          </span>
        )}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label="Toggle wishlist"
          className={`absolute top-2 right-2 z-10 w-8 h-8 rounded-full flex items-center justify-center bg-white/90 shadow-sm transition cursor-pointer ${
            saved ? 'text-rose-500' : 'text-slate-400 hover:text-rose-500'
          }`}
        >
          <Heart className={`w-4 h-4 ${saved ? 'fill-rose-500' : ''}`} />
        </button>
        <Link to={`/product/${product.id}`} className="block w-full h-full">
          <img
            src={product.images?.[0]}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
          />
        </Link>
      </div>

      <Link
        to={`/product/${product.id}`}
        className="text-sm font-bold text-[#0A1638] hover:text-[#0057FF] line-clamp-2 min-h-[2.5rem] leading-snug"
      >
        {product.name}
      </Link>

      <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2">
        <span className="text-[15px] font-extrabold text-[#040E33]">{formatUGX(product.priceUgx)}</span>
        {product.compareAtUgx > product.priceUgx && (
          <span className="text-[11px] text-slate-400 line-through">{formatUGX(product.compareAtUgx)}</span>
        )}
      </div>

      <div className="mt-1 flex items-center gap-1 text-xs text-slate-500 mb-3">
        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
        <span className="font-semibold text-slate-700">{product.rating || 4.8}</span>
        <span>({formatCompactCount(product.reviewCount || 0)})</span>
      </div>

      <div className="mt-auto flex items-center gap-1.5">
        <button
          type="button"
          disabled={outOfStock}
          onClick={() => addToCart(product)}
          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#0057FF] hover:bg-[#0044CC] disabled:bg-slate-300 text-white text-xs sm:text-sm font-semibold transition cursor-pointer"
        >
          <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
          <span>{outOfStock ? 'Sold Out' : 'Add to Cart'}</span>
        </button>
        <Link
          to={`/product/${product.id}`}
          aria-label="Product details"
          className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:border-[#0057FF] hover:text-[#0057FF] transition"
        >
          <Eye className="w-4 h-4" />
        </Link>
      </div>
    </article>
  );
}
