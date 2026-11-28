import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { api } from '../services/api';
import { MarinaLogo } from '../components/MarinaLogo';
import { LanguageSwitcher } from '../components/LanguageSwitcher';

export function ResetPasswordPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [previewToken, setPreviewToken] = useState('');

  useEffect(() => {
    document.title = `${t('auth.resetPassword')} — ${t('brand.name')}`;
  }, [t, i18n.language]);

  const handleRequestReset = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error(t('common.required'));
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email: email.trim() });
      toast.success(data.message);
      if (data.previewResetToken) {
        setPreviewToken(data.previewResetToken);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.required'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmReset = async (e) => {
    e.preventDefault();
    if (password.length < 6) {
      toast.error(t('common.passwordMin'));
      return;
    }
    if (password !== confirmPassword) {
      toast.error(t('auth.passwordMismatch'));
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/reset-password', { token, password });
      toast.success(data.message);
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.required'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F2F6FF] flex flex-col justify-center items-center px-4 py-10 relative">
      <div className="absolute top-4 end-4">
        <LanguageSwitcher />
      </div>

      <div className="w-full max-w-[468px]">
        <div className="text-center pb-4 border-b border-[#DEE2E6] mb-5">
          <MarinaLogo variant="login" />
        </div>

        <div className="bg-white rounded-[8px] p-[32px] sm:p-[45px] shadow-[0px_4px_10px_0px_rgba(0,0,0,0.03)]">
          <h2 className="text-lg font-bold text-[#2F2D6C] mb-1">
            {token ? t('auth.resetTitle') : t('auth.forgotTitle')}
          </h2>
          <p className="text-xs text-[#495057] mb-5">
            {token ? t('auth.resetSubtitle') : t('auth.forgotSubtitle')}
          </p>

          {!token ? (
            <form onSubmit={handleRequestReset} className="space-y-4">
              <div className="flex items-center rounded-[8px] border border-[#DEE2E6] focus-within:border-[#2F2D6C] bg-white">
                <span className="ps-3.5 pe-1 text-[#2F2D6C]">
                  <Mail className="w-[18px] h-[18px]" />
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('auth.emailPlaceholder')}
                  className="w-full h-[45px] px-3 text-[16px] font-medium text-[#212529] bg-transparent rounded-[8px] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-[45px] rounded-[8px] bg-[#2F2D6C] hover:bg-[#252357] text-white text-[15px] font-medium transition"
              >
                {submitting ? t('common.loading') : t('auth.sendResetLink')}
              </button>

              {previewToken && (
                <div className="p-3 rounded-md bg-[#F2F6FF] border border-[#006DC2]/30 text-xs space-y-2">
                  <p className="text-[#2F2D6C] font-medium">{t('auth.resetTokenPreview')}</p>
                  <Link
                    to={`/reset-password/${previewToken}`}
                    className="inline-block px-3 py-1.5 rounded bg-[#006DC2] text-white font-medium"
                  >
                    {t('auth.continueReset')}
                  </Link>
                </div>
              )}
            </form>
          ) : (
            <form onSubmit={handleConfirmReset} className="space-y-4">
              <div className="flex items-center rounded-[8px] border border-[#DEE2E6] focus-within:border-[#2F2D6C] bg-white">
                <span className="ps-3.5 pe-1 text-[#2F2D6C]">
                  <Lock className="w-[18px] h-[18px]" />
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t('auth.newPassword')}
                  className="w-full h-[45px] px-3 text-[16px] font-medium text-[#212529] bg-transparent rounded-[8px] focus:outline-none"
                />
              </div>

              <div className="flex items-center rounded-[8px] border border-[#DEE2E6] focus-within:border-[#2F2D6C] bg-white">
                <span className="ps-3.5 pe-1 text-[#2F2D6C]">
                  <Lock className="w-[18px] h-[18px]" />
                </span>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder={t('auth.confirmPassword')}
                  className="w-full h-[45px] px-3 text-[16px] font-medium text-[#212529] bg-transparent rounded-[8px] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-[45px] rounded-[8px] bg-[#2F2D6C] hover:bg-[#252357] text-white text-[15px] font-medium transition"
              >
                {submitting ? t('common.loading') : t('auth.updatePassword')}
              </button>
            </form>
          )}

          <div className="mt-5 pt-3 border-t border-slate-100">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs text-[#495057] hover:text-[#2F2D6C]"
            >
              <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
              <span>{t('auth.backToLogin')}</span>
            </Link>
          </div>
        </div>

        <div className="text-center text-[12px] text-[#777777] mt-5 pt-3 border-t border-[#DEE2E6]">
          {t('brand.poweredBy')}
        </div>
      </div>
    </div>
  );
}
