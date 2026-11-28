import { useTranslation } from 'react-i18next';
import { useAppStore } from '../store/useAppStore';

export function useFormatters() {
  const { i18n } = useTranslation();
  const settings = useAppStore((s) => s.settings);
  const lang = i18n.language === 'ar' ? 'ar' : 'en';
  const locale = lang === 'ar' ? 'ar-SA' : 'en-US';
  const currency = settings?.currency || 'SAR';

  const getLocalized = (obj, fallback = '') => {
    if (!obj) return fallback;
    if (typeof obj === 'string') return obj;
    return obj[lang] || obj.en || obj.ar || fallback;
  };

  const formatMoney = (amount) => {
    const value = Number(amount) || 0;
    try {
      return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(value);
    } catch {
      return `${value.toFixed(2)} ${currency}`;
    }
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat(locale).format(Number(num) || 0);
  };

  const formatDate = (dateVal, withTime = false) => {
    if (!dateVal) return '-';
    const d = new Date(dateVal);
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
    }).format(d);
  };

  return { lang, currency, getLocalized, formatMoney, formatNumber, formatDate };
}
