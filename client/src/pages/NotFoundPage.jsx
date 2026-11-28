import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MarinaLogo } from '../components/MarinaLogo';

export function NotFoundPage() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-[#F2F6FF] flex flex-col items-center justify-center p-6 text-center">
      <MarinaLogo variant="login" />
      <div className="mt-8 bg-white rounded-[8px] p-10 max-w-md w-full shadow-erp">
        <div className="text-5xl font-bold text-[#2F2D6C]">{t('notFound.code')}</div>
        <h1 className="text-xl font-semibold text-slate-900 mt-3">{t('notFound.title')}</h1>
        <p className="text-sm text-slate-500 mt-2 mb-6">{t('notFound.description')}</p>
        <Link
          to="/"
          className="inline-block px-5 py-2.5 rounded-[8px] bg-[#2F2D6C] hover:bg-[#252357] text-white text-sm font-medium transition"
        >
          {t('common.backToDashboard')}
        </Link>
      </div>
    </div>
  );
}
