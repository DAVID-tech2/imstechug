import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Headphones, ShieldCheck, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';

export default function Brands() {
  const { brands, products } = useStore();

  return (
    <div>
      <section className="hero-mesh text-white py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-xs text-white/70 mb-2">
            <Link to="/" className="hover:text-white">Home</Link> / <span>Brands</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold">Our Brands</h1>
          <p className="text-sm text-white/80 mt-2 max-w-xl">
            Shop genuine products from the world&apos;s leading technology brands at competitive UGX prices.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Trust bar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: ShieldCheck, title: '100% Genuine', desc: 'Verified warranty-backed tech' },
            { icon: Headphones, title: 'Expert Support', desc: 'Fast help via WhatsApp' },
            { icon: Truck, title: 'Nationwide Delivery', desc: 'Kampala & upcountry Uganda' },
            { icon: BadgeCheck, title: 'Best Prices', desc: 'Transparent UGX pricing' }
          ].map((item) => (
            <div key={item.title} className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0057FF] flex items-center justify-center shrink-0">
                <item.icon className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-sm text-[#040E33]">{item.title}</p>
                <p className="text-xs text-slate-500">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Brand Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {brands.map((brand) => {
            const count = products.filter((p) => p.brand === brand.slug).length;
            return (
              <div
                key={brand.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 text-center flex flex-col items-center hover:shadow-lg hover:border-[#0057FF]/30 transition"
              >
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center text-white font-extrabold text-xl mb-3 shadow-sm"
                  style={{ backgroundColor: brand.color || '#040E33' }}
                >
                  {brand.name.slice(0, 2).toUpperCase()}
                </div>
                <h2 className="font-extrabold text-base text-[#040E33]">{brand.name}</h2>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2 min-h-[2rem]">{brand.tagline}</p>
                <span className="text-xs font-semibold text-[#0057FF] mt-2">{count} Products</span>
                <Link
                  to={`/shop?brand=${brand.slug}`}
                  className="mt-4 w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#040E33] hover:bg-[#0057FF] text-white text-xs font-bold transition"
                >
                  View Products <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
