import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Clock, Package, Search, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { formatShortDate, formatUGX } from '../utils/format.js';

const STAGES = [
  { key: 'Pending', label: 'Pending', icon: Clock },
  { key: 'Confirmed', label: 'Confirmed', icon: CheckCircle2 },
  { key: 'Dispatched', label: 'Dispatched', icon: Truck },
  { key: 'Delivered', label: 'Delivered', icon: Package }
];

export default function TrackOrder() {
  const { lookupOrderByNumber } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialOrder = searchParams.get('order') || '';

  const [orderInput, setOrderInput] = useState(initialOrder);
  const [contactFilter, setContactFilter] = useState('');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function performLookup(num) {
    const clean = String(num || '').trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setError('');
    setOrder(null);
    try {
      const found = await lookupOrderByNumber(clean);
      if (!found) {
        setError(`Order ${clean} was not found. Double-check your IMS-YY-XXXXXX order number.`);
        return;
      }
      if (contactFilter.trim()) {
        const q = contactFilter.trim().toLowerCase();
        const phoneMatch = String(found.customer?.phone || '').toLowerCase().includes(q);
        const emailMatch = String(found.customer?.email || '').toLowerCase().includes(q);
        if (!phoneMatch && !emailMatch) {
          setError('Order found, but phone/email does not match our records.');
          return;
        }
      }
      setOrder(found);
    } catch {
      setError('Unable to look up that order right now.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialOrder) {
      performLookup(initialOrder);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialOrder]);

  function handleSubmit(e) {
    e.preventDefault();
    setSearchParams(orderInput.trim() ? { order: orderInput.trim().toUpperCase() } : {});
    performLookup(orderInput);
  }

  const activeIdx = order
    ? Math.max(
        0,
        STAGES.findIndex((s) => s.key.toLowerCase() === String(order.status || 'Pending').toLowerCase())
      )
    : 0;

  return (
    <div>
      <section className="hero-mesh text-white py-10 px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-extrabold">Track Your Order</h1>
          <p className="text-sm text-white/80 mt-1">
            Enter your <span className="font-mono font-bold">IMS-YY-XXXXXX</span> order number to check live fulfillment &amp; payment verification.
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 py-10 space-y-6">
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Order Number *</label>
              <input
                required
                value={orderInput}
                onChange={(e) => setOrderInput(e.target.value)}
                placeholder="e.g. IMS-26-482910"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 font-mono text-sm uppercase focus:outline-none focus:border-[#0057FF]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Phone or Email (optional check)</label>
              <input
                value={contactFilter}
                onChange={(e) => setContactFilter(e.target.value)}
                placeholder="+256 7XX... or email"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0057FF]"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#0057FF] hover:bg-[#0044CC] text-white font-bold text-sm cursor-pointer"
          >
            <Search className="w-4 h-4" />
            {loading ? 'Searching...' : 'Track Order'}
          </button>
        </form>

        {error && (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-sm font-semibold text-rose-700">
            {error}
          </div>
        )}

        {order && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
              <div>
                <p className="text-xs font-bold uppercase text-slate-400">Order Number</p>
                <h2 className="text-2xl font-extrabold font-mono text-[#040E33]">{order.orderNumber}</h2>
                <p className="text-xs text-slate-500 mt-0.5">Placed {formatShortDate(order.createdAt)}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                  {order.paymentStatus || 'Pending Verification'}
                </span>
                <span className="px-3 py-1 rounded-full bg-blue-100 text-[#0057FF] text-xs font-bold">
                  {order.status || 'Pending'}
                </span>
              </div>
            </div>

            {/* 4-Stage Stepper */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {STAGES.map((stage, idx) => {
                const done = idx <= activeIdx;
                const Icon = stage.icon;
                return (
                  <div
                    key={stage.key}
                    className={`rounded-2xl border p-4 text-center transition ${
                      done
                        ? 'border-[#0057FF] bg-blue-50/70 text-[#0057FF]'
                        : 'border-slate-200 bg-slate-50 text-slate-400'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-full mx-auto mb-2 flex items-center justify-center ${
                        done ? 'bg-[#0057FF] text-white' : 'bg-slate-200 text-slate-400'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <p className="text-xs font-extrabold">{stage.label}</p>
                  </div>
                );
              })}
            </div>

            <div className="grid sm:grid-cols-3 gap-4 text-sm bg-slate-50 rounded-2xl p-4 border border-slate-200">
              <div>
                <p className="text-[11px] font-bold uppercase text-slate-400">Payment Method</p>
                <p className="font-bold text-[#040E33]">{order.paymentMethod}</p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase text-slate-400">Tx Ref</p>
                <p className="font-mono font-bold text-[#040E33]">{order.paymentReference || '—'}</p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase text-slate-400">Delivery Zone</p>
                <p className="font-bold text-[#040E33]">{order.deliveryZone?.name || 'Kampala'}</p>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <h3 className="font-extrabold text-[#040E33]">Items</h3>
              {order.items?.map((item) => (
                <div key={item.productId} className="flex justify-between py-1.5 border-b border-slate-100 last:border-0">
                  <span>{item.name} × {item.qty}</span>
                  <span className="font-bold">{formatUGX(Number(item.priceUgx) * Number(item.qty))}</span>
                </div>
              ))}
              <div className="flex justify-between pt-3 text-base font-extrabold text-[#040E33]">
                <span>Total</span>
                <span className="text-[#0057FF]">{formatUGX(order.totalUgx)}</span>
              </div>
            </div>

            <div className="pt-2">
              <Link to="/shop" className="text-sm font-bold text-[#0057FF] hover:underline">
                ← Continue Shopping
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
