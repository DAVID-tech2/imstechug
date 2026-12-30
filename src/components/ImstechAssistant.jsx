import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, MessageCircle, Send, Sparkles, X } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { buildWhatsAppLink, formatUGX } from '../utils/format.js';

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

function WhatsAppIcon({ className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.52 0 .2 5.32.2 11.86c0 2.09.55 4.13 1.59 5.93L.1 24l6.39-1.67a11.84 11.84 0 0 0 5.57 1.41h.01c6.54 0 11.86-5.32 11.86-11.86 0-3.17-1.23-6.15-3.41-8.4Zm-8.46 18.25h-.01a9.84 9.84 0 0 1-5.01-1.37l-.36-.21-3.79.99 1.01-3.69-.23-.38a9.82 9.82 0 0 1-1.51-5.21c0-5.43 4.42-9.85 9.85-9.85 2.63 0 5.1 1.02 6.96 2.89a9.78 9.78 0 0 1 2.88 6.96c0 5.44-4.42 9.87-9.8 9.87Zm5.4-7.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.06 2.87 1.21 3.07.15.2 2.09 3.19 5.06 4.47.71.3 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z" />
    </svg>
  );
}

const QUICK_CHIPS = [
  'Find a Smartphone',
  'Best Laptops',
  'Flash Deals',
  'Delivery Fees',
  'MTN MoMo',
  'Repair Help'
];

function localRagFallback(query, products, settings) {
  const q = String(query || '').toLowerCase();

  if (q.includes('delivery') || q.includes('shipping') || q.includes('kampala') || q.includes('seeta')) {
    return {
      reply: `IMSTECH operates primarily around Seeta University, Mukono (FREE pickup) and delivers to Mukono, Kampala & nationwide across Uganda. Transport fees are negotiated directly after you place your order.`,
      provider: 'local',
      products: []
    };
  }
  if (q.includes('momo') || q.includes('airtel') || q.includes('pay')) {
    return {
      reply: `Pay with MTN Mobile Money, Airtel Money, Card Payment, or WhatsApp Order Confirmation (${settings.phone}). Place your order at /checkout to generate an order ID.`,
      provider: 'local',
      products: []
    };
  }
  if (q.includes('repair') || q.includes('fix') || q.includes('broken') || q.includes('screen')) {
    return {
      reply: `Submit your device fault on our Repair & Report page (/repair) to get an RPR-XXXXXX ticket ID and chat directly with our Kampala technicians on WhatsApp.`,
      provider: 'local',
      products: []
    };
  }

  const tokens = q.split(/[^a-z0-9]+/).filter((t) => t.length > 2);
  const matches = products
    .filter((p) => {
      const hay = `${p.name} ${p.brand} ${p.category} ${p.shortDesc || ''}`.toLowerCase();
      if (q.includes('deal') && (p.isFlashDeal || Number(p.compareAtUgx || 0) > Number(p.priceUgx || 0))) {
        return true;
      }
      return tokens.some((t) => hay.includes(t));
    })
    .slice(0, 3);

  const list = matches.length ? matches : products.filter((p) => p.trending).slice(0, 3);
  return {
    reply: matches.length
      ? `Here are matching IMSTECH products in stock right now:`
      : `Welcome to IMSTECH! Here are popular picks to explore, or ask about delivery, MTN MoMo, deals, or repairs:`,
    provider: 'local',
    products: list.map((p) => ({
      id: p.id,
      name: p.name,
      category: p.category,
      priceUgx: p.priceUgx,
      image: p.images?.[0] || ''
    }))
  };
}

export default function ImstechAssistant() {
  const { products, settings } = useStore();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'bot',
      provider: 'rag',
      text: "Hi! I'm the IMSTECH AI Assistant. Ask me to find phones, laptops, audio, Flash Deals, delivery across Uganda, MTN MoMo payment, or repair support.",
      products: []
    }
  ]);

  const endRef = useRef(null);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing, open]);

  async function sendQuery(rawText) {
    const text = String(rawText || input).trim();
    if (!text) return;
    setInput('');

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text };
    setMessages((prev) => [...prev, userMsg]);
    setTyping(true);

    try {
      let data = null;
      if (API_URL) {
        const history = messages.slice(-6).map((m) => ({
          role: m.role === 'user' ? 'user' : 'assistant',
          text: m.text
        }));
        const res = await fetch(`${API_URL}/api/assistant/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: text, history })
        });
        if (res.ok) {
          data = await res.json();
        }
      }
      if (!data) {
        data = localRagFallback(text, products, settings);
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          role: 'bot',
          provider: data.provider || 'local',
          text: data.reply,
          products: data.products || []
        }
      ]);
    } catch {
      const fallback = localRagFallback(text, products, settings);
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          role: 'bot',
          provider: 'local',
          text: fallback.reply,
          products: fallback.products || []
        }
      ]);
    } finally {
      setTyping(false);
    }
  }

  const whatsappUrl = buildWhatsAppLink(
    `Hello ${settings.brandName || 'IMSTECH'}! I would like help from your support team.`,
    settings.whatsappDigits
  );

  return (
    <>
      {/* Floating launcher buttons: Official WhatsApp directly above circular beaming AI Assistant */}
      {!open && (
        <div className="fixed bottom-20 md:bottom-6 right-4 z-40 flex flex-col items-center gap-3">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="Chat on WhatsApp"
            title="Chat on WhatsApp"
            className="w-13 h-13 rounded-full bg-[#25D366] hover:bg-[#1FB858] text-white flex items-center justify-center shadow-xl shadow-emerald-900/30 transition hover:scale-105"
          >
            <WhatsAppIcon className="w-6 h-6" />
          </a>

          <div className="relative flex items-center justify-center">
            <span
              className="absolute inline-flex w-13 h-13 rounded-full bg-[#0057FF]/60 animate-ping pointer-events-none"
              aria-hidden="true"
            />
            <span
              className="absolute inline-flex w-16 h-16 rounded-full bg-[#00D2FF]/25 animate-pulse pointer-events-none"
              aria-hidden="true"
            />
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open IMSTECH AI Assistant"
              title="Ask IMSTECH AI"
              className="relative w-13 h-13 rounded-full bg-gradient-to-br from-[#00C2FF] via-[#0057FF] to-[#040E33] text-white flex items-center justify-center shadow-xl shadow-[#0057FF]/45 border border-white/25 transition hover:scale-105 cursor-pointer"
            >
              <Sparkles className="w-6 h-6" />
            </button>
          </div>
        </div>
      )}

      {/* Assistant Panel */}
      {open && (
        <div className="fixed bottom-4 right-4 z-50 w-[calc(100vw-2rem)] sm:w-[390px] h-[560px] max-h-[82vh] bg-white rounded-3xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#040E33] via-[#071D66] to-[#040E33] text-white px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#0057FF] flex items-center justify-center">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-extrabold text-sm leading-tight">IMSTECH AI Assistant</p>
                <p className="text-[11px] text-[#00D2FF]">Powered by Gemini · Groq fallback</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
              aria-label="Close assistant"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#F4F7FC]">
            {messages.map((m) => (
              <div key={m.id} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-xs ${
                    m.role === 'user'
                      ? 'bg-[#0057FF] text-white rounded-br-sm'
                      : 'bg-white text-[#0A1638] border border-slate-200 rounded-bl-sm'
                  }`}
                >
                  <p>{m.text}</p>
                  {m.role === 'bot' && m.provider && m.provider !== 'rag' && (
                    <span className="inline-block mt-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                      via {m.provider}
                    </span>
                  )}
                </div>

                {m.products?.length > 0 && (
                  <div className="mt-2 w-full max-w-[92%] space-y-1.5">
                    {m.products.map((p) => (
                      <Link
                        key={p.id}
                        to={`/product/${p.id}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-2.5 p-2 rounded-xl bg-white border border-slate-200 hover:border-[#0057FF] transition"
                      >
                        {p.image && (
                          <img src={p.image} alt="" className="w-11 h-11 rounded-lg object-cover bg-slate-100 shrink-0" />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-[#040E33] line-clamp-1">{p.name}</p>
                          <p className="text-xs font-extrabold text-[#0057FF]">{formatUGX(p.priceUgx)}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {typing && (
              <div className="bg-white border border-slate-200 rounded-2xl px-3.5 py-2.5 inline-flex items-center gap-1.5 text-xs text-slate-500">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0057FF] animate-bounce" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#0057FF] animate-bounce [animation-delay:0.15s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#0057FF] animate-bounce [animation-delay:0.3s]" />
                <span className="ml-1">Searching catalog...</span>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Quick Chips */}
          <div className="px-3 py-2 bg-white border-t border-slate-100 flex gap-1.5 overflow-x-auto no-scrollbar">
            {QUICK_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => sendQuery(chip)}
                className="px-2.5 py-1 rounded-full bg-blue-50 hover:bg-[#0057FF] text-[#0057FF] hover:text-white text-[11px] font-bold whitespace-nowrap transition cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuery(input);
            }}
            className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about products, delivery, repairs..."
              className="flex-1 px-3.5 py-2 rounded-xl bg-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#0057FF]/40"
            />
            <button
              type="submit"
              disabled={!input.trim() || typing}
              className="p-2.5 rounded-xl bg-[#0057FF] hover:bg-[#0044CC] disabled:bg-slate-300 text-white cursor-pointer"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

          {/* Footer WhatsApp escalation */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2 bg-emerald-50 border-t border-emerald-100 text-emerald-700 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-emerald-100 transition"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            Need a human? Chat with IMSTECH on WhatsApp
          </a>
        </div>
      )}
    </>
  );
}
