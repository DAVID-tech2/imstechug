import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Copy,
  CreditCard,
  MapPin,
  MessageCircle,
  Printer,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Truck,
  User
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { buildWhatsAppLink, formatUGX, generateOrderNumber } from '../utils/format.js';

export default function Checkout() {
  const { user, profile } = useAuth();
  const { items, subtotalUgx, clearCart, showToast } = useCart();
  const { settings, createOrder } = useStore();

  const zones = settings.deliveryZones || [];
  const defaultZone = zones.find((z) => z.isDefault) || zones[0];
  const payments = settings.payments || {};

  const [name, setName] = useState(profile?.name || user?.displayName || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [email, setEmail] = useState(profile?.email || user?.email || '');
  const [address, setAddress] = useState('');
  const [zoneId, setZoneId] = useState(defaultZone?.id || 'pickup');
  const [paymentMethod, setPaymentMethod] = useState('MTN MoMo');
  const [paymentReference, setPaymentReference] = useState('');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState(null);

  const selectedZone = zones.find((z) => z.id === zoneId) || {
    id: 'seeta-pickup',
    name: 'Seeta University / Store Pickup',
    feeUgx: 0,
    eta: 'Coordinate on WhatsApp'
  };
  const discountUgx = appliedPromo
    ? Math.round((subtotalUgx * Number(appliedPromo.discountPercent || 0)) / 100)
    : 0;
  const deliveryFeeUgx = 0;
  const totalUgx = Math.max(0, subtotalUgx - discountUgx);

  function applyPromoCode() {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    const match = (settings.promoCodes || []).find(
      (p) => p.active !== false && String(p.code || '').toUpperCase() === code
    );
    if (!match) {
      showToast('Invalid or expired promo code.', 'error');
      return;
    }
    if (subtotalUgx < Number(match.minOrderUgx || 0)) {
      showToast(`Minimum order for ${match.code} is ${formatUGX(match.minOrderUgx)}.`, 'error');
      return;
    }
    setAppliedPromo(match);
    showToast(`Promo ${match.code} applied (${match.discountPercent}% off)!`);
  }

  function copyCode(text, label) {
    navigator.clipboard?.writeText(String(text || '')).catch(() => {});
    showToast(`Copied ${label}`);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (items.length === 0) return;

    if (paymentMethod !== 'Card on Pickup' && !paymentReference.trim()) {
      showToast('Please enter your Mobile Money Transaction ID / Reference.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const orderNumber = generateOrderNumber();
      const paymentStatus =
        paymentMethod === 'Card on Pickup' ? 'Awaiting Payment' : 'Pending Verification';

      const created = await createOrder({
        orderNumber,
        userId: user?.uid || null,
        customer: {
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          address: address.trim() || selectedZone?.name || settings.location || 'Kampala, Uganda'
        },
        items: items.map((i) => ({
          productId: i.productId,
          sku: i.sku || '',
          name: i.name,
          variant: i.variant || '',
          priceUgx: Number(i.priceUgx),
          qty: Number(i.qty),
          image: i.image || ''
        })),
        deliveryZone: selectedZone,
        paymentMethod,
        paymentReference: paymentReference.trim(),
        paymentStatus,
        promoCode: appliedPromo?.code || '',
        subtotalUgx,
        discountUgx,
        deliveryFeeUgx,
        totalUgx
      });

      setReceipt(created);
      clearCart();
      showToast(`Order ${orderNumber} placed!`);
    } catch (err) {
      showToast(err.message || 'Could not place order. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  if (receipt) {
    const waText = `Hello ${settings.brandName || 'IMSTECH'}! I just placed order *${receipt.orderNumber}* for *${formatUGX(receipt.totalUgx)}* via *${receipt.paymentMethod}*${receipt.paymentReference ? ` (Tx Ref: ${receipt.paymentReference})` : ''}. Please confirm.`;
    const waUrl = buildWhatsAppLink(waText, settings.whatsappDigits);

    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-6 sm:p-8 print-only-full space-y-6">
          <div className="text-center pb-5 border-b border-slate-200">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-3 no-print">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#0057FF]">
              {settings.brandName || 'IMSTECH'} Order Receipt
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#040E33] mt-1 font-mono">
              {receipt.orderNumber}
            </h1>
            <p className="text-xs font-bold text-slate-500 mt-1.5">
              <span className="text-amber-600">{receipt.paymentStatus}</span> · <span>{receipt.status || 'Pending'}</span>
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-3 text-sm bg-slate-50 rounded-2xl p-4 border border-slate-200">
            <div>
              <p className="text-[11px] font-bold uppercase text-slate-400">Customer</p>
              <p className="font-bold text-[#040E33]">{receipt.customer?.name}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-slate-400">Phone</p>
              <p className="font-bold text-[#040E33]">{receipt.customer?.phone}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-slate-400">Delivery Zone</p>
              <p className="font-semibold text-[#040E33]">{receipt.deliveryZone?.name}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-slate-400">Payment Method</p>
              <p className="font-semibold text-[#040E33]">{receipt.paymentMethod}</p>
            </div>
            {receipt.paymentReference && (
              <div className="sm:col-span-2 pt-2 border-t border-slate-200">
                <p className="text-[11px] font-bold uppercase text-slate-400">Tx Ref / Transaction ID</p>
                <p className="font-mono font-extrabold text-[#040E33] text-base">{receipt.paymentReference}</p>
              </div>
            )}
          </div>

          <div className="space-y-2.5 text-sm">
            {receipt.items?.map((item) => (
              <div key={item.productId} className="flex justify-between gap-3 py-1 border-b border-slate-100 last:border-0">
                <span className="text-slate-700">
                  {item.name} {item.variant ? `(${item.variant})` : ''} <span className="text-slate-400">× {item.qty}</span>
                </span>
                <span className="font-bold text-[#040E33] shrink-0">
                  {formatUGX(Number(item.priceUgx) * Number(item.qty))}
                </span>
              </div>
            ))}
          </div>

          <div className="bg-slate-50 rounded-2xl p-4 space-y-1.5 text-sm border border-slate-200">
            <div className="flex justify-between">
              <span className="text-slate-600">Subtotal</span>
              <span className="font-bold">{formatUGX(receipt.subtotalUgx)}</span>
            </div>
            {Number(receipt.discountUgx || 0) > 0 && (
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>Discount {receipt.promoCode ? `(${receipt.promoCode})` : ''}</span>
                <span>−{formatUGX(receipt.discountUgx)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-slate-600">Transport / Delivery</span>
              <span className="font-bold text-amber-700">
                {receipt.deliveryZone?.id === 'seeta-pickup' ? 'FREE (Pickup)' : 'Negotiated after order'}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-slate-200 text-lg">
              <span className="font-extrabold text-[#040E33]">Total</span>
              <span className="font-extrabold text-[#0057FF]">{formatUGX(receipt.totalUgx)}</span>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-2.5 no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center justify-center gap-2 py-3 rounded-xl border border-slate-300 hover:bg-slate-50 text-[#040E33] font-bold text-xs sm:text-sm cursor-pointer"
            >
              <Printer className="w-4 h-4" /> Print Receipt
            </button>
            <Link
              to={`/track?order=${encodeURIComponent(receipt.orderNumber)}`}
              className="inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#0057FF] hover:bg-[#0044CC] text-white font-bold text-xs sm:text-sm"
            >
              <Truck className="w-4 h-4" /> Track Order
            </Link>
            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs sm:text-sm"
            >
              <MessageCircle className="w-4 h-4" /> WhatsApp
            </a>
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

  const mtnCode = payments.mtnCode || '123456';
  const mtnName = payments.mtnName || 'ISAIAH IMSTECH';
  const airtelCode = payments.airtelCode || '7353152';
  const airtelName = payments.airtelName || 'ISAIAH IMSTECH';

  return (
    <div>
      <section className="hero-mesh text-white py-10 px-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-extrabold">Checkout</h1>
          <p className="text-sm text-white/80 mt-1">
            Guest &amp; account checkout · Manual Mobile Money verification · Instant printable receipt
          </p>
        </div>
      </section>

      <form onSubmit={handleSubmit} className="max-w-7xl mx-auto px-4 py-8 grid lg:grid-cols-12 gap-6">
        {/* Left 3-Step Form */}
        <div className="lg:col-span-7 space-y-6">
          {/* Step 1: Contact Info */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-[#0057FF] text-white text-xs font-extrabold flex items-center justify-center">1</span>
              <h2 className="font-extrabold text-lg text-[#040E33] flex items-center gap-2">
                <User className="w-4 h-4 text-[#0057FF]" /> Contact Information
              </h2>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Full Name *</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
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
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Email (optional)</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0057FF]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Delivery Address / Notes</label>
                <input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Optional for pickup, landmark for delivery"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0057FF]"
                />
              </div>
            </div>
          </div>

          {/* Step 2: Pickup or Delivery */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-[#0057FF] text-white text-xs font-extrabold flex items-center justify-center">2</span>
              <h2 className="font-extrabold text-lg text-[#040E33] flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#0057FF]" /> Pickup or Delivery (Seeta University)
              </h2>
            </div>

            <div className="space-y-2.5">
              {[
                {
                  id: 'seeta-pickup',
                  name: 'Seeta University / Store Pickup',
                  eta: 'Main hub at Seeta University, Mukono · FREE',
                  badge: 'FREE'
                },
                {
                  id: 'negotiated-delivery',
                  name: 'Delivery (Seeta, Mukono, Kampala & Nationwide)',
                  eta: 'Transport fee is negotiated directly after you place your order',
                  badge: 'Negotiated'
                }
              ].map((opt) => {
                const active = zoneId === opt.id;
                return (
                  <label
                    key={opt.id}
                    className={`flex items-center justify-between gap-3 p-3.5 rounded-2xl border-2 cursor-pointer transition ${
                      active ? 'border-[#0057FF] bg-blue-50/70' : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="deliveryZone"
                        checked={active}
                        onChange={() => setZoneId(opt.id)}
                        className="accent-[#0057FF]"
                      />
                      <div>
                        <p className="font-bold text-sm text-[#040E33]">{opt.name}</p>
                        <p className="text-xs text-slate-500">{opt.eta}</p>
                      </div>
                    </div>
                    <span className={`text-xs font-extrabold px-2.5 py-1 rounded-full shrink-0 ${
                      opt.badge === 'FREE' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {opt.badge}
                    </span>
                  </label>
                );
              })}
            </div>
            <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3">
              <strong>Note:</strong> Operating primarily around <strong>Seeta University, Mukono</strong>. For deliveries, our team contacts you right after your order to agree on the exact transport fee.
            </p>
          </div>

          {/* Step 3: Payment Method (Manual Admin Verification) */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-[#0057FF] text-white text-xs font-extrabold flex items-center justify-center">3</span>
              <h2 className="font-extrabold text-lg text-[#040E33] flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-[#0057FF]" /> Payment Method
              </h2>
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              {[
                { id: 'MTN MoMo', label: 'MTN MoMo', badge: 'MTN', cls: 'bg-[#FFCB05] text-[#040E33]' },
                { id: 'Airtel Money', label: 'Airtel Money', badge: 'Airtel', cls: 'bg-[#E60000] text-white' },
                { id: 'Card on Pickup', label: 'Card on Pickup', badge: 'Card', cls: 'bg-[#1434CB] text-white' }
              ].map((pm) => (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() => setPaymentMethod(pm.id)}
                  className={`p-3.5 rounded-2xl border-2 text-left transition cursor-pointer ${
                    paymentMethod === pm.id
                      ? 'border-[#0057FF] bg-blue-50/70'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-extrabold mb-1.5 ${pm.cls}`}>
                    {pm.badge}
                  </span>
                  <p className="font-bold text-sm text-[#040E33]">{pm.label}</p>
                </button>
              ))}
            </div>

            {paymentMethod === 'MTN MoMo' && (
              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-2 text-xs text-amber-950">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-sm">MTN MoMo Merchant Code</p>
                    <p className="font-mono font-extrabold text-base text-[#040E33] mt-0.5">{mtnCode}</p>
                    <p className="text-amber-800">{mtnName}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyCode(mtnCode, 'MTN MoMo code')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copy Code
                  </button>
                </div>
                <p className="text-amber-900">
                  Dial <strong>*165*3#</strong> → Enter Merchant Code → Amount <strong>{formatUGX(totalUgx)}</strong> → Enter PIN. Then paste your Transaction ID below.
                </p>
              </div>
            )}

            {paymentMethod === 'Airtel Money' && (
              <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 space-y-2 text-xs text-rose-950">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-sm">Airtel Money Merchant Code</p>
                    <p className="font-mono font-extrabold text-base text-[#040E33] mt-0.5">{airtelCode}</p>
                    <p className="text-rose-800">{airtelName}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyCode(airtelCode, 'Airtel Money code')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copy Code
                  </button>
                </div>
                <p className="text-rose-900">
                  Dial <strong>*185*9#</strong> → Enter Merchant Code → Amount <strong>{formatUGX(totalUgx)}</strong> → Enter PIN. Then paste your Transaction ID below.
                </p>
              </div>
            )}

            {paymentMethod === 'Card on Pickup' && (
              <div className="rounded-2xl bg-blue-50 border border-blue-200 p-4 text-xs text-blue-950">
                {payments.cardNote || 'Pay by Visa / Mastercard or Cash when picking up at our Kampala store.'}
              </div>
            )}

            {paymentMethod !== 'Card on Pickup' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Transaction ID / Reference *
                </label>
                <input
                  required
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                  placeholder="Paste your Mobile Money Tx ID / Reference"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-mono text-sm focus:outline-none focus:border-[#0057FF]"
                />
              </div>
            )}
          </div>
        </div>

        {/* Sticky Order Summary */}
        <aside className="lg:col-span-5">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm sticky top-28 space-y-4">
            <h2 className="font-extrabold text-lg text-[#040E33]">Order Summary</h2>
            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.productId} className="flex items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-14 h-14 rounded-xl object-cover bg-slate-50 border border-slate-200 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-[#040E33] line-clamp-1">{item.name}</p>
                    <p className="text-xs text-slate-500">
                      {item.variant ? `${item.variant} · ` : ''}Qty: {item.qty}
                    </p>
                  </div>
                  <p className="text-sm font-bold text-[#040E33] shrink-0">
                    {formatUGX(Number(item.priceUgx) * Number(item.qty))}
                  </p>
                </div>
              ))}
            </div>

            {/* Promo Code */}
            <div className="pt-3 border-t border-slate-200">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                  <input
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code (e.g. SAVE10)"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs uppercase font-bold focus:outline-none focus:border-[#0057FF]"
                  />
                </div>
                <button
                  type="button"
                  onClick={applyPromoCode}
                  className="px-4 py-2 rounded-xl bg-[#040E33] hover:bg-[#0057FF] text-white text-xs font-bold cursor-pointer transition"
                >
                  Apply
                </button>
              </div>
              {appliedPromo && (
                <p className="text-xs text-emerald-700 font-semibold mt-1.5">
                  Applied {appliedPromo.code} ({appliedPromo.discountPercent}% off)
                </p>
              )}
            </div>

            <div className="pt-3 border-t border-slate-200 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Subtotal</span>
                <span className="font-bold">{formatUGX(subtotalUgx)}</span>
              </div>
              {discountUgx > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Discount</span>
                  <span>−{formatUGX(discountUgx)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-600">Transport</span>
                <span className={`font-bold text-xs ${zoneId === 'seeta-pickup' ? 'text-emerald-600' : 'text-amber-700'}`}>
                  {zoneId === 'seeta-pickup' ? 'FREE (Pickup)' : 'Negotiated after order'}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200 text-lg">
                <span className="font-extrabold text-[#040E33]">Total</span>
                <span className="font-extrabold text-[#0057FF]">{formatUGX(totalUgx)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-[#0057FF] hover:bg-[#0044CC] disabled:bg-slate-300 text-white font-bold text-sm shadow-lg shadow-[#0057FF]/25 transition cursor-pointer"
            >
              {submitting ? 'Placing Order...' : `Place Order · ${formatUGX(totalUgx)}`}
            </button>

            <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#0057FF]" />
              Manual Mobile Money verification by IMSTECH team
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
