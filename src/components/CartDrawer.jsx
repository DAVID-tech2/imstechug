import React from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { formatUGX } from '../utils/format.js';

export default function CartDrawer() {
  const { items, subtotalUgx, drawerOpen, setDrawerOpen, updateQty, removeFromCart } = useCart();

  if (!drawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-[#02081F]/60 backdrop-blur-xs"
        onClick={() => setDrawerOpen(false)}
      />
      <aside className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10">
        <div className="px-5 py-4 bg-[#040E33] text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#00D2FF]" />
            <h2 className="font-bold text-base">Your Cart ({items.reduce((s, i) => s + i.qty, 0)})</h2>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="p-1.5 rounded-lg hover:bg-white/10 transition cursor-pointer"
            aria-label="Close cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {items.length === 0 ? (
            <div className="text-center py-16">
              <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="font-semibold text-slate-700">Your cart is empty</p>
              <p className="text-sm text-slate-500 mt-1">Explore genuine tech deals across Uganda.</p>
              <Link
                to="/shop"
                onClick={() => setDrawerOpen(false)}
                className="inline-block mt-5 px-5 py-2.5 rounded-xl bg-[#0057FF] text-white text-sm font-semibold hover:bg-[#0044CC]"
              >
                Start Shopping
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.productId} className="flex gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50/50">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-18 h-18 rounded-lg object-cover bg-white border border-slate-200 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/product/${item.productId}`}
                    onClick={() => setDrawerOpen(false)}
                    className="text-sm font-bold text-[#0A1638] line-clamp-2 hover:text-[#0057FF]"
                  >
                    {item.name}
                  </Link>
                  <p className="text-sm font-extrabold text-[#0057FF] mt-0.5">{formatUGX(item.priceUgx)}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="inline-flex items-center border border-slate-200 rounded-lg bg-white">
                      <button
                        type="button"
                        onClick={() => updateQty(item.productId, item.qty - 1)}
                        className="p-1.5 text-slate-600 hover:text-[#0057FF] cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-bold">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.productId, item.qty + 1)}
                        className="p-1.5 text-slate-600 hover:text-[#0057FF] cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.productId)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-4 border-t border-slate-200 bg-slate-50 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600 font-medium">Subtotal</span>
              <span className="text-lg font-extrabold text-[#040E33]">{formatUGX(subtotalUgx)}</span>
            </div>
            <p className="text-xs text-slate-500">Seeta University pickup FREE · Delivery transport negotiated after order.</p>
            <Link
              to="/checkout"
              onClick={() => setDrawerOpen(false)}
              className="block w-full text-center py-3 rounded-xl bg-[#0057FF] hover:bg-[#0044CC] text-white font-bold text-sm transition"
            >
              Proceed to Checkout
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
