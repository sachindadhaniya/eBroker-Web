/**
 * Centralized ISO 4217 locale-aware price formatter for Next.js Web.
 * Ensures Indian lakh/crore formatting is ONLY applied to INR.
 */
export function formatGlobalPrice(amount, currencyCode = 'INR', { compact = false } = {}) {
  const num = Number(amount);
  const code = String(currencyCode || '').toUpperCase().trim();
  if (!Number.isFinite(num) || !code) return '';

  if (code === 'INR' && compact) {
    if (Math.abs(num) >= 10000000) {
      const cr = num / 10000000;
      return `₹${cr.toFixed(Math.abs(cr) >= 10 ? 1 : 2)} Cr`;
    }
    if (Math.abs(num) >= 100000) {
      const lk = num / 100000;
      return `₹${lk.toFixed(Math.abs(lk) >= 10 ? 1 : 2)} L`;
    }
  }

  const localeMap = {
    INR: 'en-IN',
    USD: 'en-US',
    GBP: 'en-GB',
    EUR: 'de-DE',
    AED: 'en-AE',
    SAR: 'ar-SA',
    SGD: 'en-SG',
    AUD: 'en-AU',
    CAD: 'en-CA',
    JPY: 'ja-JP',
  };
  const zeroDecimal = code === 'JPY';
  const locale = localeMap[code] || 'en-US';

  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: code,
      maximumFractionDigits: zeroDecimal ? 0 : (compact && Math.abs(num) >= 1000000 ? 2 : 0),
      minimumFractionDigits: 0,
      ...(compact && code !== 'INR' && Math.abs(num) >= 1000000 ? { notation: 'compact' } : {}),
    }).format(num);
  } catch {
    return `${code} ${num.toLocaleString('en-US')}`;
  }
}
