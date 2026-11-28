import { useEffect, useState } from 'react';
import { Download, Eye } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { api } from '../services/api';
import { useAuthStore } from '../store/useAuthStore';
import { useFormatters } from '../hooks/useFormatters';
import { ControlPanel } from '../components/ControlPanel';
import { Modal } from '../components/Modal';
import { PageSkeleton } from '../components/LoadingSkeleton';

export function InvoicesPage() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const canUpdateStatus = user?.role === 'admin' || user?.role === 'manager';
  const { formatMoney, formatNumber, formatDate, getLocalized } = useFormatters();

  const [tab, setTab] = useState('invoices');
  const [search, setSearch] = useState('');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const [fromDate, setFromDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().slice(0, 10);
  });
  const [toDate, setToDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [report, setReport] = useState(null);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/orders', {
        params: { search: search || undefined, limit: 50 },
      });
      setOrders(data.data || []);
    } finally {
      setLoading(false);
    }
  };

  const loadReport = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/reports/sales', {
        params: { from: fromDate, to: toDate },
      });
      setReport(data.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (tab === 'invoices') loadOrders();
    else loadReport();
  }, [tab, search]);

  const handleDownloadPdf = async (order) => {
    const res = await api.get(`/orders/${order._id}/invoice`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(res.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = `invoice-${order.orderNumber}.pdf`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleStatusChange = async (orderId, status) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { status });
      toast.success(t('invoices.statusUpdated'));
      loadOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error');
    }
  };

  const avgOrderValue =
    report && report.totalOrders > 0 ? report.periodRevenue / report.totalOrders : 0;

  return (
    <div>
      <ControlPanel
        title={t('invoices.title')}
        subtitle={t('invoices.subtitle')}
        searchValue={tab === 'invoices' ? search : undefined}
        onSearchChange={tab === 'invoices' ? setSearch : undefined}
        secondaryActions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab('invoices')}
              className={`px-3 py-1.5 rounded-[4px] text-xs font-semibold ${
                tab === 'invoices'
                  ? 'bg-[#006DC2] text-white'
                  : 'bg-slate-100 dark:bg-[#333] text-slate-700 dark:text-slate-300'
              }`}
            >
              {t('invoices.invoicesTab')}
            </button>
            <button
              type="button"
              onClick={() => setTab('reports')}
              className={`px-3 py-1.5 rounded-[4px] text-xs font-semibold ${
                tab === 'reports'
                  ? 'bg-[#006DC2] text-white'
                  : 'bg-slate-100 dark:bg-[#333] text-slate-700 dark:text-slate-300'
              }`}
            >
              {t('invoices.reportsTab')}
            </button>
          </div>
        }
      />

      {loading ? (
        <PageSkeleton />
      ) : tab === 'invoices' ? (
        <div className="bg-white dark:bg-[#242424] border border-slate-200 dark:border-[#414141] rounded-[6px] shadow-erp overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 dark:bg-[#1D1D1D] border-b border-slate-200 dark:border-[#414141]">
              <tr>
                <th className="py-3 px-4 text-start font-semibold">{t('invoices.orderNumber')}</th>
                <th className="py-3 px-4 text-start font-semibold">{t('invoices.customer')}</th>
                <th className="py-3 px-4 text-start font-semibold">{t('common.date')}</th>
                <th className="py-3 px-4 text-start font-semibold">{t('invoices.payment')}</th>
                <th className="py-3 px-4 text-start font-semibold">{t('common.status')}</th>
                <th className="py-3 px-4 text-end font-semibold">{t('invoices.total')}</th>
                <th className="py-3 px-4 text-end font-semibold">{t('common.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#333]">
              {orders.map((ord) => (
                <tr key={ord._id} className="hover:bg-slate-50 dark:hover:bg-[#2C2C2C]">
                  <td className="py-3 px-4 font-semibold text-[#006DC2]">{ord.orderNumber}</td>
                  <td className="py-3 px-4">{ord.customer?.name || t('pos.walkInCustomer')}</td>
                  <td className="py-3 px-4 text-slate-500">{formatDate(ord.createdAt, true)}</td>
                  <td className="py-3 px-4">{t(`pos.${ord.paymentMethod}`)}</td>
                  <td className="py-3 px-4">
                    {canUpdateStatus ? (
                      <select
                        value={ord.status}
                        onChange={(e) => handleStatusChange(ord._id, e.target.value)}
                        className="px-2 py-1 rounded border border-slate-300 dark:border-[#414141] bg-white dark:bg-[#1D1D1D]"
                      >
                        {['completed', 'pending', 'cancelled', 'refunded'].map((s) => (
                          <option key={s} value={s}>
                            {t(`invoices.statuses.${s}`)}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span>{t(`invoices.statuses.${ord.status}`)}</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-end font-bold">{formatMoney(ord.total)}</td>
                  <td className="py-3 px-4 text-end">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(ord)}
                        className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-[#333] text-slate-600 dark:text-slate-300"
                        title={t('common.viewDetails')}
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadPdf(ord)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#006DC2] text-white font-semibold"
                      >
                        <Download className="w-3 h-3" />
                        <span>PDF</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-white dark:bg-[#242424] border border-slate-200 dark:border-[#414141] rounded-[6px] p-4 shadow-erp flex flex-wrap items-end gap-3 text-xs">
            <div>
              <label className="block font-medium mb-1">{t('invoices.fromDate')}</label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="px-3 py-1.5 rounded border border-slate-300 dark:border-[#414141] bg-transparent"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">{t('invoices.toDate')}</label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="px-3 py-1.5 rounded border border-slate-300 dark:border-[#414141] bg-transparent"
              />
            </div>
            <button
              type="button"
              onClick={loadReport}
              className="px-4 py-2 rounded bg-[#006DC2] text-white font-semibold"
            >
              {t('invoices.applyFilter')}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-[#242424] border border-slate-200 dark:border-[#414141] rounded-[6px] p-4 shadow-erp">
              <div className="text-xs text-slate-500">{t('invoices.periodRevenue')}</div>
              <div className="text-xl font-bold text-[#006DC2] mt-1">
                {formatMoney(report?.periodRevenue || 0)}
              </div>
            </div>
            <div className="bg-white dark:bg-[#242424] border border-slate-200 dark:border-[#414141] rounded-[6px] p-4 shadow-erp">
              <div className="text-xs text-slate-500">{t('invoices.totalOrders')}</div>
              <div className="text-xl font-bold mt-1">
                {formatNumber(report?.totalOrders || 0)}
              </div>
            </div>
            <div className="bg-white dark:bg-[#242424] border border-slate-200 dark:border-[#414141] rounded-[6px] p-4 shadow-erp">
              <div className="text-xs text-slate-500">{t('invoices.avgOrderValue')}</div>
              <div className="text-xl font-bold text-[#35979C] mt-1">
                {formatMoney(avgOrderValue)}
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#242424] border border-slate-200 dark:border-[#414141] rounded-[6px] p-4 shadow-erp h-80" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={report?.dailySeries || []}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="sales" fill="#006DC2" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Invoice Details Modal */}
      <Modal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder ? `${t('invoices.orderNumber')} ${selectedOrder.orderNumber}` : ''}
      >
        {selectedOrder && (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-2 p-3 rounded bg-slate-50 dark:bg-[#1D1D1D]">
              <div>
                <span className="text-slate-500">{t('invoices.customer')}: </span>
                <span className="font-semibold">
                  {selectedOrder.customer?.name || t('pos.walkInCustomer')}
                </span>
              </div>
              <div>
                <span className="text-slate-500">{t('common.date')}: </span>
                <span>{formatDate(selectedOrder.createdAt, true)}</span>
              </div>
            </div>
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200 dark:border-[#414141]">
                  <th className="py-2 text-start">{t('products.title')}</th>
                  <th className="py-2 text-start">{t('products.size')} / {t('products.color')}</th>
                  <th className="py-2 text-end">{t('inventory.quantity')}</th>
                  <th className="py-2 text-end">{t('invoices.total')}</th>
                </tr>
              </thead>
              <tbody>
                {selectedOrder.items.map((item, i) => (
                  <tr key={i} className="border-b border-slate-100 dark:border-[#333]">
                    <td className="py-2 font-medium">{getLocalized(item.productName)}</td>
                    <td className="py-2">
                      {item.size} / {item.color}
                    </td>
                    <td className="py-2 text-end">{formatNumber(item.qty)}</td>
                    <td className="py-2 text-end">{formatMoney(item.qty * item.price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex justify-end font-bold text-sm pt-2">
              {t('pos.total')}: {formatMoney(selectedOrder.total)}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
