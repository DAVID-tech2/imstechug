import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Check,
  Database,
  Download,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  Package,
  Plus,
  Printer,
  Settings,
  ShoppingBag,
  Trash2,
  Upload,
  Users,
  X
} from 'lucide-react';
import ImstechLogo from '../components/ImstechLogo.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { buildWhatsAppLink, downloadCsv, formatShortDate, formatUGX, slugify } from '../utils/format.js';

const FULFILLMENT_STATUSES = ['Pending', 'Confirmed', 'Dispatched', 'Delivered'];

export default function Admin() {
  const { user, logOut } = useAuth();
  const { showToast } = useCart();
  const {
    products,
    categories,
    brands,
    settings,
    orders,
    messages,
    subscribers,
    blogPosts,
    isFirebaseConfigured,
    uploadImageFile,
    saveProduct,
    deleteProduct,
    saveSettings,
    refreshOrders,
    updateOrder,
    refreshMessages,
    toggleMessageRead,
    deleteMessage,
    refreshSubscribers,
    saveBlogPost,
    deleteBlogPost,
    seedFirestoreNow
  } = useStore();

  const [tab, setTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Products state
  const [prodQuery, setProdQuery] = useState('');
  const [prodCat, setProdCat] = useState('all');
  const [prodStockFilter, setProdStockFilter] = useState('all');
  const [editingProd, setEditingProd] = useState(null);

  // Orders state
  const [orderQuery, setOrderQuery] = useState('');
  const [orderFilter, setOrderFilter] = useState('All');

  // Settings / Banners state
  const [formSettings, setFormSettings] = useState(settings);

  // Blog state
  const [editingPost, setEditingPost] = useState(null);

  useEffect(() => {
    setFormSettings(settings);
  }, [settings]);

  useEffect(() => {
    refreshOrders(null);
    refreshMessages();
    refreshSubscribers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Derived metrics & badge counts
  const pendingMomoCount = useMemo(
    () => orders.filter((o) => o.paymentStatus === 'Pending Verification').length,
    [orders]
  );
  const unreadMessagesCount = useMemo(
    () => messages.filter((m) => !m.read).length,
    [messages]
  );
  const verifiedRevenue = useMemo(
    () =>
      orders
        .filter((o) => o.paymentStatus === 'Verified')
        .reduce((s, o) => s + Number(o.totalUgx || 0), 0),
    [orders]
  );
  const pendingMomoRevenue = useMemo(
    () =>
      orders
        .filter((o) => o.paymentStatus === 'Pending Verification')
        .reduce((s, o) => s + Number(o.totalUgx || 0), 0),
    [orders]
  );
  const avgOrderValue = useMemo(() => {
    if (!orders.length) return 0;
    const total = orders.reduce((s, o) => s + Number(o.totalUgx || 0), 0);
    return Math.round(total / orders.length);
  }, [orders]);
  const lowStockProducts = useMemo(
    () => products.filter((p) => Number(p.stock ?? 0) <= 5),
    [products]
  );

  const pipelineCounts = useMemo(() => {
    const map = { Pending: 0, Confirmed: 0, Dispatched: 0, Delivered: 0 };
    orders.forEach((o) => {
      const k = FULFILLMENT_STATUSES.includes(o.status) ? o.status : 'Pending';
      map[k] += 1;
    });
    return map;
  }, [orders]);

  const filteredProducts = useMemo(() => {
    const q = prodQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (prodCat !== 'all' && p.category !== prodCat) return false;
      const st = Number(p.stock ?? 0);
      if (prodStockFilter === 'low' && (st <= 0 || st > 5)) return false;
      if (prodStockFilter === 'out' && st > 0) return false;
      if (q) {
        const hay = `${p.name} ${p.sku || ''} ${p.id} ${p.category} ${p.brand}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, prodQuery, prodCat, prodStockFilter]);

  const filteredOrders = useMemo(() => {
    const q = orderQuery.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderFilter === 'Pending Verification' && o.paymentStatus !== 'Pending Verification') return false;
      if (FULFILLMENT_STATUSES.includes(orderFilter) && o.status !== orderFilter) return false;
      if (q) {
        const hay = `${o.orderNumber} ${o.customer?.name || ''} ${o.customer?.phone || ''} ${o.paymentReference || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, orderQuery, orderFilter]);

  const buyers = useMemo(() => {
    const map = new Map();
    orders.forEach((o) => {
      const key = (o.customer?.phone || o.customer?.email || o.customer?.name || 'guest').toLowerCase();
      const prev = map.get(key) || {
        name: o.customer?.name || 'Guest',
        phone: o.customer?.phone || '',
        email: o.customer?.email || '',
        count: 0,
        totalSpent: 0
      };
      prev.count += 1;
      prev.totalSpent += Number(o.totalUgx || 0);
      map.set(key, prev);
    });
    return Array.from(map.values()).sort((a, b) => b.totalSpent - a.totalSpent);
  }, [orders]);

  async function handleUploadTo(file, folder, cb) {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageFile(file, folder);
      cb(url);
      showToast('Image uploaded!');
    } catch (err) {
      showToast(err.message || 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  }

  async function handleRestock(product) {
    const nextStock = Number(product.stock ?? 0) + 10;
    await saveProduct({ ...product, stock: nextStock });
    showToast(`Restocked ${product.name} (+10 → ${nextStock})`);
  }

  async function togglePlacement(product, field) {
    await saveProduct({ ...product, [field]: !product[field] });
    showToast('Placement updated');
  }

  async function handleSaveProduct(e) {
    e.preventDefault();
    if (!editingProd) return;
    await saveProduct({
      ...editingProd,
      id: editingProd.id || undefined,
      sku: editingProd.sku || `IMS-${Date.now().toString().slice(-5)}`,
      name: editingProd.name.trim(),
      shortDesc: editingProd.shortDesc?.trim() || '',
      description: editingProd.description?.trim() || editingProd.shortDesc?.trim() || '',
      priceUgx: Number(editingProd.priceUgx || 0),
      compareAtUgx: Number(editingProd.compareAtUgx || 0),
      stock: Number(editingProd.stock ?? 0),
      images: editingProd.imageUrl
        ? [editingProd.imageUrl]
        : editingProd.images?.length
          ? editingProd.images
          : ['https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80']
    });
    setEditingProd(null);
    showToast('Product saved!');
  }

  async function handleSaveBlog(e) {
    e.preventDefault();
    if (!editingPost) return;
    const slug = editingPost.slug || slugify(editingPost.title);
    await saveBlogPost({
      ...editingPost,
      id: editingPost.id || slug,
      slug,
      title: editingPost.title.trim(),
      excerpt: editingPost.excerpt?.trim() || '',
      content: editingPost.content?.trim() || '',
      status: editingPost.status || 'Published'
    });
    setEditingPost(null);
    showToast('Article saved!');
  }

  async function handlePersistSettings(e) {
    if (e) e.preventDefault();
    await saveSettings(formSettings);
    showToast('Settings saved to Firestore!');
  }

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'orders', label: 'Orders & MoMo', icon: ShoppingBag, badge: pendingMomoCount },
    { id: 'banners', label: 'Banners & Hero', icon: ImageIcon },
    { id: 'blog', label: 'Blog CMS', icon: BookOpen },
    { id: 'settings', label: 'Settings & Pay', icon: Settings },
    { id: 'customers', label: 'Customers & Inbox', icon: Users, badge: unreadMessagesCount }
  ];

  const SidebarContent = (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <ImstechLogo light size="sm" />
          <span className="px-2 py-0.5 rounded bg-orange-600 text-[10px] font-extrabold text-white">STUDIO</span>
        </div>
        <button type="button" onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-400">
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                active ? 'bg-orange-600 text-white shadow-lg shadow-orange-950/40' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <item.icon className="w-4 h-4" />
                {item.label}
              </span>
              {Number(item.badge || 0) > 0 && (
                <span className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${active ? 'bg-white text-orange-700' : 'bg-orange-600 text-white'}`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-800 space-y-2 text-xs">
        <p className="px-2 text-slate-400 truncate">{user?.email}</p>
        <p className="px-2 text-[11px] text-emerald-400">
          {isFirebaseConfigured ? '● Firestore Live' : '● Local Demo Mode'}
        </p>
        <button
          type="button"
          onClick={async () => {
            await seedFirestoreNow();
            showToast('Sample electronics catalog seeded!');
          }}
          className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold cursor-pointer"
        >
          <Database className="w-3.5 h-3.5 text-orange-400" /> Seed Catalog
        </button>
        <div className="flex gap-2">
          <Link to="/" className="flex-1 flex items-center justify-center gap-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold">
            <ArrowLeft className="w-3.5 h-3.5" /> Store
          </Link>
          <button
            type="button"
            onClick={logOut}
            className="flex-1 flex items-center justify-center gap-1 py-2 rounded-xl bg-rose-600/90 hover:bg-rose-600 text-white font-semibold cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-slate-900 border-r border-slate-800 z-30">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="absolute inset-0 bg-black/70" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-72 max-w-[85vw] bg-slate-900 h-full z-10 border-r border-slate-800">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Sticky Mobile Top Bar */}
        <header className="lg:hidden sticky top-0 z-20 bg-slate-900/95 backdrop-blur border-b border-slate-800 px-4 py-3 flex items-center justify-between no-print">
          <button type="button" onClick={() => setSidebarOpen(true)} className="p-2 rounded-lg bg-slate-800 text-white">
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-extrabold text-sm">IMSTECH Admin Studio</span>
          <div className="flex items-center gap-1.5 text-[11px] font-bold">
            {pendingMomoCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-orange-600 text-white">{pendingMomoCount} MoMo</span>
            )}
            {unreadMessagesCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-sky-600 text-white">{unreadMessagesCount} Msg</span>
            )}
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl w-full mx-auto">
          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-extrabold">Studio Overview</h1>
                  <p className="text-sm text-slate-400">Live sales, Mobile Money verifications &amp; inventory health</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    refreshOrders(null);
                    refreshMessages();
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold cursor-pointer"
                >
                  Refresh Data
                </button>
              </div>

              {/* 6 KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { label: 'Verified Revenue', val: formatUGX(verifiedRevenue), cls: 'text-emerald-400' },
                  { label: 'Pending MoMo Revenue', val: formatUGX(pendingMomoRevenue), cls: 'text-amber-400' },
                  { label: 'Total Orders', val: orders.length, cls: 'text-white' },
                  { label: 'Avg. Order Value', val: formatUGX(avgOrderValue), cls: 'text-sky-400' },
                  { label: 'Low Stock Alerts (≤5)', val: lowStockProducts.length, cls: 'text-rose-400' },
                  { label: 'Subscribers / Unread', val: `${subscribers.length} / ${unreadMessagesCount}`, cls: 'text-orange-400' }
                ].map((k) => (
                  <div key={k.label} className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                    <p className="text-xs font-semibold text-slate-400">{k.label}</p>
                    <p className={`text-xl sm:text-2xl font-extrabold mt-1.5 ${k.cls}`}>{k.val}</p>
                  </div>
                ))}
              </div>

              {/* Fulfillment Pipeline */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
                <h2 className="font-extrabold text-base">Order Fulfillment Pipeline</h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {FULFILLMENT_STATUSES.map((st) => {
                    const count = pipelineCounts[st];
                    const pct = orders.length ? Math.round((count / orders.length) * 100) : 0;
                    return (
                      <div key={st} className="space-y-1.5">
                        <div className="flex justify-between text-xs font-bold">
                          <span className="text-slate-300">{st}</span>
                          <span className="text-orange-400">{count} ({pct}%)</span>
                        </div>
                        <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
                          <div className="h-full bg-orange-600 rounded-full transition-all" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="grid lg:grid-cols-2 gap-6">
                {/* Recent Orders */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
                  <h2 className="font-extrabold text-base">Recent Orders</h2>
                  {orders.slice(0, 5).map((o) => (
                    <div key={o.id} className="flex items-center justify-between gap-2 py-2 border-b border-slate-800 last:border-0 text-sm">
                      <div>
                        <p className="font-mono font-bold text-white">{o.orderNumber}</p>
                        <p className="text-xs text-slate-400">{o.customer?.name} · {o.paymentMethod}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-emerald-400">{formatUGX(o.totalUgx)}</p>
                        <p className="text-[11px] text-amber-400">{o.paymentStatus || 'Pending Verification'}</p>
                      </div>
                    </div>
                  ))}
                  {orders.length === 0 && <p className="text-xs text-slate-500 py-4">No orders yet.</p>}
                </div>

                {/* Low Stock Alerts */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
                  <h2 className="font-extrabold text-base">Low Stock Alerts (≤ 5)</h2>
                  {lowStockProducts.map((p) => (
                    <div key={p.id} className="flex items-center justify-between gap-2 py-2 border-b border-slate-800 last:border-0 text-sm">
                      <div className="min-w-0">
                        <p className="font-bold truncate">{p.name}</p>
                        <p className="text-xs text-rose-400">{p.stock} left in stock</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRestock(p)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shrink-0 cursor-pointer"
                      >
                        +10 Restock
                      </button>
                    </div>
                  ))}
                  {lowStockProducts.length === 0 && <p className="text-xs text-slate-500 py-4">All products well stocked.</p>}
                </div>
              </div>
            </div>
          )}

          {/* PRODUCTS */}
          {tab === 'products' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-extrabold">Products ({filteredProducts.length})</h1>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      downloadCsv(
                        'imstech-products.csv',
                        ['ID', 'SKU', 'Name', 'Category', 'Brand', 'Price UGX', 'Stock'],
                        filteredProducts.map((p) => [p.id, p.sku, p.name, p.category, p.brand, p.priceUgx, p.stock])
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> Export CSV
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingProd({
                        name: '',
                        sku: '',
                        category: categories[0]?.slug || 'smartphones',
                        brand: brands[0]?.slug || 'apple',
                        priceUgx: '',
                        compareAtUgx: '',
                        stock: 10,
                        shortDesc: '',
                        imageUrl: '',
                        isNewArrival: true,
                        trending: false,
                        featured: false
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Add Product
                  </button>
                </div>
              </div>

              {/* Filters */}
              <div className="grid sm:grid-cols-3 gap-3">
                <input
                  value={prodQuery}
                  onChange={(e) => setProdQuery(e.target.value)}
                  placeholder="Search name, SKU, ID, category..."
                  className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-sm"
                />
                <select
                  value={prodCat}
                  onChange={(e) => setProdCat(e.target.value)}
                  className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-sm"
                >
                  <option value="all">All Categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.slug}>{c.name}</option>
                  ))}
                </select>
                <select
                  value={prodStockFilter}
                  onChange={(e) => setProdStockFilter(e.target.value)}
                  className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-sm"
                >
                  <option value="all">All Stock Levels</option>
                  <option value="low">Low Stock (1–5)</option>
                  <option value="out">Out of Stock (0)</option>
                </select>
              </div>

              {editingProd && (
                <form onSubmit={handleSaveProduct} className="bg-slate-900 border border-orange-600/50 rounded-2xl p-5 space-y-4">
                  <h2 className="font-extrabold text-base">{editingProd.id ? 'Edit Product' : 'Create Product'}</h2>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    <input required placeholder="Product name" value={editingProd.name} onChange={(e) => setEditingProd({ ...editingProd, name: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm" />
                    <input placeholder="SKU" value={editingProd.sku} onChange={(e) => setEditingProd({ ...editingProd, sku: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm" />
                    <input required type="number" placeholder="Price UGX" value={editingProd.priceUgx} onChange={(e) => setEditingProd({ ...editingProd, priceUgx: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm" />
                    <input type="number" placeholder="Compare-at UGX" value={editingProd.compareAtUgx} onChange={(e) => setEditingProd({ ...editingProd, compareAtUgx: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm" />
                    <input type="number" placeholder="Stock" value={editingProd.stock} onChange={(e) => setEditingProd({ ...editingProd, stock: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm" />
                    <select value={editingProd.category} onChange={(e) => setEditingProd({ ...editingProd, category: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm">
                      {categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
                    </select>
                  </div>
                  <input placeholder="Short description" value={editingProd.shortDesc} onChange={(e) => setEditingProd({ ...editingProd, shortDesc: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm" />
                  <div className="flex flex-wrap items-center gap-3">
                    <input placeholder="Image URL" value={editingProd.imageUrl} onChange={(e) => setEditingProd({ ...editingProd, imageUrl: e.target.value })} className="flex-1 min-w-[200px] px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm" />
                    <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold cursor-pointer">
                      <Upload className="w-3.5 h-3.5" /> {uploading ? 'Uploading...' : 'Upload Image'}
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUploadTo(e.target.files?.[0], 'products', (url) => setEditingProd((prev) => ({ ...prev, imageUrl: url })))} />
                    </label>
                    {editingProd.imageUrl && <img src={editingProd.imageUrl} alt="" className="w-12 h-12 rounded-lg object-cover border border-slate-700" />}
                  </div>
                  <div className="flex gap-2">
                    <button type="submit" className="px-5 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-sm font-bold cursor-pointer">Save Product</button>
                    <button type="button" onClick={() => setEditingProd(null)} className="px-4 py-2 rounded-xl bg-slate-800 text-sm font-semibold cursor-pointer">Cancel</button>
                  </div>
                </form>
              )}

              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs uppercase text-slate-400 border-b border-slate-800">
                      <th className="p-3.5">Product</th>
                      <th className="p-3.5">Price</th>
                      <th className="p-3.5">Stock</th>
                      <th className="p-3.5">Placement</th>
                      <th className="p-3.5">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {filteredProducts.map((p) => (
                      <tr key={p.id}>
                        <td className="p-3.5">
                          <div className="flex items-center gap-2.5">
                            <img src={p.images?.[0]} alt="" className="w-10 h-10 rounded-lg object-cover bg-slate-800 shrink-0" />
                            <div className="min-w-0">
                              <p className="font-bold line-clamp-1">{p.name}</p>
                              <p className="text-[11px] text-slate-400">{p.sku}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-3.5 font-bold whitespace-nowrap">{formatUGX(p.priceUgx)}</td>
                        <td className="p-3.5">{p.stock}</td>
                        <td className="p-3.5">
                          <div className="flex flex-wrap gap-1">
                            {[
                              { k: 'isNewArrival', label: 'New' },
                              { k: 'trending', label: 'Top Selling' },
                              { k: 'featured', label: 'Featured' }
                            ].map((t) => (
                              <button
                                key={t.k}
                                type="button"
                                onClick={() => togglePlacement(p, t.k)}
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold cursor-pointer ${
                                  p[t.k] ? 'bg-orange-600 text-white' : 'bg-slate-800 text-slate-400'
                                }`}
                              >
                                {t.label}
                              </button>
                            ))}
                          </div>
                        </td>
                        <td className="p-3.5">
                          <div className="flex items-center gap-2">
                            <button type="button" onClick={() => setEditingProd({ ...p, imageUrl: p.images?.[0] || '' })} className="text-xs font-bold text-orange-400 hover:underline cursor-pointer">Edit</button>
                            <button type="button" onClick={() => deleteProduct(p.id)} className="text-rose-400 hover:text-rose-300 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ORDERS & MOMO */}
          {tab === 'orders' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-extrabold">Orders &amp; MoMo Verification</h1>
                <button
                  type="button"
                  onClick={() =>
                    downloadCsv(
                      'imstech-orders.csv',
                      ['Order #', 'Date', 'Customer', 'Phone', 'Payment Method', 'Tx Ref', 'Payment Status', 'Status', 'Total UGX'],
                      filteredOrders.map((o) => [
                        o.orderNumber,
                        formatShortDate(o.createdAt),
                        o.customer?.name,
                        o.customer?.phone,
                        o.paymentMethod,
                        o.paymentReference,
                        o.paymentStatus,
                        o.status,
                        o.totalUgx
                      ])
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Export Orders CSV
                </button>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  value={orderQuery}
                  onChange={(e) => setOrderQuery(e.target.value)}
                  placeholder="Search order #, customer, phone, or Tx ID..."
                  className="flex-1 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-sm"
                />
                <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                  {['All', 'Pending Verification', ...FULFILLMENT_STATUSES].map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setOrderFilter(f)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer ${
                        orderFilter === f ? 'bg-orange-600 text-white' : 'bg-slate-900 border border-slate-800 text-slate-300'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                {filteredOrders.map((o) => {
                  const custWa = buildWhatsAppLink(
                    `Hello ${o.customer?.name || ''}, this is IMSTECH regarding your order ${o.orderNumber} (${formatUGX(o.totalUgx)}).`,
                    o.customer?.phone || settings.whatsappDigits
                  );
                  return (
                    <div key={o.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-extrabold text-base text-white">{o.orderNumber}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              o.paymentStatus === 'Verified'
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : o.paymentStatus === 'Rejected'
                                  ? 'bg-rose-500/20 text-rose-300'
                                  : 'bg-amber-500/20 text-amber-300'
                            }`}>
                              {o.paymentStatus || 'Pending Verification'}
                            </span>
                          </div>
                          <p className="text-xs text-slate-300 mt-1">
                            {o.customer?.name} · {o.customer?.phone} · {formatShortDate(o.createdAt)}
                          </p>
                          <p className="text-xs text-slate-400">
                            {o.paymentMethod} {o.paymentReference ? `· Tx Ref: ${o.paymentReference}` : ''}
                          </p>
                        </div>
                        <p className="text-lg font-extrabold text-emerald-400">{formatUGX(o.totalUgx)}</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800">
                        <button
                          type="button"
                          onClick={async () => {
                            await updateOrder(o.id, { paymentStatus: 'Verified', status: 'Confirmed' });
                            showToast(`Approved ${o.orderNumber}`);
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" /> Approve
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await updateOrder(o.id, { paymentStatus: 'Rejected' });
                            showToast(`Marked ${o.orderNumber} rejected`);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-rose-600/90 hover:bg-rose-600 text-white text-xs font-bold cursor-pointer"
                        >
                          Reject
                        </button>
                        <select
                          value={o.status || 'Pending'}
                          onChange={async (e) => {
                            await updateOrder(o.id, { status: e.target.value });
                            showToast(`Status → ${e.target.value}`);
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs font-bold"
                        >
                          {FULFILLMENT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                        <a href={custWa} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 text-xs font-bold">
                          <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                        </a>
                        <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 text-slate-200 text-xs font-bold cursor-pointer">
                          <Printer className="w-3.5 h-3.5" /> Print
                        </button>
                      </div>
                    </div>
                  );
                })}
                {filteredOrders.length === 0 && <p className="text-sm text-slate-500 py-8 text-center">No matching orders.</p>}
              </div>
            </div>
          )}

          {/* BANNERS & HERO */}
          {tab === 'banners' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-extrabold">Banners &amp; Hero</h1>
                <button type="button" onClick={handlePersistSettings} className="px-5 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-sm font-bold cursor-pointer">
                  Save All Banners
                </button>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-bold">Hero Carousel Slides</h2>
                  <button
                    type="button"
                    onClick={() =>
                      setFormSettings({
                        ...formSettings,
                        heroSlides: [
                          ...(formSettings.heroSlides || []),
                          { id: `slide-${Date.now()}`, eyebrow: 'NEW ARRIVAL', title: '', subtitle: '', primaryCtaLabel: 'Shop Now', primaryCtaLink: '/shop', secondaryCtaLabel: 'Deals', secondaryCtaLink: '/deals', image: '' }
                        ]
                      })
                    }
                    className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs font-bold cursor-pointer"
                  >
                    + Add Slide
                  </button>
                </div>
                {(formSettings.heroSlides || []).map((slide, idx) => (
                  <div key={slide.id || idx} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                    <div className="flex justify-between text-xs font-bold text-slate-400">
                      <span>Slide {idx + 1}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setFormSettings({
                            ...formSettings,
                            heroSlides: formSettings.heroSlides.filter((_, i) => i !== idx)
                          })
                        }
                        className="text-rose-400 cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-2.5">
                      <input placeholder="Eyebrow" value={slide.eyebrow || ''} onChange={(e) => {
                        const next = [...formSettings.heroSlides]; next[idx] = { ...slide, eyebrow: e.target.value }; setFormSettings({ ...formSettings, heroSlides: next });
                      }} className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs" />
                      <input placeholder="Title" value={slide.title || ''} onChange={(e) => {
                        const next = [...formSettings.heroSlides]; next[idx] = { ...slide, title: e.target.value }; setFormSettings({ ...formSettings, heroSlides: next });
                      }} className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs" />
                    </div>
                    <input placeholder="Subtitle" value={slide.subtitle || ''} onChange={(e) => {
                      const next = [...formSettings.heroSlides]; next[idx] = { ...slide, subtitle: e.target.value }; setFormSettings({ ...formSettings, heroSlides: next });
                    }} className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs" />
                    <div className="flex gap-2 items-center">
                      <input placeholder="Image URL" value={slide.image || ''} onChange={(e) => {
                        const next = [...formSettings.heroSlides]; next[idx] = { ...slide, image: e.target.value }; setFormSettings({ ...formSettings, heroSlides: next });
                      }} className="flex-1 px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs" />
                      <label className="px-3 py-2 rounded-lg bg-slate-800 text-xs font-bold cursor-pointer">
                        Upload
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUploadTo(e.target.files?.[0], 'banners', (url) => {
                          const next = [...formSettings.heroSlides]; next[idx] = { ...slide, image: url }; setFormSettings({ ...formSettings, heroSlides: next });
                        })} />
                      </label>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
                <h2 className="font-bold">Homepage Promo Banners</h2>
                {(formSettings.promoBanners || []).map((b, idx) => (
                  <div key={b.id || idx} className="p-4 rounded-xl bg-slate-950 border border-slate-800 grid sm:grid-cols-2 gap-2.5">
                    <input placeholder="Title" value={b.title || ''} onChange={(e) => {
                      const next = [...formSettings.promoBanners]; next[idx] = { ...b, title: e.target.value }; setFormSettings({ ...formSettings, promoBanners: next });
                    }} className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs" />
                    <input placeholder="CTA Link" value={b.ctaLink || ''} onChange={(e) => {
                      const next = [...formSettings.promoBanners]; next[idx] = { ...b, ctaLink: e.target.value }; setFormSettings({ ...formSettings, promoBanners: next });
                    }} className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs" />
                    <input placeholder="Description" value={b.description || ''} onChange={(e) => {
                      const next = [...formSettings.promoBanners]; next[idx] = { ...b, description: e.target.value }; setFormSettings({ ...formSettings, promoBanners: next });
                    }} className="sm:col-span-2 px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* BLOG CMS */}
          {tab === 'blog' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-extrabold">Blog CMS ({blogPosts.length})</h1>
                <button
                  type="button"
                  onClick={() => setEditingPost({ title: '', slug: '', tag: 'GUIDE', readTime: '4 min read', excerpt: '', content: '', coverImage: '', status: 'Published' })}
                  className="px-4 py-2 rounded-xl bg-orange-600 text-white text-xs font-bold cursor-pointer"
                >
                  + New Article
                </button>
              </div>
              {editingPost && (
                <form onSubmit={handleSaveBlog} className="bg-slate-900 border border-orange-600/50 rounded-2xl p-5 space-y-3">
                  <div className="grid sm:grid-cols-3 gap-2.5">
                    <input required placeholder="Article title" value={editingPost.title} onChange={(e) => setEditingPost({ ...editingPost, title: e.target.value, slug: editingPost.id ? editingPost.slug : slugify(e.target.value) })} className="sm:col-span-2 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm" />
                    <input placeholder="Tag (e.g. GUIDE)" value={editingPost.tag || ''} onChange={(e) => setEditingPost({ ...editingPost, tag: e.target.value.toUpperCase() })} className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm" />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    <input placeholder="Read time (e.g. 5 min read)" value={editingPost.readTime || ''} onChange={(e) => setEditingPost({ ...editingPost, readTime: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm" />
                    <input placeholder="Cover Image URL" value={editingPost.coverImage || editingPost.image || ''} onChange={(e) => setEditingPost({ ...editingPost, coverImage: e.target.value, image: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm" />
                  </div>
                  <input placeholder="Excerpt" value={editingPost.excerpt || ''} onChange={(e) => setEditingPost({ ...editingPost, excerpt: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm" />
                  <textarea rows={6} placeholder="Full article content (separate paragraphs with a blank line)..." value={editingPost.content || ''} onChange={(e) => setEditingPost({ ...editingPost, content: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm" />
                  <div className="flex flex-wrap gap-2 items-center">
                    <select value={editingPost.status || 'Published'} onChange={(e) => setEditingPost({ ...editingPost, status: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-bold">
                      <option value="Published">Published</option>
                      <option value="Draft">Draft</option>
                    </select>
                    <label className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold cursor-pointer">
                      {uploading ? 'Uploading...' : 'Upload Cover'}
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUploadTo(e.target.files?.[0], 'blog', (url) => setEditingPost((prev) => ({ ...prev, coverImage: url, image: url })))} />
                    </label>
                    {(editingPost.coverImage || editingPost.image) && (
                      <img src={editingPost.coverImage || editingPost.image} alt="" className="w-10 h-10 rounded-lg object-cover border border-slate-700" />
                    )}
                    <button type="submit" className="px-5 py-2 rounded-xl bg-orange-600 text-white text-xs font-bold cursor-pointer">Save Article</button>
                    <button type="button" onClick={() => setEditingPost(null)} className="px-4 py-2 rounded-xl bg-slate-800 text-xs cursor-pointer">Cancel</button>
                  </div>
                </form>
              )}
              <div className="space-y-2.5">
                {blogPosts.map((post) => (
                  <div key={post.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-bold">{post.title}</p>
                      <p className="text-xs text-slate-400">/{post.slug} · {post.status}</p>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setEditingPost(post)} className="text-xs font-bold text-orange-400 cursor-pointer">Edit</button>
                      <button type="button" onClick={() => deleteBlogPost(post.id)} className="text-rose-400 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                ))}
                {blogPosts.length === 0 && <p className="text-sm text-slate-500 py-8 text-center">No articles yet.</p>}
              </div>
            </div>
          )}

          {/* SETTINGS & PAY */}
          {tab === 'settings' && (
            <form onSubmit={handlePersistSettings} className="space-y-6">
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-extrabold">Settings &amp; Payments</h1>
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-sm font-bold cursor-pointer">
                  Save Settings
                </button>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
                <h2 className="font-bold text-orange-400">Mobile Money &amp; Payments</h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  <input placeholder="MTN MoMo Merchant Code" value={formSettings.payments?.mtnCode || ''} onChange={(e) => setFormSettings({ ...formSettings, payments: { ...formSettings.payments, mtnCode: e.target.value } })} className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm" />
                  <input placeholder="MTN Merchant Name" value={formSettings.payments?.mtnName || ''} onChange={(e) => setFormSettings({ ...formSettings, payments: { ...formSettings.payments, mtnName: e.target.value } })} className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm" />
                  <input placeholder="Airtel Money Merchant Code" value={formSettings.payments?.airtelCode || ''} onChange={(e) => setFormSettings({ ...formSettings, payments: { ...formSettings.payments, airtelCode: e.target.value } })} className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm" />
                  <input placeholder="Airtel Merchant Name" value={formSettings.payments?.airtelName || ''} onChange={(e) => setFormSettings({ ...formSettings, payments: { ...formSettings.payments, airtelName: e.target.value } })} className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm" />
                </div>
                <input placeholder="Card on Pickup Note" value={formSettings.payments?.cardNote || ''} onChange={(e) => setFormSettings({ ...formSettings, payments: { ...formSettings.payments, cardNote: e.target.value } })} className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm" />
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
                <div className="flex justify-between items-center">
                  <h2 className="font-bold text-orange-400">Promo Codes</h2>
                  <button type="button" onClick={() => setFormSettings({ ...formSettings, promoCodes: [...(formSettings.promoCodes || []), { code: 'NEW10', discountPercent: 10, minOrderUgx: 100000, active: true }] })} className="px-3 py-1 rounded-lg bg-slate-800 text-xs font-bold cursor-pointer">+ Add Code</button>
                </div>
                {(formSettings.promoCodes || []).map((pc, i) => (
                  <div key={i} className="grid grid-cols-2 sm:grid-cols-4 gap-2 items-center">
                    <input value={pc.code} onChange={(e) => { const n = [...formSettings.promoCodes]; n[i] = { ...pc, code: e.target.value.toUpperCase() }; setFormSettings({ ...formSettings, promoCodes: n }); }} className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs font-mono" />
                    <input type="number" value={pc.discountPercent} onChange={(e) => { const n = [...formSettings.promoCodes]; n[i] = { ...pc, discountPercent: Number(e.target.value) }; setFormSettings({ ...formSettings, promoCodes: n }); }} placeholder="% off" className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs" />
                    <input type="number" value={pc.minOrderUgx} onChange={(e) => { const n = [...formSettings.promoCodes]; n[i] = { ...pc, minOrderUgx: Number(e.target.value) }; setFormSettings({ ...formSettings, promoCodes: n }); }} placeholder="Min UGX" className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs" />
                    <button type="button" onClick={() => setFormSettings({ ...formSettings, promoCodes: formSettings.promoCodes.filter((_, idx) => idx !== i) })} className="text-rose-400 text-xs font-bold cursor-pointer">Remove</button>
                  </div>
                ))}
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
                <div className="flex justify-between items-center">
                  <h2 className="font-bold text-orange-400">Delivery Zones</h2>
                  <button type="button" onClick={() => setFormSettings({ ...formSettings, deliveryZones: [...(formSettings.deliveryZones || []), { id: `zone-${Date.now()}`, name: 'New Zone', eta: '24 hrs', feeUgx: 15000, freeOverUgx: 0 }] })} className="px-3 py-1 rounded-lg bg-slate-800 text-xs font-bold cursor-pointer">+ Add Zone</button>
                </div>
                {(formSettings.deliveryZones || []).map((z, i) => (
                  <div key={z.id || i} className="grid grid-cols-2 sm:grid-cols-4 gap-2 items-center">
                    <input value={z.name} onChange={(e) => { const n = [...formSettings.deliveryZones]; n[i] = { ...z, name: e.target.value }; setFormSettings({ ...formSettings, deliveryZones: n }); }} className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs" />
                    <input value={z.eta} onChange={(e) => { const n = [...formSettings.deliveryZones]; n[i] = { ...z, eta: e.target.value }; setFormSettings({ ...formSettings, deliveryZones: n }); }} className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs" />
                    <input type="number" value={z.feeUgx} onChange={(e) => { const n = [...formSettings.deliveryZones]; n[i] = { ...z, feeUgx: Number(e.target.value) }; setFormSettings({ ...formSettings, deliveryZones: n }); }} className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs" />
                    <button type="button" onClick={() => setFormSettings({ ...formSettings, deliveryZones: formSettings.deliveryZones.filter((_, idx) => idx !== i) })} className="text-rose-400 text-xs font-bold cursor-pointer">Remove</button>
                  </div>
                ))}
              </div>
            </form>
          )}

          {/* CUSTOMERS & INBOX */}
          {tab === 'customers' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-extrabold">Customers &amp; Inbox</h1>
                <button
                  type="button"
                  onClick={() =>
                    downloadCsv(
                      'imstech-buyers.csv',
                      ['Name', 'Phone', 'Email', 'Orders', 'Total Spent UGX'],
                      buyers.map((b) => [b.name, b.phone, b.email, b.count, b.totalSpent])
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Export Buyers CSV
                </button>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs uppercase text-slate-400 border-b border-slate-800">
                      <th className="p-3.5">Buyer</th>
                      <th className="p-3.5">Phone</th>
                      <th className="p-3.5">Orders</th>
                      <th className="p-3.5">Total Spent</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {buyers.map((b, i) => (
                      <tr key={b.phone + i}>
                        <td className="p-3.5 font-bold">{b.name}</td>
                        <td className="p-3.5 text-slate-300">{b.phone}</td>
                        <td className="p-3.5">{b.count}</td>
                        <td className="p-3.5 font-bold text-emerald-400">{formatUGX(b.totalSpent)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {buyers.length === 0 && <p className="text-xs text-slate-500 p-6 text-center">No buyers yet.</p>}
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
                <h2 className="font-bold">Inbox Messages ({unreadMessagesCount} unread)</h2>
                {messages.map((m) => (
                  <div key={m.id} className={`p-3.5 rounded-xl border ${m.read ? 'border-slate-800 bg-slate-950/60' : 'border-orange-500/40 bg-orange-950/20'} flex justify-between gap-3`}>
                    <div className="space-y-0.5 text-sm">
                      <p className="font-bold">{m.name} <span className="text-xs font-normal text-slate-400">· {m.subject}</span></p>
                      <p className="text-xs text-slate-300">{m.message}</p>
                    </div>
                    <div className="flex items-start gap-2 shrink-0">
                      <button type="button" onClick={() => toggleMessageRead(m.id, !m.read)} className="text-xs font-bold text-orange-400 cursor-pointer">
                        {m.read ? 'Unread' : 'Read'}
                      </button>
                      <button type="button" onClick={() => deleteMessage(m.id)} className="text-rose-400 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                ))}
                {messages.length === 0 && <p className="text-xs text-slate-500">Inbox is empty.</p>}
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2">
                <h2 className="font-bold">Newsletter Subscribers ({subscribers.length})</h2>
                <div className="flex flex-wrap gap-2">
                  {subscribers.map((s, i) => {
                    const email = typeof s === 'string' ? s : s.email;
                    return (
                      <span key={email + i} className="px-3 py-1 rounded-full bg-slate-800 text-xs text-slate-200">
                        {email}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
