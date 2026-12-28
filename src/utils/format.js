export const IMSTECH_WHATSAPP_DIGITS = '256755517915';
export const IMSTECH_PHONE_DISPLAY = '+256 755 517 915';
export const IMSTECH_EMAIL = 'info@imstechug.com';

export function formatUGX(amount) {
  const num = Number(amount || 0);
  return `UGX ${Math.round(num).toLocaleString('en-US')}`;
}

export function formatCompactCount(count) {
  const n = Number(count || 0);
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return String(n);
}

export function calcDiscountPercent(priceUgx, compareAtUgx) {
  const price = Number(priceUgx || 0);
  const compare = Number(compareAtUgx || 0);
  if (!compare || compare <= price) return 0;
  return Math.round(((compare - price) / compare) * 100);
}

export function generateOrderNumber() {
  const rand = Math.floor(1000 + Math.random() * 9000);
  const stamp = String(Date.now()).slice(-4);
  return `IMS-${stamp}${rand}`.slice(0, 12);
}

export function generateRepairTicketId() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `RPR-${code}`;
}

export function buildWhatsAppLink(message, phoneDigits = IMSTECH_WHATSAPP_DIGITS) {
  const digits = String(phoneDigits || IMSTECH_WHATSAPP_DIGITS).replace(/[^\d]/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function formatShortDate(value) {
  if (!value) return '—';
  const d =
    typeof value?.toDate === 'function'
      ? value.toDate()
      : value instanceof Date
        ? value
        : new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-UG', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}
