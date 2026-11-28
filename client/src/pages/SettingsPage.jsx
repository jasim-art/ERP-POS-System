import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { api } from '../services/api';
import { useAppStore } from '../store/useAppStore';
import { useAuthStore } from '../store/useAuthStore';
import { ControlPanel } from '../components/ControlPanel';

export function SettingsPage() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const { settings, setSettings, setLanguage } = useAppStore();

  const [form, setForm] = useState({
    shopNameEn: settings?.shopName?.en || 'Marina Shoes',
    shopNameAr: settings?.shopName?.ar || 'مارينا للأحذية',
    currency: settings?.currency || 'SAR',
    taxRate: settings?.taxRate ?? 15,
    defaultLanguage: settings?.defaultLanguage || 'en',
    phone: settings?.phone || '',
    addressEn: settings?.address?.en || '',
    addressAr: settings?.address?.ar || '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/settings').then(({ data }) => {
      if (data?.data) {
        const s = data.data;
        setForm({
          shopNameEn: s.shopName?.en || 'Marina Shoes',
          shopNameAr: s.shopName?.ar || 'مارينا للأحذية',
          currency: s.currency || 'SAR',
          taxRate: s.taxRate ?? 15,
          defaultLanguage: s.defaultLanguage || 'en',
          phone: s.phone || '',
          addressEn: s.address?.en || '',
          addressAr: s.address?.ar || '',
        });
      }
    });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/settings', {
        shopName: { en: form.shopNameEn, ar: form.shopNameAr },
        currency: form.currency,
        taxRate: Number(form.taxRate) || 0,
        defaultLanguage: form.defaultLanguage,
        phone: form.phone,
        address: { en: form.addressEn, ar: form.addressAr },
      });
      setSettings(data.data);
      await setLanguage(form.defaultLanguage);
      toast.success(t('settings.saved'));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error');
    } finally {
      setSaving(false);
    }
  };

  const isAdmin = user?.role === 'admin';

  return (
    <div className="max-w-3xl">
      <ControlPanel title={t('settings.title')} subtitle={t('settings.subtitle')} />

      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-[#242424] border border-slate-200 dark:border-[#414141] rounded-[6px] p-6 shadow-erp space-y-4 text-xs"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-medium mb-1">{t('settings.shopNameEn')}</label>
            <input
              type="text"
              disabled={!isAdmin}
              value={form.shopNameEn}
              onChange={(e) => setForm({ ...form, shopNameEn: e.target.value })}
              className="w-full px-3 py-2 rounded border border-slate-300 dark:border-[#414141] bg-transparent"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">{t('settings.shopNameAr')}</label>
            <input
              type="text"
              dir="rtl"
              disabled={!isAdmin}
              value={form.shopNameAr}
              onChange={(e) => setForm({ ...form, shopNameAr: e.target.value })}
              className="w-full px-3 py-2 rounded border border-slate-300 dark:border-[#414141] bg-transparent"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">{t('settings.currency')}</label>
            <select
              disabled={!isAdmin}
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value })}
              className="w-full px-3 py-2 rounded border border-slate-300 dark:border-[#414141] bg-white dark:bg-[#1D1D1D]"
            >
              <option value="SAR">SAR</option>
              <option value="AED">AED</option>
              <option value="EGP">EGP</option>
              <option value="USD">USD</option>
            </select>
          </div>
          <div>
            <label className="block font-medium mb-1">{t('settings.taxRate')}</label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="100"
              disabled={!isAdmin}
              value={form.taxRate}
              onChange={(e) => setForm({ ...form, taxRate: e.target.value })}
              className="w-full px-3 py-2 rounded border border-slate-300 dark:border-[#414141] bg-transparent"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">{t('settings.defaultLanguage')}</label>
            <select
              disabled={!isAdmin}
              value={form.defaultLanguage}
              onChange={(e) => setForm({ ...form, defaultLanguage: e.target.value })}
              className="w-full px-3 py-2 rounded border border-slate-300 dark:border-[#414141] bg-white dark:bg-[#1D1D1D]"
            >
              <option value="en">{t('common.english')}</option>
              <option value="ar">{t('common.arabic')}</option>
            </select>
          </div>
          <div>
            <label className="block font-medium mb-1">{t('settings.phone')}</label>
            <input
              type="text"
              disabled={!isAdmin}
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3 py-2 rounded border border-slate-300 dark:border-[#414141] bg-transparent"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">{t('settings.addressEn')}</label>
            <input
              type="text"
              disabled={!isAdmin}
              value={form.addressEn}
              onChange={(e) => setForm({ ...form, addressEn: e.target.value })}
              className="w-full px-3 py-2 rounded border border-slate-300 dark:border-[#414141] bg-transparent"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">{t('settings.addressAr')}</label>
            <input
              type="text"
              dir="rtl"
              disabled={!isAdmin}
              value={form.addressAr}
              onChange={(e) => setForm({ ...form, addressAr: e.target.value })}
              className="w-full px-3 py-2 rounded border border-slate-300 dark:border-[#414141] bg-transparent"
            />
          </div>
        </div>

        {isAdmin && (
          <div className="pt-3 border-t border-slate-200 dark:border-[#414141] flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded bg-[#006DC2] hover:bg-[#00569B] text-white font-semibold"
            >
              {saving ? t('common.loading') : t('common.save')}
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
