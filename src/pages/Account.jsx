import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Heart,
  LayoutDashboard,
  LogOut,
  MapPin,
  Package,
  Settings,
  ShoppingCart,
  Trash2,
  User
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { formatShortDate, formatUGX } from '../utils/format.js';

export default function Account() {
  const { user, profile, isAdmin, updateUserProfile, logOut } = useAuth();
  const { wishlist, toggleWishlist, addToCart, showToast } = useCart();
  const { products, orders, refreshOrders } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const tab = searchParams.get('tab') || 'dashboard';
  const setTab = (t) => setSearchParams({ tab: t });

  const [editName, setEditName] = useState(profile?.name || user?.displayName || '');
  const [editPhone, setEditPhone] = useState(profile?.phone || '');
  const [newAddress, setNewAddress] = useState('');

  useEffect(() => {
    refreshOrders(isAdmin ? null : user?.uid || null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid, isAdmin]);

  const myOrders = orders.filter(
    (o) => o.userId === user?.uid || (o.customer?.email && o.customer.email === (profile?.email || user?.email))
  );
  const wishlistProducts = products.filter((p) => wishlist.includes(p.id));
  const savedAddresses = profile?.addresses || [];
  const totalSpent = myOrders.reduce((s, o) => s + Number(o.totalUgx || 0), 0);

  async function saveProfile(e) {
    e.preventDefault();
    await updateUserProfile({ name: editName.trim(), phone: editPhone.trim() });
    showToast('Profile updated!');
  }

  async function addAddress(e) {
    e.preventDefault();
    if (!newAddress.trim()) return;
    await updateUserProfile({ addresses: [...savedAddresses, newAddress.trim()] });
    setNewAddress('');
    showToast('Address saved!');
  }

  async function removeAddress(idx) {
    await updateUserProfile({ addresses: savedAddresses.filter((_, i) => i !== idx) });
    showToast('Address removed');
  }

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'orders', label: 'My Orders', icon: Package },
    { id: 'wishlist', label: 'My Wishlist', icon: Heart },
    { id: 'addresses', label: 'My Addresses', icon: MapPin },
    { id: 'settings', label: 'Account Settings', icon: Settings }
  ];

  return (
    <div>
      <section className="hero-mesh text-white py-10 px-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-extrabold">My Account</h1>
          <p className="text-sm text-white/80 mt-1">Manage your orders, wishlist, addresses, and profile.</p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-8 grid lg:grid-cols-12 gap-6">
        {/* Sidebar */}
        <aside className="lg:col-span-3 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 text-center shadow-sm">
            <div className="w-16 h-16 rounded-full bg-blue-100 text-[#0057FF] flex items-center justify-center mx-auto mb-3">
              <User className="w-8 h-8" />
            </div>
            <p className="font-extrabold text-[#040E33]">{profile?.name || user?.displayName || 'Customer'}</p>
            <p className="text-xs text-slate-500 truncate">{profile?.email || user?.email}</p>
            <span className="inline-flex items-center gap-1 mt-2 px-2.5 py-0.5 rounded-full bg-blue-50 text-[#0057FF] text-[11px] font-bold">
              <CheckCircle2 className="w-3 h-3" /> Verified Account
            </span>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-2 shadow-sm space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                  tab === item.id ? 'bg-blue-50 text-[#0057FF]' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={logOut}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
            >
              <LogOut className="w-4 h-4" /> Log Out
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9 space-y-6">
          {(tab === 'dashboard' || tab === 'orders') && (
            <>
              {tab === 'dashboard' && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
                  {[
                    { label: 'Total Orders', val: myOrders.length },
                    { label: 'Wishlist Items', val: wishlistProducts.length },
                    { label: 'Saved Addresses', val: savedAddresses.length },
                    { label: 'Total Spent', val: formatUGX(totalSpent) }
                  ].map((s) => (
                    <div key={s.label} className="bg-white rounded-2xl border border-slate-200 p-4 text-center shadow-sm">
                      <p className="text-xl sm:text-2xl font-extrabold text-[#040E33]">{s.val}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                <h2 className="font-extrabold text-lg text-[#040E33] mb-4">Recent Orders</h2>
                {myOrders.length === 0 ? (
                  <div className="text-center py-8 text-sm text-slate-500">
                    No orders yet.{' '}
                    <Link to="/shop" className="text-[#0057FF] font-bold hover:underline">
                      Start shopping
                    </Link>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-left text-xs uppercase text-slate-500 border-b border-slate-200">
                          <th className="py-2.5 pr-4">Order #</th>
                          <th className="py-2.5 pr-4">Date</th>
                          <th className="py-2.5 pr-4">Items</th>
                          <th className="py-2.5 pr-4">Total</th>
                          <th className="py-2.5">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {myOrders.map((ord) => (
                          <tr key={ord.id}>
                            <td className="py-3 pr-4 font-bold text-[#040E33]">{ord.orderNumber}</td>
                            <td className="py-3 pr-4 text-slate-500">{formatShortDate(ord.createdAt)}</td>
                            <td className="py-3 pr-4 text-slate-600">{ord.items?.length || 0} item(s)</td>
                            <td className="py-3 pr-4 font-bold">{formatUGX(ord.totalUgx)}</td>
                            <td className="py-3">
                              <span className="px-2.5 py-1 rounded-full bg-blue-50 text-[#0057FF] text-xs font-bold">
                                {ord.status || 'Pending'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}

          {(tab === 'dashboard' || tab === 'wishlist') && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <h2 className="font-extrabold text-lg text-[#040E33] mb-4">My Wishlist ({wishlistProducts.length})</h2>
              {wishlistProducts.length === 0 ? (
                <p className="text-sm text-slate-500 py-6 text-center">No saved items yet.</p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {wishlistProducts.map((p) => (
                    <div key={p.id} className="border border-slate-200 rounded-xl p-2.5 flex flex-col gap-2">
                      <img src={p.images?.[0]} alt={p.name} className="aspect-square rounded-lg object-cover bg-slate-50" />
                      <Link to={`/product/${p.id}`} className="text-xs font-bold text-[#040E33] line-clamp-2">
                        {p.name}
                      </Link>
                      <p className="text-xs font-extrabold text-[#0057FF]">{formatUGX(p.priceUgx)}</p>
                      <div className="flex gap-1 mt-auto">
                        <button
                          type="button"
                          onClick={() => addToCart(p)}
                          className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-[#0057FF] text-white text-[11px] font-bold cursor-pointer"
                        >
                          <ShoppingCart className="w-3 h-3" /> Add
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(p.id)}
                          className="p-1.5 rounded-lg border border-slate-200 text-rose-500 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'addresses' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <h2 className="font-extrabold text-lg text-[#040E33]">Saved Addresses</h2>
              <form onSubmit={addAddress} className="flex gap-2">
                <input
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
                  placeholder="Add delivery address (e.g. Kira Road, Kampala)"
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0057FF]"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#0057FF] text-white text-sm font-bold cursor-pointer"
                >
                  Save
                </button>
              </form>
              <div className="space-y-2">
                {savedAddresses.map((addr, i) => (
                  <div key={addr + i} className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50 text-sm">
                    <span>{addr}</span>
                    <button
                      type="button"
                      onClick={() => removeAddress(i)}
                      className="text-rose-500 hover:text-rose-700 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'settings' && (
            <form onSubmit={saveProfile} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4 max-w-xl">
              <h2 className="font-extrabold text-lg text-[#040E33]">Profile Settings</h2>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Full Name</label>
                <input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0057FF]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Phone Number</label>
                <input
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  placeholder="+256 7XX XXX XXX"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0057FF]"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-[#0057FF] hover:bg-[#0044CC] text-white font-bold text-sm cursor-pointer"
              >
                Save Changes
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
