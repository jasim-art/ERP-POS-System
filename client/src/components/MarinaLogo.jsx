import { useTranslation } from 'react-i18next';
import { useAppStore } from '../store/useAppStore';

export function MarinaLogo({ variant = 'login', compact = false }) {
  const { t, i18n } = useTranslation();
  const settings = useAppStore((s) => s.settings);
  const lang = i18n.language === 'ar' ? 'ar' : 'en';
  const shopName = settings?.shopName?.[lang] || t('brand.name');

  if (variant === 'navbar') {
    return (
      <div className="flex items-center gap-2.5 select-none">
        <svg
          width="32"
          height="32"
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <polygon points="32,6 40,14 32,22 24,14" fill="#FFFFFF" />
          <polygon points="21,17 29,25 21,33 13,25" fill="#FFFFFF" fillOpacity="0.9" />
          <polygon points="43,17 51,25 43,33 35,25" fill="#FFFFFF" fillOpacity="0.9" />
          <polygon points="10,28 18,36 10,44 2,36" fill="#FFFFFF" fillOpacity="0.78" />
          <polygon points="32,28 40,36 32,44 24,36" fill="#FFFFFF" />
          <polygon points="54,28 62,36 54,44 46,36" fill="#FFFFFF" fillOpacity="0.78" />
          <path d="M14 50H50L54 56H10L14 50Z" fill="#FFFFFF" fillOpacity="0.95" />
        </svg>
        {!compact && (
          <span className="font-bold tracking-wide text-white text-base whitespace-nowrap">
            {shopName}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center text-center select-none">
      <svg
        width="78"
        height="72"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="mb-2"
        aria-hidden="true"
      >
        <polygon points="32,6 40,14 32,22 24,14" fill="#2F2D6C" />
        <polygon points="21,17 29,25 21,33 13,25" fill="#2F2D6C" fillOpacity="0.9" />
        <polygon points="43,17 51,25 43,33 35,25" fill="#2F2D6C" fillOpacity="0.9" />
        <polygon points="10,28 18,36 10,44 2,36" fill="#2F2D6C" fillOpacity="0.75" />
        <polygon points="32,28 40,36 32,44 24,36" fill="#006DC2" />
        <polygon points="54,28 62,36 54,44 46,36" fill="#2F2D6C" fillOpacity="0.75" />
        <path d="M14 50H50L54 56H10L14 50Z" fill="#2F2D6C" />
      </svg>
      <div className="text-[22px] font-bold tracking-[0.14em] text-[#2F2D6C] uppercase leading-tight">
        {shopName}
      </div>
      <div className="text-[10px] font-semibold tracking-[0.22em] text-[#495057] mt-1 uppercase">
        {t('brand.tagline')}
      </div>
    </div>
  );
}
