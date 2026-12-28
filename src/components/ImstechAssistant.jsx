import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, MessageCircle, Send, Sparkles, X } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { buildWhatsAppLink, formatUGX } from '../utils/format.js';

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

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

  if (q.includes('delivery') || q.includes('shipping') || q.includes('kampala')) {
    return {
      reply: `We deliver across Uganda! Kampala CBD is UGX 10,000 (same-day), Greater Kampala is UGX 15,000, Jinja/Central is UGX 20,000, and upcountry courier is UGX 25,000. Store pickup is FREE.`,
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
      {/* Floating launcher buttons */}
      {!open && (
        <div className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="Chat on WhatsApp"
            className="w-12 h-12 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center shadow-xl shadow-emerald-900/25 transition"
          >
            <MessageCircle className="w-6 h-6" />
          </a>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#0057FF] hover:bg-[#0044CC] text-white font-bold text-sm shadow-xl shadow-[#0057FF]/35 transition cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[#00D2FF]" />
            <span>Ask IMSTECH AI</span>
          </button>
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
