import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Database,
  Flame,
  FolderTree,
  LogOut,
  Package,
  Plus,
  Settings,
  ShoppingBag,
  Trash2,
  Upload,
  Wrench
} from 'lucide-react';
import ImstechLogo from '../components/ImstechLogo.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { formatShortDate, formatUGX, slugify } from '../utils/format.js';

const ORDER_STATUSES = ['Pending', 'Confirmed', 'Processing', 'Out for Delivery', 'Delivered', 'Cancelled'];
const REPAIR_STATUSES = ['New', 'Contacted', 'Diagnosing', 'Quoted', 'Repairing', 'Completed'];

export default function Admin() {
  const { user, logOut } = useAuth();
  const { showToast } = useCart();
  const {
    products,
    categories,
    brands,
    settings,
    orders,
    repairs,
    isFirebaseConfigured,
    uploadImageFile,
    saveProduct,
    deleteProduct,
    saveCategory,
    deleteCategory,
    saveBrand,
    deleteBrand,
    saveSettings,
    refreshOrders,
    updateOrderStatus,
    refreshRepairs,
    updateRepairStatus,
    seedFirestoreNow
  } = useStore();

  const [tab, setTab] = useState('products');
  const [uploading, setUploading] = useState(false);

  // Product editor
  const blankProduct = {
    id: '',
    sku: '',
    name: '',
    shortDesc: '',
    category: categories[0]?.slug || 'smartphones',
    brand: brands[0]?.slug || 'apple',
    priceUgx: '',
    compareAtUgx: '',
    stock: 10,
    badgesText: 'New',
    imageUrl: '',
    isFlashDeal: false,
    isNewArrival: true,
    trending: false
  };
  const [editingProd, setEditingProd] = useState(null);

  // Category & Brand inputs
  const [newCatName, setNewCatName] = useState('');
  const [newBrandName, setNewBrandName] = useState('');

  // Store & promo settings
  const [formSettings, setFormSettings] = useState(settings);

  useEffect(() => {
    setFormSettings(settings);
  }, [settings]);

  useEffect(() => {
    refreshOrders();
    refreshRepairs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleProductImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file || !editingProd) return;
    setUploading(true);
    try {
      const url = await uploadImageFile(file, 'products');
      setEditingProd((prev) => ({ ...prev, imageUrl: url }));
      showToast('Image uploaded!');
    } catch (err) {
      showToast(err.message || 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  }

  async function handleSaveProduct(e) {
    e.preventDefault();
    if (!editingProd) return;
    await saveProduct({
      id: editingProd.id || undefined,
      sku: editingProd.sku || `IMS-${Date.now().toString().slice(-5)}`,
      name: editingProd.name.trim(),
      shortDesc: editingProd.shortDesc.trim(),
      description: editingProd.shortDesc.trim(),
      category: editingProd.category,
      brand: editingProd.brand,
      priceUgx: Number(editingProd.priceUgx || 0),
      compareAtUgx: Number(editingProd.compareAtUgx || 0),
      stock: Number(editingProd.stock ?? 0),
      badges: editingProd.badgesText
        ? editingProd.badgesText.split(',').map((b) => b.trim()).filter(Boolean)
        : [],
      images: editingProd.imageUrl ? [editingProd.imageUrl] : ['https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80'],
      isFlashDeal: Boolean(editingProd.isFlashDeal),
      isNewArrival: Boolean(editingProd.isNewArrival),
      trending: Boolean(editingProd.trending)
    });
    setEditingProd(null);
    showToast('Product saved!');
  }

  async function handleAddCategory(e) {
    e.preventDefault();
    if (!newCatName.trim()) return;
    const slug = slugify(newCatName);
    await saveCategory({ id: slug, name: newCatName.trim(), slug, icon: 'Smartphone', tagline: `${newCatName.trim()} in Uganda.` });
    setNewCatName('');
    showToast('Category added!');
  }

  async function handleAddBrand(e) {
    e.preventDefault();
    if (!newBrandName.trim()) return;
    const slug = slugify(newBrandName);
    await saveBrand({ id: slug, name: newBrandName.trim(), slug, tagline: `Genuine ${newBrandName.trim()} products.`, color: '#040E33' });
    setNewBrandName('');
    showToast('Brand added!');
  }

  async function handleSaveSettings(e) {
    e.preventDefault();
    await saveSettings(formSettings);
    showToast('Store settings saved!');
  }

  const tabs = [
    { id: 'products', label: 'Products', icon: Package, count: products.length },
    { id: 'categories', label: 'Categories & Brands', icon: FolderTree },
    { id: 'promos', label: 'Flash Deals & Bar', icon: Flame },
    { id: 'orders', label: 'Orders', icon: ShoppingBag, count: orders.length },
    { id: 'repairs', label: 'Repairs / Reports', icon: Wrench, count: repairs.length },
    { id: 'settings', label: 'Store Settings', icon: Settings }
  ];

  return (
    <div className="min-h-screen bg-[#F4F7FC] flex flex-col">
      {/* Top Bar */}
      <header className="bg-[#040E33] text-white px-4 py-3.5 shadow-lg">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <ImstechLogo light size="sm" />
            <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-[#040E33] text-[11px] font-extrabold">
              ADMIN
            </span>
            <span className="hidden sm:inline text-xs text-white/60">
              {isFirebaseConfigured ? 'Firestore Live' : 'Local Demo Mode'}
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="text-white/70 hidden md:inline">{user?.email}</span>
            <Link to="/" className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 font-semibold">
              <ArrowLeft className="w-3.5 h-3.5" /> Storefront
            </Link>
            <button
              type="button"
              onClick={logOut}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600/90 hover:bg-rose-600 font-semibold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl w-full mx-auto px-4 py-6 grid lg:grid-cols-12 gap-6 flex-1">
        {/* Sidebar Tabs */}
        <aside className="lg:col-span-3 space-y-2">
          <div className="bg-white rounded-2xl border border-slate-200 p-2 shadow-sm space-y-1">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                  tab === t.id ? 'bg-[#0057FF] text-white' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <t.icon className="w-4 h-4" />
                  {t.label}
                </span>
                {typeof t.count === 'number' && (
                  <span className={`text-[11px] px-2 py-0.5 rounded-full ${tab === t.id ? 'bg-white/20' : 'bg-slate-100 text-slate-600'}`}>
                    {t.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={async () => {
              await seedFirestoreNow();
              showToast('Sample electronics catalog seeded!');
            }}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-[#040E33] cursor-pointer"
          >
            <Database className="w-4 h-4 text-[#0057FF]" />
            Seed Sample Electronics Data
          </button>
        </aside>

        {/* Main Workspace */}
        <main className="lg:col-span-9 space-y-5">
          {/* PRODUCTS TAB */}
          {tab === 'products' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h1 className="text-xl font-extrabold text-[#040E33]">Products ({products.length})</h1>
                <button
                  type="button"
                  onClick={() => setEditingProd(blankProduct)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0057FF] text-white text-sm font-bold cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Product
                </button>
              </div>

              {editingProd && (
                <form onSubmit={handleSaveProduct} className="rounded-2xl border-2 border-[#0057FF]/30 bg-blue-50/40 p-5 space-y-4">
                  <h2 className="font-extrabold text-sm text-[#040E33]">
                    {editingProd.id ? 'Edit Product' : 'New Product'}
                  </h2>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <input
                      required
                      placeholder="Product name"
                      value={editingProd.name}
                      onChange={(e) => setEditingProd({ ...editingProd, name: e.target.value })}
                      className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                    />
                    <input
                      placeholder="SKU (optional)"
                      value={editingProd.sku}
                      onChange={(e) => setEditingProd({ ...editingProd, sku: e.target.value })}
                      className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                    />
                    <input
                      required
                      type="number"
                      placeholder="Price (UGX)"
                      value={editingProd.priceUgx}
                      onChange={(e) => setEditingProd({ ...editingProd, priceUgx: e.target.value })}
                      className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                    />
                    <input
                      type="number"
                      placeholder="Compare-at Price (UGX)"
                      value={editingProd.compareAtUgx}
                      onChange={(e) => setEditingProd({ ...editingProd, compareAtUgx: e.target.value })}
                      className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                    />
                    <select
                      value={editingProd.category}
                      onChange={(e) => setEditingProd({ ...editingProd, category: e.target.value })}
                      className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.slug}>{c.name}</option>
                      ))}
                    </select>
                    <select
                      value={editingProd.brand}
                      onChange={(e) => setEditingProd({ ...editingProd, brand: e.target.value })}
                      className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                    >
                      {brands.map((b) => (
                        <option key={b.id} value={b.slug}>{b.name}</option>
                      ))}
                    </select>
                    <input
                      type="number"
                      placeholder="Stock qty"
                      value={editingProd.stock}
                      onChange={(e) => setEditingProd({ ...editingProd, stock: e.target.value })}
                      className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                    />
                    <input
                      placeholder="Badges (comma separated, e.g. Bestseller, New)"
                      value={editingProd.badgesText}
                      onChange={(e) => setEditingProd({ ...editingProd, badgesText: e.target.value })}
                      className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                    />
                  </div>
                  <input
                    placeholder="Short description"
                    value={editingProd.shortDesc}
                    onChange={(e) => setEditingProd({ ...editingProd, shortDesc: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                  />
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      placeholder="Image URL"
                      value={editingProd.imageUrl}
                      onChange={(e) => setEditingProd({ ...editingProd, imageUrl: e.target.value })}
                      className="flex-1 min-w-[220px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                    />
                    <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#040E33] text-white text-xs font-bold cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      {uploading ? 'Uploading...' : 'Upload Image'}
                      <input type="file" accept="image/*" onChange={handleProductImageUpload} className="hidden" />
                    </label>
                  </div>
                  <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-700">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input type="checkbox" checked={editingProd.trending} onChange={(e) => setEditingProd({ ...editingProd, trending: e.target.checked })} />
                      Trending
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input type="checkbox" checked={editingProd.isFlashDeal} onChange={(e) => setEditingProd({ ...editingProd, isFlashDeal: e.target.checked })} />
                      Flash Deal
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input type="checkbox" checked={editingProd.isNewArrival} onChange={(e) => setEditingProd({ ...editingProd, isNewArrival: e.target.checked })} />
                      New Arrival
                    </label>
                  </div>
                  <div className="flex gap-2">
                    <button type="submit" className="px-5 py-2 rounded-xl bg-[#0057FF] text-white text-sm font-bold cursor-pointer">
                      Save Product
                    </button>
                    <button type="button" onClick={() => setEditingProd(null)} className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-sm font-semibold cursor-pointer">
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs uppercase text-slate-500 border-b border-slate-200">
                      <th className="py-2.5 pr-3">Product</th>
                      <th className="py-2.5 pr-3">Category</th>
                      <th className="py-2.5 pr-3">Price</th>
                      <th className="py-2.5 pr-3">Stock</th>
                      <th className="py-2.5">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {products.map((p) => (
                      <tr key={p.id}>
                        <td className="py-3 pr-3">
                          <div className="flex items-center gap-2.5">
                            <img src={p.images?.[0]} alt="" className="w-10 h-10 rounded-lg object-cover bg-slate-100 shrink-0" />
                            <div className="min-w-0">
                              <p className="font-bold text-[#040E33] line-clamp-1">{p.name}</p>
                              <p className="text-[11px] text-slate-400">{p.sku}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 pr-3 text-slate-600 capitalize">{p.category}</td>
                        <td className="py-3 pr-3 font-bold">{formatUGX(p.priceUgx)}</td>
                        <td className="py-3 pr-3">{p.stock}</td>
                        <td className="py-3">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setEditingProd({
                                  ...p,
                                  badgesText: (p.badges || []).join(', '),
                                  imageUrl: p.images?.[0] || ''
                                })
                              }
                              className="text-xs font-bold text-[#0057FF] hover:underline cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteProduct(p.id)}
                              className="text-rose-500 hover:text-rose-700 cursor-pointer"
                              aria-label="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* CATEGORIES & BRANDS */}
          {tab === 'categories' && (
            <div className="grid md:grid-cols-2 gap-5">
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                <h2 className="font-extrabold text-lg text-[#040E33]">Categories</h2>
                <form onSubmit={handleAddCategory} className="flex gap-2">
                  <input
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="New category name"
                    className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                  <button type="submit" className="px-4 py-2 rounded-xl bg-[#0057FF] text-white text-sm font-bold cursor-pointer">
                    Add
                  </button>
                </form>
                <div className="divide-y divide-slate-100">
                  {categories.map((c) => (
                    <div key={c.id} className="py-2.5 flex items-center justify-between text-sm">
                      <span className="font-semibold">{c.name}</span>
                      <button type="button" onClick={() => deleteCategory(c.id)} className="text-rose-500 cursor-pointer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                <h2 className="font-extrabold text-lg text-[#040E33]">Brands</h2>
                <form onSubmit={handleAddBrand} className="flex gap-2">
                  <input
                    value={newBrandName}
                    onChange={(e) => setNewBrandName(e.target.value)}
                    placeholder="New brand name"
                    className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                  <button type="submit" className="px-4 py-2 rounded-xl bg-[#0057FF] text-white text-sm font-bold cursor-pointer">
                    Add
                  </button>
                </form>
                <div className="divide-y divide-slate-100">
                  {brands.map((b) => (
                    <div key={b.id} className="py-2.5 flex items-center justify-between text-sm">
                      <span className="font-semibold">{b.name}</span>
                      <button type="button" onClick={() => deleteBrand(b.id)} className="text-rose-500 cursor-pointer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* PROMOS & ANNOUNCEMENT BAR */}
          {tab === 'promos' && (
            <form onSubmit={handleSaveSettings} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <h1 className="text-xl font-extrabold text-[#040E33]">Flash Deals &amp; Announcement Bar</h1>
              <label className="flex items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={Boolean(formSettings.announcementEnabled)}
                  onChange={(e) => setFormSettings({ ...formSettings, announcementEnabled: e.target.checked })}
                />
                Show top announcement bar
              </label>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Announcement Bar Text</label>
                <input
                  value={formSettings.announcementBar || ''}
                  onChange={(e) => setFormSettings({ ...formSettings, announcementBar: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Flash Deals Title</label>
                  <input
                    value={formSettings.flashDealTitle || ''}
                    onChange={(e) => setFormSettings({ ...formSettings, flashDealTitle: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Flash Deals End Date/Time</label>
                  <input
                    type="datetime-local"
                    value={formSettings.flashDealEndsAt ? new Date(formSettings.flashDealEndsAt).toISOString().slice(0, 16) : ''}
                    onChange={(e) => setFormSettings({ ...formSettings, flashDealEndsAt: new Date(e.target.value).toISOString() })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Hero Banner Subtitle</label>
                <textarea
                  rows={2}
                  value={formSettings.heroSubtitle || ''}
                  onChange={(e) => setFormSettings({ ...formSettings, heroSubtitle: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <button type="submit" className="px-6 py-2.5 rounded-xl bg-[#0057FF] text-white font-bold text-sm cursor-pointer">
                Save Promo Changes
              </button>
            </form>
          )}

          {/* ORDERS TAB */}
          {tab === 'orders' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h1 className="text-xl font-extrabold text-[#040E33]">Orders ({orders.length})</h1>
                <button type="button" onClick={refreshOrders} className="text-xs font-bold text-[#0057FF] hover:underline cursor-pointer">
                  Refresh
                </button>
              </div>
              {orders.length === 0 ? (
                <p className="text-sm text-slate-500 py-8 text-center">No orders logged yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs uppercase text-slate-500 border-b border-slate-200">
                        <th className="py-2 pr-3">Order ID</th>
                        <th className="py-2 pr-3">Customer</th>
                        <th className="py-2 pr-3">Payment</th>
                        <th className="py-2 pr-3">Total</th>
                        <th className="py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {orders.map((ord) => (
                        <tr key={ord.id}>
                          <td className="py-3 pr-3 font-bold text-[#040E33]">
                            {ord.orderNumber}
                            <div className="text-[11px] font-normal text-slate-400">{formatShortDate(ord.createdAt)}</div>
                          </td>
                          <td className="py-3 pr-3">
                            <p className="font-semibold">{ord.customer?.name}</p>
                            <p className="text-xs text-slate-500">{ord.customer?.phone}</p>
                          </td>
                          <td className="py-3 pr-3 text-xs">{ord.paymentMethod}</td>
                          <td className="py-3 pr-3 font-bold">{formatUGX(ord.totalUgx)}</td>
                          <td className="py-3">
                            <select
                              value={ord.status || 'Pending'}
                              onChange={(e) => {
                                updateOrderStatus(ord.id, e.target.value);
                                showToast(`Order updated to ${e.target.value}`);
                              }}
                              className="px-2.5 py-1 rounded-lg border border-slate-300 text-xs font-semibold"
                            >
                              {ORDER_STATUSES.map((s) => (
                                <option key={s} value={s}>{s}</option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* REPAIRS TAB */}
          {tab === 'repairs' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h1 className="text-xl font-extrabold text-[#040E33]">Repair / Report Submissions ({repairs.length})</h1>
                <button type="button" onClick={refreshRepairs} className="text-xs font-bold text-[#0057FF] hover:underline cursor-pointer">
                  Refresh
                </button>
              </div>
              {repairs.length === 0 ? (
                <p className="text-sm text-slate-500 py-8 text-center">No repair reports logged yet.</p>
              ) : (
                <div className="space-y-3">
                  {repairs.map((rep) => (
                    <div key={rep.id} className="border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-blue-50 text-[#0057FF] text-xs font-extrabold">{rep.ticketId}</span>
                          <span className="font-bold text-sm text-[#040E33]">{rep.deviceModel}</span>
                        </div>
                        <p className="text-xs text-slate-600">{rep.issueDescription}</p>
                        <p className="text-[11px] text-slate-400">
                          {rep.deliveryNote} · {rep.customerName || 'Guest'} {rep.customerPhone ? `(${rep.customerPhone})` : ''} · {formatShortDate(rep.createdAt)}
                        </p>
                      </div>
                      <select
                        value={rep.status || 'New'}
                        onChange={(e) => {
                          updateRepairStatus(rep.id, e.target.value);
                          showToast(`Ticket updated to ${e.target.value}`);
                        }}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold shrink-0"
                      >
                        {REPAIR_STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* STORE SETTINGS */}
          {tab === 'settings' && (
            <form onSubmit={handleSaveSettings} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <h1 className="text-xl font-extrabold text-[#040E33]">Store Settings</h1>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Business Email</label>
                  <input
                    value={formSettings.email || ''}
                    onChange={(e) => setFormSettings({ ...formSettings, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Display Phone</label>
                  <input
                    value={formSettings.phone || ''}
                    onChange={(e) => setFormSettings({ ...formSettings, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">WhatsApp Digits (wa.me)</label>
                  <input
                    value={formSettings.whatsappDigits || ''}
                    onChange={(e) => setFormSettings({ ...formSettings, whatsappDigits: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Location</label>
                  <input
                    value={formSettings.location || ''}
                    onChange={(e) => setFormSettings({ ...formSettings, location: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Delivery Note</label>
                <textarea
                  rows={2}
                  value={formSettings.deliveryNote || ''}
                  onChange={(e) => setFormSettings({ ...formSettings, deliveryNote: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <button type="submit" className="px-6 py-2.5 rounded-xl bg-[#0057FF] text-white font-bold text-sm cursor-pointer">
                Save Store Settings
              </button>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}
