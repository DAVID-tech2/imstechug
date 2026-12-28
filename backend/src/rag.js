const FALLBACK_CATALOG = [
  { id: 'prod-iphone-16-pro', name: 'Apple iPhone 16 Pro (256GB)', brand: 'apple', category: 'smartphones', priceUgx: 4850000, stock: 14, shortDesc: 'Titanium design, A18 Pro chip, 48MP camera.' },
  { id: 'prod-s25-ultra', name: 'Samsung Galaxy S25 Ultra (512GB)', brand: 'samsung', category: 'smartphones', priceUgx: 5200000, stock: 9, shortDesc: 'Galaxy AI, S Pen, 200MP camera.' },
  { id: 'prod-dell-xps-13', name: 'Dell XPS 13 Plus Ultrabook', brand: 'dell', category: 'laptops', priceUgx: 5500000, stock: 7, shortDesc: 'Core Ultra 7, 16GB RAM, 1TB SSD.' },
  { id: 'prod-macbook-air-m3', name: 'Apple MacBook Air 13" (M3, 16GB/512GB)', brand: 'apple', category: 'laptops', priceUgx: 6000000, stock: 6, shortDesc: 'Featherlight power, 18-hour battery.' },
  { id: 'prod-sony-wh1000xm5', name: 'Sony WH-1000XM5 Wireless Headphones', brand: 'sony', category: 'audio', priceUgx: 1800000, stock: 18, shortDesc: 'Active noise cancellation, 30-hr battery.' },
  { id: 'prod-airpods-pro-2', name: 'Apple AirPods Pro (2nd Gen, USB-C)', brand: 'apple', category: 'audio', priceUgx: 1200000, stock: 22, shortDesc: 'Adaptive Audio, MagSafe USB-C.' },
  { id: 'prod-ps5-console', name: 'PlayStation 5 Slim Console (1TB)', brand: 'sony', category: 'gaming', priceUgx: 3500000, stock: 11, shortDesc: '4K 120Hz gaming, DualSense controller.' },
  { id: 'prod-apple-watch-9', name: 'Apple Watch Series 9 (45mm GPS)', brand: 'apple', category: 'wearables', priceUgx: 1900000, stock: 10, shortDesc: 'Always-On display, health tracking.' },
  { id: 'prod-dji-mini-4-pro', name: 'DJI Mini 4 Pro Drone (RC 2)', brand: 'dji', category: 'drones', priceUgx: 6200000, stock: 4, shortDesc: 'Sub-249g 4K/60fps HDR camera drone.' },
  { id: 'prod-jbl-charge-5', name: 'JBL Charge 5 Portable Speaker', brand: 'jbl', category: 'audio', priceUgx: 450000, stock: 25, shortDesc: 'IP67 waterproof, 20-hr playtime.' },
  { id: 'prod-anker-powerbank', name: 'Anker 24,000mAh Power Bank (140W)', brand: 'anker', category: 'accessories', priceUgx: 249000, stock: 38, shortDesc: 'Fast-charge laptops & phones.' },
  { id: 'prod-tecno-camon-40', name: 'Tecno Camon 40 Pro (256GB)', brand: 'tecno', category: 'smartphones', priceUgx: 1600000, stock: 19, shortDesc: '120Hz AMOLED, ultra-night camera.' }
];

let cachedProducts = FALLBACK_CATALOG;
let lastFetchMs = 0;

function formatUGX(val) {
  return `UGX ${Math.round(Number(val || 0)).toLocaleString('en-US')}`;
}

export function getCatalogCount() {
  return cachedProducts.length;
}

async function loadCatalog(firestoreDb) {
  if (!firestoreDb) return cachedProducts;
  if (Date.now() - lastFetchMs < 120000 && cachedProducts.length > 0) {
    return cachedProducts;
  }
  try {
    const snap = await firestoreDb.collection('products').limit(100).get();
    if (!snap.empty) {
      cachedProducts = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      lastFetchMs = Date.now();
    }
  } catch (err) {
    console.warn('[RAG] Firestore catalog fetch failed, using cache:', err.message);
  }
  return cachedProducts;
}

function retrieveRelevantProducts(query, catalog, limit = 4) {
  const q = String(query || '').toLowerCase();
  const tokens = q.split(/[^a-z0-9]+/).filter((t) => t.length > 1);
  if (!tokens.length) return catalog.slice(0, limit);

  const scored = catalog
    .map((p) => {
      const hay = `${p.name || ''} ${p.brand || ''} ${p.category || ''} ${p.shortDesc || ''} ${p.description || ''}`.toLowerCase();
      let score = 0;
      for (const tok of tokens) {
        if (hay.includes(tok)) score += 3;
        if (String(p.category || '').toLowerCase().includes(tok)) score += 2;
        if (String(p.brand || '').toLowerCase().includes(tok)) score += 2;
      }
      if (q.includes('deal') || q.includes('cheap') || q.includes('budget')) {
        if (Number(p.compareAtUgx || 0) > Number(p.priceUgx || 0) || p.isFlashDeal) score += 2;
      }
      return { p, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) return catalog.slice(0, 3);
  return scored.slice(0, limit).map((s) => s.p);
}

function buildSystemPrompt(matchedProducts) {
  const catalogContext = matchedProducts
    .map(
      (p) =>
        `- ${p.name} | Brand: ${p.brand || 'IMSTECH'} | Category: ${p.category || 'tech'} | Price: ${formatUGX(p.priceUgx)} | Stock: ${Number(p.stock ?? 0) > 0 ? `${p.stock} available` : 'Out of stock'} | ${p.shortDesc || ''}`
    )
    .join('\n');

  return [
    `You are IMSTECH AI Assistant, the helpful shopping & tech support assistant for IMSTECH in Kampala, Uganda.`,
    `Store info:`,
    `- Brand: IMSTECH (email: info@imstechug.com, WhatsApp/Phone: +256 755 517 915)`,
    `- Location: Kampala, Uganda (nationwide courier delivery across Uganda, same-day Kampala dispatch)`,
    `- Delivery fees: Kampala CBD UGX 10,000 | Greater Kampala (Wakiso/Kira/Mukono/Entebbe) UGX 15,000 | Jinja/Central UGX 20,000 | Upcountry (Mbarara, Gulu, Lira, Mbale, Fort Portal, etc.) UGX 25,000 | Store pickup FREE`,
    `- Payments: MTN Mobile Money, Airtel Money, Card Payment, or WhatsApp Order Confirmation`,
    `- Repairs: Customers can submit device issues at /repair to get an RPR-XXXXXX ticket ID and chat on WhatsApp.`,
    ``,
    `Relevant products from IMSTECH catalog:`,
    catalogContext || '(General catalog available on /shop)',
    ``,
    `Rules: Keep replies concise (2-4 sentences), friendly, and accurate in UGX. Recommend only listed products when suggesting items. Never invent prices or discounts.`
  ].join('\n');
}

async function callGemini(systemPrompt, userMessage, history = []) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY not set');

  const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const contents = [];
  for (const h of (Array.isArray(history) ? history : []).slice(-6)) {
    if (!h?.text) continue;
    contents.push({
      role: h.role === 'user' ? 'user' : 'model',
      parts: [{ text: String(h.text).slice(0, 600) }]
    });
  }
  contents.push({ role: 'user', parts: [{ text: userMessage }] });

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemPrompt }] },
      contents,
      generationConfig: { temperature: 0.4, maxOutputTokens: 320 }
    })
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Gemini HTTP ${res.status}: ${errText.slice(0, 200)}`);
  }
  const data = await res.json();
  const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
  if (!reply) throw new Error('Empty Gemini response');
  return reply;
}

async function callGroq(systemPrompt, userMessage, history = []) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error('GROQ_API_KEY not set');

  const model = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';
  const messages = [{ role: 'system', content: systemPrompt }];
  for (const h of (Array.isArray(history) ? history : []).slice(-6)) {
    if (!h?.text) continue;
    messages.push({
      role: h.role === 'user' ? 'user' : 'assistant',
      content: String(h.text).slice(0, 600)
    });
  }
  messages.push({ role: 'user', content: userMessage });

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.4,
      max_tokens: 320
    })
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Groq HTTP ${res.status}: ${errText.slice(0, 200)}`);
  }
  const data = await res.json();
  const reply = data?.choices?.[0]?.message?.content?.trim();
  if (!reply) throw new Error('Empty Groq response');
  return reply;
}

function localReply(query, matched) {
  const q = query.toLowerCase();
  if (q.includes('delivery') || q.includes('shipping') || q.includes('kampala')) {
    return 'We deliver across Uganda! Kampala CBD dispatch is UGX 10,000 (same-day), Greater Kampala is UGX 15,000, Jinja/Central is UGX 20,000, and upcountry courier is UGX 25,000. Store pickup is FREE.';
  }
  if (q.includes('momo') || q.includes('airtel') || q.includes('pay')) {
    return 'IMSTECH accepts MTN Mobile Money, Airtel Money, Card Payment, and WhatsApp Order Confirmation (+256 755 517 915). Place your order at /checkout to get an order ID and WhatsApp handoff.';
  }
  if (q.includes('repair') || q.includes('broken') || q.includes('screen') || q.includes('fix')) {
    return 'Head to our Repair & Report page (/repair) to enter your device model and issue. You will get an RPR-XXXXXX ticket ID and go straight to our Kampala tech desk on WhatsApp.';
  }
  if (matched.length > 0) {
    return `Here are matching IMSTECH products in stock right now. Tap any item to view full specs, or chat with us on WhatsApp (+256 755 517 915)!`;
  }
  return 'Welcome to IMSTECH! Ask me about smartphones, laptops, audio, gaming, Flash Deals, MTN MoMo payment, delivery across Uganda, or repairs.';
}

export async function answerAssistantMessage(message, history = [], firestoreDb = null) {
  const catalog = await loadCatalog(firestoreDb);
  const matched = retrieveRelevantProducts(message, catalog, 4);
  const systemPrompt = buildSystemPrompt(matched);

  let reply = '';
  let provider = 'local';

  try {
    reply = await callGemini(systemPrompt, message, history);
    provider = 'gemini';
  } catch (gemErr) {
    console.warn('[RAG] Gemini failed, trying Groq fallback:', gemErr.message);
    try {
      reply = await callGroq(systemPrompt, message, history);
      provider = 'groq';
    } catch (groqErr) {
      console.warn('[RAG] Groq fallback failed, using local reply:', groqErr.message);
      reply = localReply(message, matched);
      provider = 'local';
    }
  }

  return {
    reply,
    provider,
    products: matched.map((p) => ({
      id: p.id,
      name: p.name,
      category: p.category,
      priceUgx: p.priceUgx,
      stock: p.stock ?? 0,
      image: p.images?.[0] || ''
    }))
  };
}
