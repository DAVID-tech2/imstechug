import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Filter, LayoutGrid, List, SlidersHorizontal, Star, X } from 'lucide-react';
import ProductCard from '../components/ProductCard.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { formatUGX } from '../utils/format.js';

export default function Shop({ mode = 'all' }) {
  const { products, categories, brands } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCat = searchParams.get('category') || '';
  const initialBrand = searchParams.get('brand') || '';
  const initialQuery = searchParams.get('q') || '';
  const initialSort = searchParams.get('sort') || (mode === 'new' ? 'newest' : 'popular');

  const [selectedCategory, setSelectedCategory] = useState(initialCat);
  const [selectedBrands, setSelectedBrands] = useState(initialBrand ? [initialBrand] : []);
  const [minRating, setMinRating] = useState(0);
  const [maxPrice, setMaxPrice] = useState(10000000);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState(initialSort);
  const [view, setView] = useState('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const activeCategoryObj = categories.find((c) => c.slug === selectedCategory);

  const filtered = useMemo(() => {
    const q = (searchParams.get('q') || initialQuery).trim().toLowerCase();
    return products
      .filter((p) => {
        if (mode === 'new' && !p.isNewArrival) return false;
        if (selectedCategory && p.category !== selectedCategory) return false;
        if (selectedBrands.length > 0 && !selectedBrands.includes(p.brand)) return false;
        if (Number(p.priceUgx || 0) > maxPrice) return false;
        if (minRating > 0 && Number(p.rating || 0) < minRating) return false;
        if (inStockOnly && Number(p.stock ?? 0) <= 0) return false;
        if (q) {
          const hay = `${p.name} ${p.shortDesc || ''} ${p.brand || ''} ${p.category || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return Number(a.priceUgx) - Number(b.priceUgx);
        if (sortBy === 'price-desc') return Number(b.priceUgx) - Number(a.priceUgx);
        if (sortBy === 'rating') return Number(b.rating || 0) - Number(a.rating || 0);
        if (sortBy === 'newest') return (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0);
        return Number(b.reviewCount || 0) - Number(a.reviewCount || 0);
      });
  }, [products, mode, selectedCategory, selectedBrands, maxPrice, minRating, inStockOnly, sortBy, searchParams, initialQuery]);

  function toggleBrand(slug) {
    setSelectedBrands((prev) =>
      prev.includes(slug) ? prev.filter((b) => b !== slug) : [...prev, slug]
    );
  }

  function clearFilters() {
    setSelectedCategory('');
    setSelectedBrands([]);
    setMinRating(0);
    setMaxPrice(10000000);
    setInStockOnly(false);
    setSearchParams({});
  }

  const pageTitle =
    mode === 'new'
      ? 'New Arrivals'
      : activeCategoryObj?.name || (searchParams.get('q') ? `Results for "${searchParams.get('q')}"` : 'Our Shop');

  const FilterPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between lg:hidden">
        <span className="font-extrabold text-[#040E33] flex items-center gap-2">
          <Filter className="w-4 h-4" /> Filters
        </span>
        <button type="button" onClick={() => setMobileFiltersOpen(false)} className="p-1">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Categories */}
      <div>
        <h3 className="font-bold text-sm text-[#040E33] mb-2.5">Categories</h3>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('')}
            className={`w-full text-left px-3 py-1.5 rounded-lg text-sm transition cursor-pointer ${
              !selectedCategory ? 'bg-[#0057FF] text-white font-semibold' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            All Categories ({products.length})
          </button>
          {categories.map((cat) => {
            const count = products.filter((p) => p.category === cat.slug).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-sm transition cursor-pointer ${
                  selectedCategory === cat.slug
                    ? 'bg-[#0057FF] text-white font-semibold'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span>{cat.name}</span>
                <span className="text-xs opacity-75">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range */}
      <div className="pt-4 border-t border-slate-200">
        <h3 className="font-bold text-sm text-[#040E33] mb-2">Max Price</h3>
        <input
          type="range"
          min={200000}
          max={10000000}
          step={100000}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#0057FF]"
        />
        <div className="flex justify-between text-xs font-semibold text-slate-600 mt-1">
          <span>UGX 0</span>
          <span>{formatUGX(maxPrice)}</span>
        </div>
      </div>

      {/* Brands */}
      <div className="pt-4 border-t border-slate-200">
        <h3 className="font-bold text-sm text-[#040E33] mb-2.5">Brand</h3>
        <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
          {brands.map((brand) => (
            <label key={brand.id} className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedBrands.includes(brand.slug)}
                onChange={() => toggleBrand(brand.slug)}
                className="rounded accent-[#0057FF]"
              />
              <span className="flex-1">{brand.name}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Rating */}
      <div className="pt-4 border-t border-slate-200">
        <h3 className="font-bold text-sm text-[#040E33] mb-2.5">Customer Rating</h3>
        <div className="space-y-1.5">
          {[4.8, 4.5, 4.0].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setMinRating(minRating === r ? 0 : r)}
              className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                minRating === r ? 'bg-blue-50 text-[#0057FF] border border-[#0057FF]/30' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>{r}+ Stars &amp; Up</span>
            </button>
          ))}
        </div>
      </div>

      {/* Availability */}
      <div className="pt-4 border-t border-slate-200">
        <h3 className="font-bold text-sm text-[#040E33] mb-2">Availability</h3>
        <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="rounded accent-[#0057FF]"
          />
          <span>In Stock Only</span>
        </label>
      </div>

      <button
        type="button"
        onClick={clearFilters}
        className="w-full py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
      >
        Reset All Filters
      </button>
    </div>
  );

  return (
    <div>
      {/* Banner */}
      <section className="hero-mesh text-white py-10 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-xs text-white/70 mb-2">
            <Link to="/" className="hover:text-white">Home</Link> / <span>{pageTitle}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold">{pageTitle}</h1>
          <p className="text-sm text-white/80 mt-1.5 max-w-xl">
            {mode === 'new'
              ? 'Discover the latest smartphones, laptops, audio & smart gadgets just landed in Kampala.'
              : activeCategoryObj?.tagline || 'Genuine tech curated for Uganda with fast nationwide delivery.'}
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-8 grid lg:grid-cols-12 gap-6">
        {/* Sidebar Desktop */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sticky top-28 shadow-sm">
            {FilterPanel}
          </div>
        </aside>

        {/* Mobile Filter Drawer */}
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div className="absolute inset-0 bg-[#02081F]/60" onClick={() => setMobileFiltersOpen(false)} />
            <div className="relative w-80 max-w-[85vw] bg-white h-full overflow-y-auto p-5 z-10">
              {FilterPanel}
            </div>
          </div>
        )}

        {/* Main Products Grid */}
        <div className="lg:col-span-9 space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#040E33] text-white text-xs font-bold"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" /> Filters
              </button>
              <p className="text-sm text-slate-600">
                Showing <span className="font-bold text-[#040E33]">{filtered.length}</span> products
              </p>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs sm:text-sm font-medium focus:outline-none focus:border-[#0057FF]"
              >
                <option value="popular">Sort: Most Popular</option>
                <option value="newest">Sort: Newest First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>

              <div className="flex rounded-lg border border-slate-200 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setView('grid')}
                  className={`p-2 cursor-pointer ${view === 'grid' ? 'bg-[#0057FF] text-white' : 'text-slate-500 hover:bg-slate-50'}`}
                  aria-label="Grid view"
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setView('list')}
                  className={`p-2 cursor-pointer ${view === 'list' ? 'bg-[#0057FF] text-white' : 'text-slate-500 hover:bg-slate-50'}`}
                  aria-label="List view"
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
              <p className="font-bold text-slate-700 text-lg">No matching products found</p>
              <p className="text-sm text-slate-500 mt-1">Try widening your price range or clearing filters.</p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 px-5 py-2.5 rounded-xl bg-[#0057FF] text-white text-sm font-bold cursor-pointer"
              >
                Clear Filters
              </button>
            </div>
          ) : view === 'list' ? (
            <div className="space-y-3">
              {filtered.map((p) => (
                <ProductCard key={p.id} product={p} view="list" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
              {filtered.map((p) => (
                <ProductCard key={p.id} product={p} view="grid" />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
