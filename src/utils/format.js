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
  const yy = String(new Date().getFullYear()).slice(-2);
  const six = String(Math.floor(100000 + Math.random() * 900000));
  return `IMS-${yy}-${six}`;
}

export function downloadCsv(filename, headers, rows) {
  const escape = (val) => {
    const str = String(val ?? '');
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const lines = [
    headers.map(escape).join(','),
    ...rows.map((r) => r.map(escape).join(','))
  ];
  const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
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
