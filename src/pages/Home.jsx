import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Cable,
  Camera,
  ChevronRight,
  Flame,
  Gamepad2,
  Grid3X3,
  Headphones,
  Home as HomeIcon,
  Laptop,
  Plane,
  ShieldCheck,
  Smartphone,
  Star,
  Truck,
  Watch,
  Wrench,
  Zap
} from 'lucide-react';
import ProductCard from '../components/ProductCard.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { SEED_ARTICLES, SEED_REVIEWS } from '../data/seedArticles.js';
import { calcDiscountPercent, formatUGX } from '../utils/format.js';

const ICON_MAP = {
  Smartphone,
  Laptop,
  Headphones,
  Gamepad2,
  Home: HomeIcon,
  Watch,
  Cable,
  Camera,
  Plane
};

const IPHONE_CATEGORY_PHOTO =
  'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=800&q=85';

const PREFERRED_CATEGORY_ORDER = ['laptops', 'smart-home', 'smartphones'];

const HERO_GADGET_SLIDES = [
  {
    image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=1200&q=85',
    tag: 'Flagship Phones',
    caption: 'iPhone 16 Pro · Galaxy S25 Ultra'
  },
  {
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1200&q=85',
    tag: 'Pro Laptops',
    caption: 'MacBook Air M3 · Dell XPS 13'
  },
  {
    image: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=1200&q=85',
    tag: 'Studio Audio',
    caption: 'Sony WH-1000XM5 · AirPods Pro 2'
  },
  {
    image: 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=1200&q=85',
    tag: 'Next-Gen Gaming',
    caption: 'PlayStation 5 Slim · DualSense'
  },
  {
    image: 'https://images.unsplash.com/photo-1473968512647-3e447244af8f?auto=format&fit=crop&w=1200&q=85',
    tag: 'Drones & Cameras',
    caption: 'DJI Mini 4 Pro · Sony Alpha a7 IV'
  }
];

function useCountdown(targetIso) {
  const [left, setLeft] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });
  useEffect(() => {
    function tick() {
      const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
      setLeft({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        mins: Math.floor((diff % 3600000) / 60000),
        secs: Math.floor((diff % 60000) / 1000)
      });
    }
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [targetIso]);
  return left;
}

export default function Home() {
  const { products, categories, settings, blogPosts } = useStore();
  const publishedArticles = (blogPosts?.length ? blogPosts : SEED_ARTICLES)
    .filter((a) => a.status !== 'Draft')
    .slice(0, 4);
  const countdown = useCountdown(settings.flashDealEndsAt);
  const [heroSlideIdx, setHeroSlideIdx] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setHeroSlideIdx((prev) => (prev + 1) % HERO_GADGET_SLIDES.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, []);

  const currentHero = HERO_GADGET_SLIDES[heroSlideIdx];

  // Order first 3 categories strictly: Laptops & PCs, Smart Home, Smartphones
  const orderedCategories = [...categories].sort((a, b) => {
    const ai = PREFERRED_CATEGORY_ORDER.indexOf(a.slug);
    const bi = PREFERRED_CATEGORY_ORDER.indexOf(b.slug);
    if (ai !== -1 && bi !== -1) return ai - bi;
    if (ai !== -1) return -1;
    if (bi !== -1) return 1;
    return 0;
  });

  // 6 Featured Collections
  const featuredCollections = [
    { slug: 'laptops', title: 'Powerful Performance', subtitle: 'Laptops & PCs', img: categories.find((c) => c.slug === 'laptops')?.image },
    { slug: 'smart-home', title: 'Smarter Living', subtitle: 'Smart Home', img: categories.find((c) => c.slug === 'smart-home')?.image },
    { slug: 'smartphones', title: 'Flagship Phones', subtitle: 'Smartphones', img: IPHONE_CATEGORY_PHOTO },
    { slug: 'audio', title: 'Sound That Inspires', subtitle: 'Audio Collection', img: categories.find((c) => c.slug === 'audio')?.image },
    { slug: 'gaming', title: 'Level Up Your Game', subtitle: 'Gaming Gear', img: categories.find((c) => c.slug === 'gaming')?.image },
    { slug: 'wearables', title: 'Move Forward', subtitle: 'Wearables', img: categories.find((c) => c.slug === 'wearables')?.image }
  ];

  // Admin-controlled placement sections (toggled in Admin Studio -> Products)
  const newArrivals = products.filter((p) => p.isNewArrival).slice(0, 6);
  const topSelling = products.filter((p) => p.trending).slice(0, 6);
  const featuredProducts = products.filter((p) => p.featured).slice(0, 6);

  const flashDeals = products
    .filter((p) => p.isFlashDeal || calcDiscountPercent(p.priceUgx, p.compareAtUgx) >= 10)
    .slice(0, 4);

  // 6 Recommended Products
  const recommended = products.slice(6, 12).length === 6 ? products.slice(6, 12) : products.slice(0, 6);

  return (
    <div className="space-y-10 pb-6">
      {/* Hero Banner */}
      <section className="hero-mesh text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 py-12 md:py-16 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass-pill text-xs font-bold tracking-wider uppercase text-[#00D2FF]">
              <Zap className="w-3.5 h-3.5" />
              {settings.heroEyebrow || 'TECHNOLOGY WITHOUT LIMITS'}
            </span>
            <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-extrabold leading-[1.08] tracking-tight">
              IMSTECH.
              <br />
              Smart Tech.
              <br />
              <span className="text-[#2E9BFF]">Limitless Possibilities.</span>
            </h1>
            <p className="text-sm sm:text-base text-white/80 max-w-xl leading-relaxed">
              {settings.heroSubtitle}
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0057FF] hover:bg-[#0044CC] text-white font-bold text-sm shadow-lg shadow-[#0057FF]/30 transition"
              >
                Shop the Collection <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/deals"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl glass-pill hover:bg-white/15 text-white font-bold text-sm transition"
              >
                Explore Deals
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-5 pt-2 text-xs text-white/75">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#00D2FF]" /> 100% Genuine Warranty
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-[#00D2FF]" /> Seeta University · Kampala &amp; Nationwide
              </span>
              <Link to="/repair" className="inline-flex items-center gap-1.5 hover:text-white">
                <Wrench className="w-4 h-4 text-[#00D2FF]" /> Repair &amp; Support
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 relative">
            <div className="relative rounded-3xl overflow-hidden border border-white/15 shadow-2xl shadow-[#0057FF]/25 bg-[#040E33] h-72 sm:h-88">
              {HERO_GADGET_SLIDES.map((slide, idx) => (
                <img
                  key={slide.image}
                  src={slide.image}
                  alt={slide.caption}
                  className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
                    idx === heroSlideIdx ? 'opacity-95' : 'opacity-0 pointer-events-none'
                  }`}
                />
              ))}
              <div className="absolute inset-0 bg-gradient-to-t from-[#02081F]/85 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 glass-pill rounded-2xl p-3.5 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#00D2FF] font-bold">
                    {currentHero.tag}
                  </p>
                  <p className="text-sm font-bold text-white">{currentHero.caption}</p>
                </div>
                <Link
                  to="/deals"
                  className="px-3 py-1.5 rounded-lg bg-[#0057FF] text-xs font-bold text-white hover:bg-[#0044CC] shrink-0"
                >
                  View
                </Link>
              </div>
            </div>
            <div className="flex items-center justify-center gap-2 mt-3">
              {HERO_GADGET_SLIDES.map((slide, idx) => (
                <button
                  key={slide.tag}
                  type="button"
                  onClick={() => setHeroSlideIdx(idx)}
                  aria-label={`Show slide ${idx + 1}: ${slide.tag}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === heroSlideIdx ? 'w-7 bg-[#00D2FF]' : 'w-2 bg-white/35 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Horizontal Category Strip (Laptops & PCs, Smart Home, Smartphones first) */}
      <section className="max-w-7xl mx-auto px-4 space-y-2">
        <div className="flex items-center justify-between sm:hidden px-1">
          <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Browse Categories</span>
          <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#0057FF]">
            Swipe for more <ChevronRight className="w-3.5 h-3.5 animate-pulse" />
          </span>
        </div>

        <div className="relative">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-3 flex items-center gap-2 overflow-x-auto no-scrollbar pr-10 sm:pr-3">
            {orderedCategories.map((cat) => {
              const Icon = ICON_MAP[cat.icon] || Smartphone;
              const exampleProd = products.find((p) => p.category === cat.slug && p.images?.[0]);
              const thumbUrl =
                cat.slug === 'smartphones'
                  ? IPHONE_CATEGORY_PHOTO
                  : exampleProd?.images?.[0] || cat.image;

              return (
                <Link
                  key={cat.id}
                  to={`/shop?category=${cat.slug}`}
                  className="flex flex-col items-center justify-center min-w-[82px] sm:min-w-[106px] py-2 px-1.5 sm:px-2 rounded-xl hover:bg-blue-50 transition group shrink-0"
                >
                  {/* Real product photo on ALL screen sizes (mobile + desktop) */}
                  <div className="w-13 h-13 rounded-full overflow-hidden bg-slate-100 border-2 border-slate-200 group-hover:border-[#0057FF] mb-1.5 transition shadow-xs">
                    <img
                      src={thumbUrl}
                      alt={cat.name}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-110 transition duration-300"
                    />
                  </div>
                  <span className="text-[11px] sm:text-xs font-semibold text-slate-700 group-hover:text-[#0057FF] text-center whitespace-nowrap">
                    {cat.name}
                  </span>
                </Link>
              );
            })}
            <Link
              to="/shop"
              className="flex flex-col items-center justify-center min-w-[82px] sm:min-w-[92px] py-2 px-2 rounded-xl hover:bg-blue-50 transition group shrink-0"
            >
              <div className="w-12 h-12 sm:w-13 sm:h-13 rounded-2xl sm:rounded-full bg-blue-50 border-2 border-blue-100 text-[#0057FF] flex items-center justify-center mb-1.5">
                <Grid3X3 className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <span className="text-[11px] sm:text-xs font-semibold text-[#0057FF] whitespace-nowrap">View All</span>
            </Link>
          </div>

          {/* Mobile right-edge fade + chevron cue */}
          <div className="sm:hidden pointer-events-none absolute right-0 top-0 bottom-0 w-10 rounded-r-2xl bg-gradient-to-l from-white via-white/85 to-transparent flex items-center justify-end pr-1.5">
            <ChevronRight className="w-4 h-4 text-[#0057FF]" />
          </div>
        </div>
      </section>

      {/* Featured Collections (6 cards) */}
      <section className="max-w-7xl mx-auto px-4 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#040E33]">Featured Collections</h2>
          <Link to="/shop" className="text-sm font-bold text-[#0057FF] hover:underline inline-flex items-center gap-1">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {featuredCollections.map((col) => (
            <Link
              key={col.slug}
              to={`/shop?category=${col.slug}`}
              className="relative h-44 rounded-2xl overflow-hidden group shadow-sm"
            >
              <img
                src={col.img}
                alt={col.subtitle}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#02081F]/90 via-[#040E33]/40 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 text-white">
                <p className="font-extrabold text-sm leading-tight">{col.title}</p>
                <p className="text-xs text-[#7CC4FF] mt-0.5">{col.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Admin-Controlled: New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#040E33]">New Arrivals</h2>
            <Link to="/new-arrivals" className="text-sm font-bold text-[#0057FF] hover:underline inline-flex items-center gap-1">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            {newArrivals.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Admin-Controlled: Top Selling */}
      {topSelling.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#040E33]">Top Selling</h2>
            <Link to="/shop?sort=popular" className="text-sm font-bold text-[#0057FF] hover:underline inline-flex items-center gap-1">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            {topSelling.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Admin-Controlled: Featured Products */}
      {featuredProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#040E33]">Featured Products</h2>
            <Link to="/shop" className="text-sm font-bold text-[#0057FF] hover:underline inline-flex items-center gap-1">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            {featuredProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Flash Deals */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="bg-gradient-to-r from-[#040E33] via-[#071A59] to-[#040E33] rounded-3xl p-5 sm:p-7 text-white shadow-xl">
          <div className="grid lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center gap-2 text-amber-400 font-extrabold text-xl">
                <Flame className="w-6 h-6 fill-amber-400" />
                <span>{settings.flashDealTitle || 'Flash Deals'}</span>
              </div>
              <p className="text-sm text-white/75">{settings.flashDealSubtitle}</p>
              <div className="flex items-center gap-2">
                {[
                  { label: 'Days', val: countdown.days },
                  { label: 'Hours', val: countdown.hours },
                  { label: 'Mins', val: countdown.mins },
                  { label: 'Secs', val: countdown.secs }
                ].map((unit) => (
                  <div key={unit.label} className="bg-white/10 border border-white/15 rounded-xl px-3 py-2 text-center min-w-[58px]">
                    <div className="text-lg sm:text-xl font-extrabold leading-none">
                      {String(unit.val).padStart(2, '0')}
                    </div>
                    <div className="text-[10px] text-white/70 mt-1 uppercase">{unit.label}</div>
                  </div>
                ))}
              </div>
              <Link
                to="/deals"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#00D2FF] hover:underline"
              >
                Shop All Flash Deals <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="lg:col-span-8 grid grid-cols-2 md:grid-cols-4 gap-3">
              {flashDeals.map((deal) => {
                const disc = calcDiscountPercent(deal.priceUgx, deal.compareAtUgx);
                return (
                  <Link
                    key={deal.id}
                    to={`/product/${deal.id}`}
                    className="bg-white/10 hover:bg-white/15 border border-white/15 rounded-2xl p-2.5 transition flex flex-col"
                  >
                    <div className="relative aspect-square rounded-xl overflow-hidden bg-white mb-2">
                      {disc > 0 && (
                        <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold">
                          -{disc}%
                        </span>
                      )}
                      <img src={deal.images?.[0]} alt={deal.name} className="w-full h-full object-cover" />
                    </div>
                    <p className="text-xs font-bold text-white line-clamp-2 min-h-[2rem]">{deal.name}</p>
                    <p className="text-sm font-extrabold text-[#00D2FF] mt-1">{formatUGX(deal.priceUgx)}</p>
                    {deal.compareAtUgx > deal.priceUgx && (
                      <p className="text-[10px] text-white/50 line-through">{formatUGX(deal.compareAtUgx)}</p>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Inspiration & Guides */}
      <section className="max-w-7xl mx-auto px-4 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#040E33]">Inspiration &amp; Innovation</h2>
          <Link to="/repair" className="text-sm font-bold text-[#0057FF] hover:underline inline-flex items-center gap-1">
            Tech Support <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {publishedArticles.map((art) => (
            <Link
              key={art.id}
              to={`/blog/${art.slug || art.id}`}
              className="relative h-52 rounded-2xl overflow-hidden group shadow-sm block"
            >
              <img
                src={art.coverImage || art.image}
                alt={art.title}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#02081F]/95 via-[#040E33]/40 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white space-y-1">
                <span className="inline-block px-2 py-0.5 rounded bg-[#0057FF] text-[10px] font-bold tracking-wide">
                  {art.tag || 'GUIDE'}
                </span>
                <h3 className="font-bold text-sm leading-snug group-hover:text-[#7CC4FF] transition">{art.title}</h3>
                <p className="text-[11px] text-white/70">{art.readTime || '4 min read'} · Read →</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Recommended For You (6 products) */}
      <section className="max-w-7xl mx-auto px-4 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#040E33]">Recommended For You</h2>
          <Link to="/shop" className="text-sm font-bold text-[#0057FF] hover:underline inline-flex items-center gap-1">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {recommended.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Customer Reviews */}
      <section className="max-w-7xl mx-auto px-4 space-y-4">
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#040E33]">What Our Customers Say</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {SEED_REVIEWS.map((rev) => (
            <div key={rev.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <div className="flex items-center gap-1 mb-3">
                {Array.from({ length: rev.rating }).map((_, idx) => (
                  <Star key={idx} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">&ldquo;{rev.quote}&rdquo;</p>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-3">
                <img
                  src={rev.avatar}
                  alt={rev.name}
                  loading="lazy"
                  className="w-11 h-11 rounded-full object-cover border-2 border-[#0057FF]/20 shrink-0"
                />
                <div className="text-xs">
                  <p className="font-bold text-[#040E33]">{rev.name}</p>
                  <p className="text-slate-500">{rev.location}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
