import { Languages } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

export function LanguageSwitcher({ variant = 'light' }) {
  const { language, toggleLanguage } = useAppStore();

  const classes =
    variant === 'navbar'
      ? 'flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-white/15 hover:bg-white/25 text-white text-xs font-medium transition'
      : 'flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-[#2F2D6C] border border-[#DEE2E6] shadow-erp text-xs font-semibold transition';

  return (
    <button
      type="button"
      onClick={toggleLanguage}
      className={classes}
      title={language === 'en' ? 'التبديل إلى العربية' : 'Switch to English'}
      data-testid="language-switcher"
    >
      <Languages className="w-4 h-4" />
      <span>{language === 'en' ? 'العربية' : 'EN'}</span>
    </button>
  );
}
