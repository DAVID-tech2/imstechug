import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Headphones,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck
} from 'lucide-react';
import ProductCard from '../components/ProductCard.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { calcDiscountPercent, formatCompactCount, formatUGX } from '../utils/format.js';

export default function ProductDetail() {
  const { id } = useParams();
  const { products, settings } = useStore();
  const { addToCart, toggleWishlist, isWishlisted, setDrawerOpen } = useCart();

  const product = products.find((p) => p.id === id) || products[0];
  const [selectedImage, setSelectedImage] = useState(0);
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState('description');

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold text-[#040E33]">Product Not Found</h1>
        <Link to="/shop" className="inline-block mt-4 px-5 py-2.5 rounded-xl bg-[#0057FF] text-white font-bold text-sm">
          Back to Shop
        </Link>
      </div>
    );
  }

  const images = product.images?.length ? product.images : [''];
  const discount = calcDiscountPercent(product.priceUgx, product.compareAtUgx);
  const saved = isWishlisted(product.id);
  const outOfStock = Number(product.stock ?? 0) <= 0;
  const related = products.filter((p) => p.id !== product.id).slice(0, 4);

  return (
    <div>
      <section className="hero-mesh text-white py-8 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-xs text-white/70 mb-1">
            <Link to="/" className="hover:text-white">Home</Link> /{' '}
            <Link to="/shop" className="hover:text-white">Shop</Link> /{' '}
            <span className="text-white">{product.name}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">Product Details</h1>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-10">
        <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-8 grid lg:grid-cols-12 gap-8 shadow-sm">
          {/* Gallery */}
          <div className="lg:col-span-6 space-y-3">
            <div className="relative aspect-square rounded-2xl bg-slate-50 border border-slate-200 overflow-hidden">
              {discount > 0 && (
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-rose-600 text-white text-xs font-bold">
                  -{discount}% OFF
                </span>
              )}
              <img
                src={images[selectedImage] || images[0]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {images.map((img, idx) => (
                  <button
                    key={img + idx}
                    type="button"
                    onClick={() => setSelectedImage(idx)}
                    className={`w-20 h-20 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer ${
                      selectedImage === idx ? 'border-[#0057FF]' : 'border-slate-200'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#0057FF]">{product.brand}</p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#040E33] mt-1">{product.name}</h2>
              <p className="text-sm text-slate-600 mt-1.5">{product.shortDesc}</p>
            </div>

            <div className="flex items-center gap-2 text-sm">
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star key={idx} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <span className="font-bold text-[#040E33]">{product.rating || 4.8}</span>
              <span className="text-slate-500">({formatCompactCount(product.reviewCount || 0)} reviews)</span>
            </div>

            <div className="flex flex-wrap items-baseline gap-3 pt-1">
              <span className="text-3xl font-extrabold text-[#040E33]">{formatUGX(product.priceUgx)}</span>
              {product.compareAtUgx > product.priceUgx && (
                <span className="text-base text-slate-400 line-through">{formatUGX(product.compareAtUgx)}</span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                  outOfStock ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {outOfStock ? 'Out of Stock' : `In Stock (${product.stock} available)`}
              </span>
              {product.sku && <span className="text-xs text-slate-400">SKU: {product.sku}</span>}
            </div>

            {product.highlights?.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
                {product.highlights.slice(0, 4).map((h) => (
                  <div
                    key={h}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-center text-xs font-bold text-[#040E33]"
                  >
                    {h}
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-3">
              <div className="inline-flex items-center border border-slate-300 rounded-xl bg-white">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-3 hover:text-[#0057FF] cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 font-bold text-sm">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  className="p-3 hover:text-[#0057FF] cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={() => {
                  addToCart(product, qty);
                  setDrawerOpen(true);
                }}
                className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-[#0057FF] hover:bg-[#0044CC] disabled:bg-slate-300 text-white font-bold text-sm transition cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" />
                {outOfStock ? 'Out of Stock' : 'Add to Cart'}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Add to wishlist"
                className={`p-3.5 rounded-xl border transition cursor-pointer ${
                  saved ? 'border-rose-300 bg-rose-50 text-rose-600' : 'border-slate-300 text-slate-600 hover:border-rose-300 hover:text-rose-500'
                }`}
              >
                <Heart className={`w-5 h-5 ${saved ? 'fill-rose-500' : ''}`} />
              </button>
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-2 text-xs sm:text-sm text-slate-600">
              <div className="flex items-center gap-2.5">
                <Truck className="w-4 h-4 text-[#0057FF] shrink-0" />
                <span>{settings.deliveryNote}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#0057FF] shrink-0" />
                <span>Pay via MTN MoMo, Airtel Money, Card or WhatsApp confirmation</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Headphones className="w-4 h-4 text-[#0057FF] shrink-0" />
                <span>Direct support on {settings.phone}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="flex overflow-x-auto border-b border-slate-200 bg-slate-50">
            {[
              { id: 'description', label: 'Description' },
              { id: 'specs', label: 'Specifications' },
              { id: 'shipping', label: 'Shipping & Warranty' }
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`px-6 py-3.5 text-sm font-bold whitespace-nowrap cursor-pointer transition ${
                  activeTab === t.id
                    ? 'bg-[#0057FF] text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="p-6 text-sm text-slate-700 leading-relaxed">
            {activeTab === 'description' && (
              <div className="space-y-3 max-w-3xl">
                <h3 className="text-lg font-extrabold text-[#040E33]">Overview</h3>
                <p>{product.description || product.shortDesc}</p>
              </div>
            )}
            {activeTab === 'specs' && (
              <div className="max-w-2xl divide-y divide-slate-200">
                {Object.entries(product.specs || { Brand: product.brand, Category: product.category }).map(([k, v]) => (
                  <div key={k} className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                    <span className="font-bold text-[#040E33]">{k}</span>
                    <span className="text-slate-600">{String(v)}</span>
                  </div>
                ))}
              </div>
            )}
            {activeTab === 'shipping' && (
              <div className="space-y-3 max-w-3xl">
                <h3 className="text-lg font-extrabold text-[#040E33]">Nationwide Uganda Delivery &amp; Warranty</h3>
                <p>{settings.deliveryNote}</p>
                <p>
                  Every device sold by IMSTECH is inspected before dispatch and backed by warranty support.
                  If you ever encounter an issue, submit a quick ticket via our{' '}
                  <Link to="/repair" className="text-[#0057FF] font-bold hover:underline">
                    Repair &amp; Report
                  </Link>{' '}
                  page.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Related */}
        <section className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#040E33]">Related Products</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
