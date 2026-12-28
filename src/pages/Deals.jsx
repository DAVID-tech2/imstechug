import React, { useMemo, useState } from 'react';
import { Flame, Tag } from 'lucide-react';
import ProductCard from '../components/ProductCard.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { calcDiscountPercent } from '../utils/format.js';

export default function Deals() {
  const { products, categories } = useStore();
  const [catFilter, setCatFilter] = useState('all');

  const dealProducts = useMemo(() => {
    return products.filter((p) => {
      const isDeal = p.isFlashDeal || calcDiscountPercent(p.priceUgx, p.compareAtUgx) > 0;
      if (!isDeal) return false;
      if (catFilter !== 'all' && p.category !== catFilter) return false;
      return true;
    });
  }, [products, catFilter]);

  return (
    <div>
      <section className="hero-mesh text-white py-12 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-600 text-white text-xs font-bold mb-3">
              <Flame className="w-3.5 h-3.5" /> LIMITED-TIME OFFERS
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold">Deals &amp; Offers</h1>
            <p className="text-sm sm:text-base text-white/80 mt-2 max-w-xl">
              Grab genuine flagship discounts on smartphones, audio, gaming consoles &amp; accessories across Uganda.
            </p>
          </div>
          <div className="px-6 py-4 rounded-2xl bg-gradient-to-br from-rose-500 to-rose-700 text-white shadow-xl text-center">
            <p className="text-xs font-bold uppercase tracking-wider opacity-90">Save Up To</p>
            <p className="text-4xl font-extrabold leading-none mt-1">35% OFF</p>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => setCatFilter('all')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition ${
              catFilter === 'all' ? 'bg-[#0057FF] text-white' : 'bg-white border border-slate-200 text-slate-700 hover:border-[#0057FF]'
            }`}
          >
            <Tag className="w-3.5 h-3.5" /> All Deals
          </button>
          {categories.slice(0, 6).map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCatFilter(cat.slug)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition ${
                catFilter === cat.slug
                  ? 'bg-[#0057FF] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:border-[#0057FF]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {dealProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </div>
  );
}
