import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  CreditCard,
  MapPin,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Smartphone
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { buildWhatsAppLink, formatUGX, generateOrderNumber } from '../utils/format.js';

const PAYMENT_METHODS = [
  { id: 'MTN Mobile Money', desc: 'Pay via MTN MoMo & share reference on WhatsApp', badge: 'MTN' },
  { id: 'Airtel Money', desc: 'Pay via Airtel Money & share reference on WhatsApp', badge: 'Airtel' },
  { id: 'Card Payment', desc: 'Visa / Mastercard payment link confirmed on WhatsApp', badge: 'Card' },
  { id: 'WhatsApp Order Confirmation', desc: 'Place order now & confirm payment on WhatsApp', badge: 'WA' }
];

export default function Checkout() {
  const { user, profile } = useAuth();
  const { items, subtotalUgx, clearCart, showToast } = useCart();
  const { settings, createOrder } = useStore();

  const zones = settings.deliveryZones || [];
  const defaultZone = zones.find((z) => z.isDefault) || zones[0];

  const [name, setName] = useState(profile?.name || user?.displayName || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [email, setEmail] = useState(profile?.email || user?.email || '');
  const [zoneId, setZoneId] = useState(defaultZone?.id || 'kampala-central');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('MTN Mobile Money');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState(null);

  const selectedZone = zones.find((z) => z.id === zoneId) || defaultZone;
  const deliveryFeeUgx = Number(selectedZone?.feeUgx || 0);
  const totalUgx = subtotalUgx + deliveryFeeUgx;

  function buildOrderWhatsAppMessage(order) {
    const lines = [
      `Hello *IMSTECH*! I would like to confirm my order:`,
      ``,
      `*Order ID:* ${order.orderNumber}`,
      `*Customer:* ${order.customer.name}`,
      `*Phone:* ${order.customer.phone}`,
      `*Delivery Area:* ${order.deliveryZone?.name || 'Kampala'}`,
      `*Address/Note:* ${order.customer.address}`,
      `*Payment Method:* ${order.paymentMethod}`,
      ``,
      `*Items:*`,
      ...order.items.map(
        (item) => `• ${item.name} × ${item.qty} — ${formatUGX(item.priceUgx * item.qty)}`
      ),
      ``,
      `*Subtotal:* ${formatUGX(order.subtotalUgx)}`,
      `*Delivery:* ${formatUGX(order.deliveryFeeUgx)}`,
      `*Total:* ${formatUGX(order.totalUgx)}`
    ];
    if (order.notes) {
      lines.push(``, `*Notes:* ${order.notes}`);
    }
    return lines.join('\n');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (items.length === 0) return;

    setSubmitting(true);
    try {
      const orderNumber = generateOrderNumber();
      const orderPayload = {
        orderNumber,
        userId: user?.uid || null,
        customer: {
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          address: address.trim() || selectedZone?.name || 'Kampala, Uganda'
        },
        items: items.map((i) => ({
          productId: i.productId,
          sku: i.sku || '',
          name: i.name,
          priceUgx: Number(i.priceUgx),
          qty: Number(i.qty),
          image: i.image || ''
        })),
        deliveryZone: selectedZone,
        paymentMethod,
        notes: notes.trim(),
        subtotalUgx,
        deliveryFeeUgx,
        totalUgx
      };

      const created = await createOrder(orderPayload);
      const waUrl = buildWhatsAppLink(buildOrderWhatsAppMessage(created), settings.whatsappDigits);
      setReceipt({ ...created, waUrl });
      clearCart();
      showToast(`Order ${orderNumber} created!`);
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      showToast(err.message || 'Could not place order. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  if (receipt) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-6 sm:p-8 space-y-6">
          <div className="text-center pb-5 border-b border-slate-200">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#0057FF]">IMSTECH Order Confirmed</p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#040E33] mt-1">{receipt.orderNumber}</h1>
            <p className="text-sm text-slate-600 mt-1">
              Your order has been saved. Complete confirmation with our team on WhatsApp.
            </p>
          </div>

          <div className="space-y-2 text-sm">
            {receipt.items.map((item) => (
              <div key={item.productId} className="flex justify-between gap-3">
                <span className="text-slate-700">
                  {item.name} <span className="text-slate-400">× {item.qty}</span>
                </span>
                <span className="font-bold text-[#040E33] shrink-0">
                  {formatUGX(item.priceUgx * item.qty)}
                </span>
              </div>
            ))}
          </div>

          <div className="bg-slate-50 rounded-2xl p-4 space-y-1.5 text-sm border border-slate-200">
            <div className="flex justify-between">
              <span className="text-slate-600">Delivery Area</span>
              <span className="font-semibold text-[#040E33]">{receipt.deliveryZone?.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Payment Method</span>
              <span className="font-semibold text-[#040E33]">{receipt.paymentMethod}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-slate-200 text-base">
              <span className="font-bold text-[#040E33]">Total</span>
              <span className="font-extrabold text-[#0057FF]">{formatUGX(receipt.totalUgx)}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <a
              href={receipt.waUrl}
              target="_blank"
              rel="noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm transition"
            >
              <MessageCircle className="w-5 h-5" />
              Open WhatsApp Order Handoff
            </a>
            <Link
              to="/shop"
              className="px-6 py-3.5 rounded-xl border border-slate-200 text-[#040E33] font-bold text-sm text-center hover:bg-slate-50"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <ShoppingBag className="w-14 h-14 text-slate-300 mx-auto mb-3" />
        <h1 className="text-2xl font-extrabold text-[#040E33]">Your cart is empty</h1>
        <p className="text-sm text-slate-600 mt-2">Add smartphones, laptops, or accessories before checking out.</p>
        <Link
          to="/shop"
          className="inline-block mt-6 px-6 py-3 rounded-xl bg-[#0057FF] text-white font-bold text-sm hover:bg-[#0044CC]"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div>
      <section className="hero-mesh text-white py-10 px-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-extrabold">Checkout</h1>
          <p className="text-sm text-white/80 mt-1">
            Fast nationwide Uganda delivery · Confirm securely via WhatsApp ({settings.phone})
          </p>
        </div>
      </section>

      <form onSubmit={handleSubmit} className="max-w-7xl mx-auto px-4 py-8 grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          {/* Customer Details */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h2 className="font-extrabold text-lg text-[#040E33] flex items-center gap-2">
              <Smartphone className="w-5 h-5 text-[#0057FF]" /> Customer Details
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Full Name *</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. David Mukasa"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0057FF]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Phone / WhatsApp *</label>
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+256 7XX XXX XXX"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0057FF]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Email (optional)</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0057FF]"
              />
            </div>
          </div>

          {/* Delivery Region */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h2 className="font-extrabold text-lg text-[#040E33] flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#0057FF]" /> Delivery Area (Nationwide Uganda)
            </h2>
            <select
              value={zoneId}
              onChange={(e) => setZoneId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium focus:outline-none focus:border-[#0057FF]"
            >
              {zones.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.name} — {formatUGX(z.feeUgx)} ({z.eta})
                </option>
              ))}
            </select>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Exact Address / Landmark *</label>
              <input
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Ntinda Complex, Stage B / Mbarara High Street"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0057FF]"
              />
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h2 className="font-extrabold text-lg text-[#040E33] flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-[#0057FF]" /> Payment Method
            </h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {PAYMENT_METHODS.map((pm) => (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() => setPaymentMethod(pm.id)}
                  className={`text-left p-3.5 rounded-2xl border-2 transition cursor-pointer ${
                    paymentMethod === pm.id
                      ? 'border-[#0057FF] bg-blue-50/70'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-[#040E33]">{pm.id}</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                        pm.badge === 'MTN'
                          ? 'bg-[#FFCB05] text-[#040E33]'
                          : pm.badge === 'Airtel'
                            ? 'bg-[#E60000] text-white'
                            : pm.badge === 'Card'
                              ? 'bg-[#1434CB] text-white'
                              : 'bg-emerald-500 text-white'
                      }`}
                    >
                      {pm.badge}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{pm.desc}</p>
                </button>
              ))}
            </div>

            {paymentMethod === 'MTN Mobile Money' && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
                <strong>MTN MoMo:</strong> {settings.mtnMomoNumber} — We will share the exact payment prompt/confirmation on WhatsApp.
              </div>
            )}
            {paymentMethod === 'Airtel Money' && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-900">
                <strong>Airtel Money:</strong> {settings.airtelMoneyNumber} — We will share the exact payment prompt/confirmation on WhatsApp.
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Order Notes (optional)</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Preferred color, delivery time, or extra instructions..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0057FF]"
              />
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <aside className="lg:col-span-5">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm sticky top-28 space-y-4">
            <h2 className="font-extrabold text-lg text-[#040E33]">Order Summary</h2>
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.productId} className="flex items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-14 h-14 rounded-xl object-cover bg-slate-50 border border-slate-200 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-[#040E33] line-clamp-1">{item.name}</p>
                    <p className="text-xs text-slate-500">Qty: {item.qty}</p>
                  </div>
                  <p className="text-sm font-bold text-[#040E33] shrink-0">
                    {formatUGX(item.priceUgx * item.qty)}
                  </p>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Subtotal</span>
                <span className="font-bold">{formatUGX(subtotalUgx)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Delivery ({selectedZone?.eta})</span>
                <span className="font-bold">{formatUGX(deliveryFeeUgx)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200 text-lg">
                <span className="font-extrabold text-[#040E33]">Total</span>
                <span className="font-extrabold text-[#0057FF]">{formatUGX(totalUgx)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-300 text-white font-bold text-sm shadow-lg shadow-emerald-900/20 transition cursor-pointer"
            >
              <MessageCircle className="w-5 h-5" />
              {submitting ? 'Saving Order...' : 'Place Order & Confirm on WhatsApp'}
            </button>

            <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#0057FF]" />
              Order logged to IMSTECH &amp; handed off to +256 755 517 915
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
