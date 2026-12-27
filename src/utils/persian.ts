const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)] ?? d);
}

export function toEnglishDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
}

export function formatNumberFa(value: number): string {
  if (!Number.isFinite(value)) return '۰';
  return toPersianDigits(Math.round(value).toLocaleString('en-US'));
}

export function formatToman(amount: number, withSuffix = true): string {
  const rounded = Math.max(0, Math.round(amount));
  const formatted = rounded.toLocaleString('en-US');
  const fa = toPersianDigits(formatted);
  return withSuffix ? `${fa} تومان` : fa;
}

export function formatPercent(value: number): string {
  return `${toPersianDigits(Math.round(value))}٪`;
}

export function formatTimePersian(isoDate: string): string {
  try {
    const date = new Date(isoDate);
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return toPersianDigits(`${hours}:${minutes}`);
  } catch {
    return 'الان';
  }
}

export function formatShortShamsiDate(isoDate: string): string {
  try {
    const date = new Date(isoDate);
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date);
  } catch {
    return '۱۴۰۵/۱۰/۰۶';
  }
}

export function normalizeIranPhone(raw: string): string {
  const english = toEnglishDigits(raw).replace(/[^\d]/g, '');
  if (english.startsWith('98') && english.length === 12) {
    return '0' + english.slice(2);
  }
  return english;
}

export function isValidIranMobile(raw: string): boolean {
  const normalized = normalizeIranPhone(raw);
  return /^09\d{9}$/.test(normalized);
}

export function calcDiscountPercent(price: number, originalPrice?: number): number {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function slugifyPersian(input: string): string {
  return toEnglishDigits(input)
    .trim()
    .toLowerCase()
    .replace(/[\u200c\s_]+/g, '-')
    .replace(/[^a-z0-9\u0600-\u06FF-]+/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}
