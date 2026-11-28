import { useEffect, useState } from 'react';
import { SlidersHorizontal, AlertTriangle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { api } from '../services/api';
import { useAuthStore } from '../store/useAuthStore';
import { useAppStore } from '../store/useAppStore';
import { useFormatters } from '../hooks/useFormatters';
import { ControlPanel } from '../components/ControlPanel';
import { Modal } from '../components/Modal';
import { PageSkeleton } from '../components/LoadingSkeleton';

export function InventoryPage() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const canAdjust = user?.role === 'admin' || user?.role === 'manager';
  const fetchLowStockAlerts = useAppStore((s) => s.fetchLowStockAlerts);
  const { formatNumber, formatDate, getLocalized } = useFormatters();

  const [tab, setTab] = useState('stock');
  const [search, setSearch] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [rows, setRows] = useState([]);
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);

  const [adjustRow, setAdjustRow] = useState(null);
  const [adjustForm, setAdjustForm] = useState({ type: 'in', qty: 5, reason: '' });

  const loadStock = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/inventory', {
        params: { search: search || undefined, lowStockOnly },
      });
      setRows(data.data || []);
    } finally {
      setLoading(false);
    }
  };

  const loadMovements = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/inventory/movements');
      setMovements(data.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (tab === 'stock') loadStock();
    else loadMovements();
  }, [tab, search, lowStockOnly]);

  const handleAdjustSubmit = async (e) => {
    e.preventDefault();
    if (!adjustRow) return;
    try {
      await api.post('/inventory/adjust', {
        productId: adjustRow.productId,
        size: adjustRow.size,
        color: adjustRow.color,
        type: adjustForm.type,
        qty: Number(adjustForm.qty) || 0,
        reason: adjustForm.reason,
      });
      toast.success(t('inventory.adjustedSuccess'));
      setAdjustRow(null);
      loadStock();
      fetchLowStockAlerts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error');
    }
  };

  return (
    <div>
      <ControlPanel
        title={t('inventory.title')}
        subtitle={t('inventory.subtitle')}
        searchValue={tab === 'stock' ? search : undefined}
        onSearchChange={tab === 'stock' ? setSearch : undefined}
        secondaryActions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab('stock')}
              className={`px-3 py-1.5 rounded-[4px] text-xs font-semibold ${
                tab === 'stock'
                  ? 'bg-[#006DC2] text-white'
                  : 'bg-slate-100 dark:bg-[#333] text-slate-700 dark:text-slate-300'
              }`}
            >
              {t('inventory.stockTab')}
            </button>
            <button
              type="button"
              onClick={() => setTab('movements')}
              className={`px-3 py-1.5 rounded-[4px] text-xs font-semibold ${
                tab === 'movements'
                  ? 'bg-[#006DC2] text-white'
                  : 'bg-slate-100 dark:bg-[#333] text-slate-700 dark:text-slate-300'
              }`}
            >
              {t('inventory.movementsTab')}
            </button>
          </div>
        }
        rightControls={
          tab === 'stock' && (
            <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={lowStockOnly}
                onChange={(e) => setLowStockOnly(e.target.checked)}
                className="rounded border-slate-300 text-[#006DC2]"
              />
              <span>{t('inventory.lowStockOnly')}</span>
            </label>
          )
        }
      />

      {loading ? (
        <PageSkeleton />
      ) : tab === 'stock' ? (
        <div className="bg-white dark:bg-[#242424] border border-slate-200 dark:border-[#414141] rounded-[6px] shadow-erp overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 dark:bg-[#1D1D1D] border-b border-slate-200 dark:border-[#414141]">
              <tr>
                <th className="py-3 px-4 text-start font-semibold">{t('products.title')}</th>
                <th className="py-3 px-4 text-start font-semibold">{t('products.sku')}</th>
                <th className="py-3 px-4 text-start font-semibold">{t('products.size')}</th>
                <th className="py-3 px-4 text-start font-semibold">{t('products.color')}</th>
                <th className="py-3 px-4 text-end font-semibold">{t('products.stock')}</th>
                <th className="py-3 px-4 text-start font-semibold">{t('common.status')}</th>
                {canAdjust && (
                  <th className="py-3 px-4 text-end font-semibold">{t('common.actions')}</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#333]">
              {rows.map((row) => (
                <tr key={`${row.productId}-${row.variantId}`} className="hover:bg-slate-50 dark:hover:bg-[#2C2C2C]">
                  <td className="py-3 px-4 font-medium">{getLocalized(row.name)}</td>
                  <td className="py-3 px-4 font-mono">{row.sku}</td>
                  <td className="py-3 px-4">{row.size}</td>
                  <td className="py-3 px-4">{row.color}</td>
                  <td className="py-3 px-4 text-end font-bold">{formatNumber(row.stock)}</td>
                  <td className="py-3 px-4">
                    {row.isLowStock ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-semibold">
                        <AlertTriangle className="w-3 h-3" />
                        <span>{t('inventory.lowStockBadge')}</span>
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold">
                        {t('inventory.inStockBadge')}
                      </span>
                    )}
                  </td>
                  {canAdjust && (
                    <td className="py-3 px-4 text-end">
                      <button
                        type="button"
                        onClick={() => {
                          setAdjustRow(row);
                          setAdjustForm({ type: 'in', qty: 5, reason: '' });
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#006DC2]/10 text-[#006DC2] hover:bg-[#006DC2]/20 font-semibold"
                      >
                        <SlidersHorizontal className="w-3 h-3" />
                        <span>{t('inventory.adjustStock')}</span>
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white dark:bg-[#242424] border border-slate-200 dark:border-[#414141] rounded-[6px] shadow-erp overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 dark:bg-[#1D1D1D] border-b border-slate-200 dark:border-[#414141]">
              <tr>
                <th className="py-3 px-4 text-start font-semibold">{t('common.date')}</th>
                <th className="py-3 px-4 text-start font-semibold">{t('products.title')}</th>
                <th className="py-3 px-4 text-start font-semibold">{t('products.size')} / {t('products.color')}</th>
                <th className="py-3 px-4 text-start font-semibold">{t('inventory.adjustmentType')}</th>
                <th className="py-3 px-4 text-end font-semibold">{t('inventory.quantity')}</th>
                <th className="py-3 px-4 text-end font-semibold">{t('inventory.previous')} → {t('inventory.newStock')}</th>
                <th className="py-3 px-4 text-start font-semibold">{t('inventory.reason')}</th>
                <th className="py-3 px-4 text-start font-semibold">{t('inventory.adjustedBy')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#333]">
              {movements.map((m) => (
                <tr key={m._id} className="hover:bg-slate-50 dark:hover:bg-[#2C2C2C]">
                  <td className="py-3 px-4 text-slate-500">{formatDate(m.createdAt, true)}</td>
                  <td className="py-3 px-4 font-medium">{getLocalized(m.product?.name)}</td>
                  <td className="py-3 px-4">
                    {m.variant?.size} / {m.variant?.color}
                  </td>
                  <td className="py-3 px-4 uppercase font-semibold">{m.type}</td>
                  <td className="py-3 px-4 text-end font-semibold">{formatNumber(m.qty)}</td>
                  <td className="py-3 px-4 text-end">
                    {formatNumber(m.previousStock)} → {formatNumber(m.newStock)}
                  </td>
                  <td className="py-3 px-4">{m.reason}</td>
                  <td className="py-3 px-4">{m.createdBy?.name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={Boolean(adjustRow)}
        onClose={() => setAdjustRow(null)}
        title={t('inventory.adjustStock')}
        maxWidth="max-w-md"
      >
        {adjustRow && (
          <form onSubmit={handleAdjustSubmit} className="space-y-4 text-xs">
            <div className="p-3 rounded bg-slate-50 dark:bg-[#1D1D1D]">
              <div className="font-semibold">{getLocalized(adjustRow.name)}</div>
              <div className="text-slate-500">
                {adjustRow.size} / {adjustRow.color} · {t('products.stock')}:{' '}
                {formatNumber(adjustRow.stock)}
              </div>
            </div>

            <div>
              <label className="block font-medium mb-1">{t('inventory.adjustmentType')}</label>
              <select
                value={adjustForm.type}
                onChange={(e) => setAdjustForm({ ...adjustForm, type: e.target.value })}
                className="w-full px-3 py-2 rounded border border-slate-300 dark:border-[#414141] bg-white dark:bg-[#1D1D1D]"
              >
                <option value="in">{t('inventory.stockIn')}</option>
                <option value="out">{t('inventory.stockOut')}</option>
                <option value="adjust">{t('inventory.setExact')}</option>
              </select>
            </div>

            <div>
              <label className="block font-medium mb-1">{t('inventory.quantity')}</label>
              <input
                type="number"
                min="0"
                value={adjustForm.qty}
                onChange={(e) => setAdjustForm({ ...adjustForm, qty: e.target.value })}
                className="w-full px-3 py-2 rounded border border-slate-300 dark:border-[#414141] bg-transparent"
              />
            </div>

            <div>
              <label className="block font-medium mb-1">{t('inventory.reason')}</label>
              <input
                type="text"
                value={adjustForm.reason}
                onChange={(e) => setAdjustForm({ ...adjustForm, reason: e.target.value })}
                placeholder={t('inventory.reasonPlaceholder')}
                className="w-full px-3 py-2 rounded border border-slate-300 dark:border-[#414141] bg-transparent"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAdjustRow(null)}
                className="px-4 py-2 rounded border border-slate-300 dark:border-[#414141]"
              >
                {t('common.cancel')}
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-[#006DC2] text-white font-semibold"
              >
                {t('common.save')}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
