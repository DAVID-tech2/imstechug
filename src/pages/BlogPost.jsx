import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Clock, MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { SEED_ARTICLES } from '../data/seedArticles.js';
import { buildWhatsAppLink } from '../utils/format.js';

export default function BlogPost() {
  const { slug } = useParams();
  const { blogPosts, settings } = useStore();

  const allPosts = blogPosts.length > 0 ? blogPosts : SEED_ARTICLES;
  const article =
    allPosts.find((p) => p.slug === slug || p.id === slug) ||
    SEED_ARTICLES.find((p) => p.slug === slug || p.id === slug);

  if (!article) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <BookOpen className="w-12 h-12 text-slate-300 mx-auto" />
        <h1 className="text-2xl font-extrabold text-[#040E33]">Article Not Found</h1>
        <p className="text-sm text-slate-600">That guide may have been moved or unpublished.</p>
        <Link to="/" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0057FF] text-white font-bold text-sm">
          <ArrowLeft className="w-4 h-4" /> Back Home
        </Link>
      </div>
    );
  }

  const cover = article.coverImage || article.image;
  const paragraphs = String(article.content || article.excerpt || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const others = allPosts
    .filter((p) => p.status !== 'Draft' && (p.slug || p.id) !== (article.slug || article.id))
    .slice(0, 3);

  const waUrl = buildWhatsAppLink(
    `Hello ${settings.brandName || 'IMSTECH'}! I just read "${article.title}" and would like recommendations.`,
    settings.whatsappDigits
  );

  return (
    <article className="pb-14">
      <section className="hero-mesh text-white py-10 sm:py-14 px-4">
        <div className="max-w-4xl mx-auto space-y-4">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00D2FF] hover:underline">
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-2.5 py-0.5 rounded bg-[#0057FF] font-bold tracking-wide uppercase">
              {article.tag || 'GUIDE'}
            </span>
            {article.readTime && (
              <span className="inline-flex items-center gap-1 text-white/75">
                <Clock className="w-3.5 h-3.5" /> {article.readTime}
              </span>
            )}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight">{article.title}</h1>
          {article.excerpt && <p className="text-sm sm:text-base text-white/80 max-w-2xl">{article.excerpt}</p>}
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 -mt-6 space-y-8">
        {cover && (
          <div className="rounded-3xl overflow-hidden shadow-xl border border-slate-200 bg-white">
            <img src={cover} alt={article.title} className="w-full h-64 sm:h-96 object-cover" />
          </div>
        )}

        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-sm space-y-5">
          {paragraphs.map((para, idx) => (
            <p key={idx} className="text-[15px] sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
              {para}
            </p>
          ))}

          <div className="pt-6 mt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-extrabold text-[#040E33] text-sm">Need help picking the right tech?</p>
              <p className="text-xs text-slate-500">Ask our team or browse the shop for genuine UGX deals.</p>
            </div>
            <div className="flex gap-2.5">
              <Link
                to="/shop"
                className="px-4 py-2.5 rounded-xl bg-[#0057FF] hover:bg-[#0044CC] text-white text-xs sm:text-sm font-bold"
              >
                Shop Now
              </Link>
              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs sm:text-sm font-bold"
              >
                <MessageCircle className="w-4 h-4" /> WhatsApp
              </a>
            </div>
          </div>
        </div>

        {others.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl font-extrabold text-[#040E33]">More Guides</h2>
            <div className="grid sm:grid-cols-3 gap-4">
              {others.map((art) => (
                <Link
                  key={art.id}
                  to={`/blog/${art.slug || art.id}`}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-md transition group"
                >
                  <img
                    src={art.coverImage || art.image}
                    alt={art.title}
                    className="w-full h-36 object-cover group-hover:scale-105 transition duration-300"
                  />
                  <div className="p-3.5 space-y-1">
                    <span className="text-[10px] font-bold uppercase text-[#0057FF]">{art.tag || 'GUIDE'}</span>
                    <h3 className="font-bold text-sm text-[#040E33] line-clamp-2">{art.title}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
