import { create } from 'zustand';
import i18n from '../locales/i18n';
import { api } from '../services/api';

const initialLang = localStorage.getItem('marina_lang') || 'en';
const initialDark = localStorage.getItem('marina_dark_mode') === 'true';

function applyDocumentDirection(lang) {
  const isAr = lang === 'ar';
  document.documentElement.lang = isAr ? 'ar' : 'en';
  document.documentElement.dir = isAr ? 'rtl' : 'ltr';
}

function applyDarkMode(dark) {
  document.documentElement.classList.toggle('dark', dark);
}

applyDocumentDirection(initialLang);
applyDarkMode(initialDark);

export const useAppStore = create((set, get) => ({
  language: initialLang,
  darkMode: initialDark,
  sidebarCollapsed: false,
  appGridOpen: false,
  settings: {
    shopName: { en: 'Marina Shoes', ar: 'مارينا للأحذية' },
    currency: 'SAR',
    taxRate: 15,
    defaultLanguage: 'en',
    phone: '+966 55 412 8890',
    address: {
      en: 'Marina Boulevard, Shop 12, Riyadh',
      ar: 'بوليفارد مارينا، متجر ١٢، الرياض',
    },
  },
  lowStockAlerts: [],

  setLanguage: async (lang) => {
    const safeLang = lang === 'ar' ? 'ar' : 'en';
    localStorage.setItem('marina_lang', safeLang);
    applyDocumentDirection(safeLang);
    await i18n.changeLanguage(safeLang);
    set({ language: safeLang });
    if (localStorage.getItem('marina_token')) {
      api.patch('/auth/me/language', { preferredLanguage: safeLang }).catch(() => {});
    }
  },

  toggleLanguage: () => {
    const next = get().language === 'en' ? 'ar' : 'en';
    return get().setLanguage(next);
  },

  toggleDarkMode: () => {
    const next = !get().darkMode;
    localStorage.setItem('marina_dark_mode', String(next));
    applyDarkMode(next);
    set({ darkMode: next });
  },

  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setAppGridOpen: (open) => set({ appGridOpen: open }),

  fetchSettings: async () => {
    try {
      const { data } = await api.get('/settings');
      if (data?.data) set({ settings: data.data });
    } catch {
      // Keep default Marina Shoes settings
    }
  },

  setSettings: (settings) => set({ settings }),

  fetchLowStockAlerts: async () => {
    if (!localStorage.getItem('marina_token')) return;
    try {
      const { data } = await api.get('/reports/low-stock');
      set({ lowStockAlerts: data?.data || [] });
    } catch {
      // Ignore
    }
  },
}));
