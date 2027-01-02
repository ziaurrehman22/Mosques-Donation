export function formatPKR(amount) {
  return `Rs. ${(Number(amount) || 0).toLocaleString('en-PK')}`;
}

export function formatCompactPKR(amount) {
  const n = Number(amount) || 0;
  if (n >= 1000000) return `Rs. ${(n / 1000000).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 1000) return `Rs. ${(n / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  return formatPKR(n);
}

export function calculateProgress(collected, target) {
  const tgt = Number(target) || 0;
  if (tgt <= 0) return 0;
  return Math.min(100, Math.round(((Number(collected) || 0) / tgt) * 100));
}

export function calculateRemaining(collected, target) {
  return Math.max(0, (Number(target) || 0) - (Number(collected) || 0));
}

export function formatDate(isoDate) {
  if (!isoDate) return '—';
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function generateId(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function isDonationConfirmed(status) {
  return status === 'Confirmed' || status === 'Approved';
}

export function buildWhatsAppUrl(phone, message = '') {
  let digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '';
  // Normalize Pakistani local numbers (03xx...) to international (923xx...)
  if (digits.startsWith('0') && digits.length === 11) {
    digits = `92${digits.slice(1)}`;
  }
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${digits}${encoded ? `?text=${encoded}` : ''}`;
}
