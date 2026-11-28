import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, LogIn, Eye, EyeOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/useAuthStore';
import { MarinaLogo } from '../components/MarinaLogo';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { Modal } from '../components/Modal';

export function LoginPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [ssoModalOpen, setSsoModalOpen] = useState(false);
  const [dbModalOpen, setDbModalOpen] = useState(false);

  useEffect(() => {
    document.title = `${t('auth.loginBtn')} — ${t('brand.name')}`;
  }, [t, i18n.language]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const validate = () => {
    const nextErrors = {};
    if (!email.trim()) {
      nextErrors.email = t('common.required');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = t('common.invalidEmail');
    }
    if (!password) {
      nextErrors.password = t('common.required');
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      await login(email.trim(), password);
      toast.success(t('auth.loginSuccess'));
      navigate('/', { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || t('common.required');
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('ChangeMe123!');
    setErrors({});
    setSsoModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F2F6FF] flex flex-col justify-center items-center px-4 py-10 relative">
      {/* Top Language Toggle */}
      <div className="absolute top-4 end-4">
        <LanguageSwitcher />
      </div>

      <div className="w-full max-w-[468px]">
        {/* Centered Logo Above Card (matching reference site) */}
        <div className="text-center pb-4 border-b border-[#DEE2E6] mb-5">
          <MarinaLogo variant="login" />
        </div>

        {/* White Login Card */}
        <div className="bg-white rounded-[8px] p-[32px] sm:p-[45px] shadow-[0px_4px_10px_0px_rgba(0,0,0,0.03)]">
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {/* Email Field */}
            <div>
              <label htmlFor="login-email" className="sr-only">
                {t('auth.email')}
              </label>
              <div
                className={`flex items-center rounded-[8px] border bg-white ${
                  errors.email ? 'border-red-500' : 'border-[#DEE2E6] focus-within:border-[#2F2D6C]'
                }`}
              >
                <span className="ps-3.5 pe-1 text-[#2F2D6C]">
                  <Mail className="w-[18px] h-[18px]" />
                </span>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('auth.emailPlaceholder')}
                  className="w-full h-[45px] px-3 text-[16px] font-medium text-[#212529] bg-transparent rounded-[8px] focus:outline-none placeholder:text-slate-400"
                />
              </div>
              {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="login-password" className="sr-only">
                {t('auth.password')}
              </label>
              <div
                className={`flex items-center rounded-[8px] border bg-white ${
                  errors.password ? 'border-red-500' : 'border-[#DEE2E6] focus-within:border-[#2F2D6C]'
                }`}
              >
                <span className="ps-3.5 pe-1 text-[#2F2D6C]">
                  <Lock className="w-[18px] h-[18px]" />
                </span>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t('auth.passwordPlaceholder')}
                  className="w-full h-[45px] px-3 text-[16px] font-medium text-[#212529] bg-transparent rounded-[8px] focus:outline-none placeholder:text-slate-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="pe-3 text-slate-400 hover:text-[#2F2D6C]"
                  tabIndex={-1}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-600 mt-1">{errors.password}</p>}
            </div>

            {/* Primary Log in Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full h-[45px] rounded-[8px] bg-[#2F2D6C] hover:bg-[#252357] disabled:opacity-70 text-white text-[16px] font-medium transition flex items-center justify-center"
            >
              {submitting ? t('auth.loggingIn') : t('auth.loginBtn')}
            </button>

            {/* Reset Password Link */}
            <div className="flex justify-between items-center pt-1">
              <Link
                to="/reset-password"
                className="text-[12px] text-[#495057] hover:text-[#2F2D6C] hover:underline"
              >
                {t('auth.resetPassword')}
              </Link>
            </div>

            {/* Divider - or - */}
            <em className="block text-center text-[12.25px] italic text-black/70 py-1 not-italic-rtl">
              {t('auth.orDivider')}
            </em>

            {/* Secondary Login via Marina Shoes Button */}
            <button
              type="button"
              onClick={() => setSsoModalOpen(true)}
              className="w-full h-[36px] px-4 rounded-[4px] bg-white hover:bg-slate-50 border border-black/15 text-[#495057] text-[12px] font-normal flex items-center gap-2 transition"
            >
              <LogIn className="w-4 h-4 text-[#35979C]" />
              <span>{t('auth.loginViaShop')}</span>
            </button>
          </form>
        </div>

        {/* Footer Links */}
        <div className="text-center text-[12px] text-[#777777] mt-5 pt-3 border-t border-[#DEE2E6] flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setDbModalOpen(true)}
            className="hover:text-[#2F2D6C] transition"
          >
            {t('brand.manageDatabases')}
          </button>
          <span className="h-3 w-px bg-[#DEE2E6]" />
          <span>{t('brand.poweredBy')}</span>
        </div>
      </div>

      {/* Marina Shoes Workspace Sign-In Modal */}
      <Modal
        open={ssoModalOpen}
        onClose={() => setSsoModalOpen(false)}
        title={t('auth.ssoInfoTitle')}
        maxWidth="max-w-md"
      >
        <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">{t('auth.ssoInfoBody')}</p>
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => fillDemo('admin@marinashoes.com')}
            className="w-full py-2.5 px-4 rounded-md bg-[#2F2D6C] hover:bg-[#252357] text-white text-sm font-medium transition"
          >
            {t('auth.fillDemoAdmin')} (admin@marinashoes.com)
          </button>
          <button
            type="button"
            onClick={() => fillDemo('cashier@marinashoes.com')}
            className="w-full py-2.5 px-4 rounded-md border border-slate-300 dark:border-[#414141] hover:bg-slate-50 dark:hover:bg-[#333] text-slate-800 dark:text-white text-sm font-medium transition"
          >
            {t('auth.fillDemoCashier')} (cashier@marinashoes.com)
          </button>
        </div>
      </Modal>

      {/* Manage Databases Modal */}
      <Modal
        open={dbModalOpen}
        onClose={() => setDbModalOpen(false)}
        title={t('auth.databaseInfoTitle')}
        maxWidth="max-w-md"
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">{t('auth.databaseInfoBody')}</p>
      </Modal>
    </div>
  );
}
