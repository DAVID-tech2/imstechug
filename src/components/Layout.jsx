import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Heart,
  Home as HomeIcon,
  Mail,
  Menu,
  MessageCircle,
  Search,
  ShoppingBag,
  ShoppingCart,
  Truck,
  User,
  Wrench,
  X
} from 'lucide-react';
import ImstechLogo from './ImstechLogo.jsx';
import CartDrawer from './CartDrawer.jsx';
import ImstechAssistant from './ImstechAssistant.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { buildWhatsAppLink } from '../utils/format.js';

export default function Layout({ children }) {
  const { user, isAdmin } = useAuth();
  const { cartCount, wishlist, setDrawerOpen, toast, showToast } = useCart();
  const { categories, settings, subscribeNewsletter } = useStore();
  const navigate = useNavigate();

  const [announcementOpen, setAnnouncementOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [catOpen, setCatOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');

  function handleSearch(e) {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
  }

  async function handleNewsletter(e) {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    await subscribeNewsletter(newsletterEmail);
    setNewsletterEmail('');
    showToast('Subscribed! Watch your inbox for IMSTECH deals.');
  }

  const navLinks = [
    { to: '/', label: 'Home', end: true },
    { to: '/shop', label: 'Shop' },
    { to: '/brands', label: 'Brands' },
    { to: '/deals', label: 'Deals' },
    { to: '/new-arrivals', label: 'New Arrivals' },
    { to: '/repair', label: 'Repair & Report' }
  ];

  const whatsappUrl = buildWhatsAppLink(
    `Hello ${settings.brandName || 'IMSTECH'}! I would like help with a tech product or order.`,
    settings.whatsappDigits
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7FC] text-[#0A1638] pb-16 md:pb-0">
      {/* Announcement Bar */}
      {settings.announcementEnabled && announcementOpen && (
        <div className="bg-[#02081F] text-white text-xs sm:text-[13px] py-2 px-4 border-b border-white/10">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
            <div className="flex-1 flex items-center justify-center gap-2 text-center truncate">
              <Truck className="w-3.5 h-3.5 text-[#00D2FF] shrink-0" />
              <span className="truncate">{settings.announcementBar}</span>
              <Link
                to={settings.announcementCtaLink || '/deals'}
                className="text-[#4DA3FF] font-semibold hover:underline shrink-0 hidden sm:inline"
              >
                {settings.announcementCtaText || 'Shop Now'} →
              </Link>
            </div>
            <button
              type="button"
              onClick={() => setAnnouncementOpen(false)}
              className="text-white/60 hover:text-white cursor-pointer"
              aria-label="Dismiss announcement"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Header */}
      <header className="sticky top-0 z-40 bg-[#040E33] text-white shadow-lg shadow-[#02081F]/25">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-3 md:gap-6">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden p-2 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link to="/" className="shrink-0">
            <ImstechLogo light />
          </Link>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-2xl">
            <div className="flex w-full rounded-full overflow-hidden bg-white/10 border border-white/15 focus-within:border-[#2E7BFF] focus-within:bg-white/15 transition">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search smartphones, laptops, brands & more..."
                className="flex-1 bg-transparent px-4 py-2 text-sm text-white placeholder:text-white/60 focus:outline-none"
              />
              <button
                type="submit"
                className="px-5 bg-[#0057FF] hover:bg-[#0044CC] text-white flex items-center justify-center transition cursor-pointer"
                aria-label="Search"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>
          </form>

          {/* Header Actions */}
          <div className="ml-auto flex items-center gap-1.5 sm:gap-3">
            <Link
              to={user ? '/account' : '/auth'}
              className="flex flex-col items-center px-2 py-1 rounded-xl hover:bg-white/10 transition"
            >
              <User className="w-5 h-5" />
              <span className="text-[11px] text-white/80 hidden sm:block">
                {user ? 'Account' : 'Sign In'}
              </span>
            </Link>

            <Link
              to="/account?tab=wishlist"
              className="relative flex flex-col items-center px-2 py-1 rounded-xl hover:bg-white/10 transition"
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute top-0 right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
              <span className="text-[11px] text-white/80 hidden sm:block">Wishlist</span>
            </Link>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="relative flex flex-col items-center px-2 py-1 rounded-xl hover:bg-white/10 transition cursor-pointer"
            >
              <ShoppingCart className="w-5 h-5" />
              <span className="absolute top-0 right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#0057FF] text-white text-[10px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
              <span className="text-[11px] text-white/80 hidden sm:block">Cart</span>
            </button>
          </div>
        </div>

        {/* Mobile Search */}
        <form onSubmit={handleSearch} className="md:hidden px-4 pb-3">
          <div className="flex w-full rounded-full overflow-hidden bg-white/10 border border-white/15">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products, brands..."
              className="flex-1 bg-transparent px-4 py-2 text-sm text-white placeholder:text-white/60 focus:outline-none"
            />
            <button type="submit" className="px-4 bg-[#0057FF] text-white" aria-label="Search">
              <Search className="w-4 h-4" />
            </button>
          </div>
        </form>

        {/* Sub-nav */}
        <div className="hidden lg:block bg-[#061447] border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 flex items-center gap-6 h-11">
            <div className="relative">
              <button
                type="button"
                onClick={() => setCatOpen((v) => !v)}
                className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-sm font-semibold cursor-pointer"
              >
                <Menu className="w-4 h-4" />
                <span>All Categories</span>
                <ChevronDown className="w-4 h-4" />
              </button>
              {catOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setCatOpen(false)} />
                  <div className="absolute left-0 top-full mt-2 w-60 bg-white text-[#0A1638] rounded-2xl shadow-xl border border-slate-200 py-2 z-20">
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        to={`/shop?category=${cat.slug}`}
                        onClick={() => setCatOpen(false)}
                        className="flex items-center justify-between px-4 py-2 text-sm font-medium hover:bg-blue-50 hover:text-[#0057FF]"
                      >
                        <span>{cat.name}</span>
                        <span className="text-slate-300">→</span>
                      </Link>
                    ))}
                  </div>
                </>
              )}
            </div>

            <nav className="flex items-center gap-1">
              {navLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                      isActive
                        ? 'text-white bg-[#0057FF]/25 border-b-2 border-[#00D2FF] rounded-b-none'
                        : 'text-white/80 hover:text-white hover:bg-white/5'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <div className="ml-auto flex items-center gap-4 text-xs">
              <Link
                to="/repair"
                className="inline-flex items-center gap-1.5 text-[#00D2FF] font-semibold hover:underline"
              >
                <Wrench className="w-3.5 h-3.5" />
                Device Support
              </Link>
              {isAdmin && (
                <Link
                  to="/admin"
                  className="px-2.5 py-1 rounded-full bg-amber-400 text-[#040E33] font-bold hover:bg-amber-300"
                >
                  Admin Panel
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#061447] border-t border-white/10 px-4 py-3 space-y-1">
            {navLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-white/90 hover:bg-white/10"
              >
                {item.label}
              </Link>
            ))}
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-xl text-sm font-bold text-amber-300 hover:bg-white/10"
              >
                Admin Control Panel
              </Link>
            )}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Newsletter Banner */}
      <section className="max-w-7xl mx-auto w-full px-4 mt-12 mb-8">
        <div className="bg-gradient-to-r from-[#040E33] via-[#071B5E] to-[#040E33] rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="flex items-center gap-4 text-white">
            <div className="w-12 h-12 rounded-2xl bg-[#0057FF]/25 border border-[#00D2FF]/30 flex items-center justify-center shrink-0">
              <Mail className="w-6 h-6 text-[#00D2FF]" />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-extrabold">Stay Ahead of the Curve</h3>
              <p className="text-sm text-white/75">
                Get exclusive flash deals, new arrivals &amp; tech guides straight to your inbox.
              </p>
            </div>
          </div>
          <form onSubmit={handleNewsletter} className="w-full md:w-auto flex flex-col sm:flex-row gap-2 min-w-[280px] sm:min-w-[400px]">
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-white/60 text-sm focus:outline-none focus:border-[#00D2FF]"
            />
            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-[#0057FF] hover:bg-[#0044CC] text-white font-bold text-sm transition cursor-pointer shrink-0"
            >
              Subscribe
            </button>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#02081F] text-white pt-12 pb-8 px-4 border-t border-white/10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-2 space-y-3">
            <ImstechLogo light size="lg" />
            <p className="text-sm text-white/70 max-w-sm">
              Your ultimate tech partner in Uganda. Genuine electronics, transparent UGX pricing, and fast nationwide delivery.
            </p>
            <div className="text-xs text-white/70 space-y-1 pt-1">
              <p>{settings.location || 'Kampala, Uganda'}</p>
              <p>{settings.email || 'info@imstechug.com'}</p>
              <p>{settings.phone || '+256 755 517 915'}</p>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-sm mb-3 text-white">Shop</h4>
            <ul className="space-y-2 text-sm text-white/70">
              <li><Link to="/shop" className="hover:text-white">All Products</Link></li>
              <li><Link to="/new-arrivals" className="hover:text-white">New Arrivals</Link></li>
              <li><Link to="/deals" className="hover:text-white">Deals &amp; Offers</Link></li>
              <li><Link to="/brands" className="hover:text-white">Our Brands</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-sm mb-3 text-white">Support</h4>
            <ul className="space-y-2 text-sm text-white/70">
              <li><Link to="/repair" className="hover:text-white">Repair &amp; Report</Link></li>
              <li><Link to="/track" className="hover:text-white">Track Order</Link></li>
              <li><Link to="/account" className="hover:text-white">My Account</Link></li>
              <li><Link to="/checkout" className="hover:text-white">Delivery Info</Link></li>
              <li><a href={whatsappUrl} target="_blank" rel="noreferrer" className="hover:text-white">WhatsApp Support</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-sm mb-3 text-white">We Accept</h4>
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1.5 rounded-lg bg-[#FFCB05] text-[#040E33] font-extrabold text-xs">
                MTN MoMo
              </span>
              <span className="px-3 py-1.5 rounded-lg bg-[#E60000] text-white font-extrabold text-xs">
                Airtel Money
              </span>
              <span className="px-3 py-1.5 rounded-lg bg-white text-[#1434CB] font-extrabold text-xs">
                VISA / Card
              </span>
            </div>
            <p className="text-xs text-white/55 mt-3">
              Confirm orders securely via WhatsApp handoff.
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/55">
          <p>© {new Date().getFullYear()} IMSTECH Uganda. All rights reserved.</p>
          <p>Kampala &amp; Nationwide Delivery · {settings.phone || '+256 755 517 915'}</p>
        </div>
      </footer>

      {/* AI Assistant & WhatsApp Launcher */}
      <ImstechAssistant />

      {/* Sticky Mobile Bottom Navbar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-slate-200 shadow-[0_-4px_20px_rgba(4,14,51,0.08)] no-print"
      >
        <div className="grid grid-cols-5 h-16">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
                isActive ? 'text-[#0057FF]' : 'text-slate-500'
              }`
            }
          >
            <HomeIcon className="w-5 h-5" />
            <span>Home</span>
          </NavLink>

          <NavLink
            to="/shop"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
                isActive ? 'text-[#0057FF]' : 'text-slate-500'
              }`
            }
          >
            <ShoppingBag className="w-5 h-5" />
            <span>Shop</span>
          </NavLink>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-slate-500 cursor-pointer"
          >
            <ShoppingCart className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute top-1.5 right-4 min-w-[16px] h-[16px] px-1 rounded-full bg-[#0057FF] text-white text-[9px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            )}
            <span>Cart</span>
          </button>

          <NavLink
            to="/account?tab=wishlist"
            className={({ isActive }) =>
              `relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
                isActive ? 'text-[#0057FF]' : 'text-slate-500'
              }`
            }
          >
            <Heart className="w-5 h-5" />
            {wishlist.length > 0 && (
              <span className="absolute top-1.5 right-4 min-w-[16px] h-[16px] px-1 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center">
                {wishlist.length}
              </span>
            )}
            <span>Wishlist</span>
          </NavLink>

          <NavLink
            to={user ? '/account' : '/auth'}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
                isActive ? 'text-[#0057FF]' : 'text-slate-500'
              }`
            }
          >
            <User className="w-5 h-5" />
            <span>Account</span>
          </NavLink>
        </div>
      </nav>

      {/* Cart Drawer */}
      <CartDrawer />

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-20 right-5 z-50">
          <div
            className={`px-4 py-3 rounded-xl shadow-xl text-sm font-semibold text-white ${
              toast.type === 'error' ? 'bg-rose-600' : 'bg-[#040E33] border border-[#00D2FF]/40'
            }`}
          >
            {toast.message}
          </div>
        </div>
      )}
    </div>
  );
}
