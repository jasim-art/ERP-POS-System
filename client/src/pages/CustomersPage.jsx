import { useEffect, useState } from 'react';
import { Pencil, Trash2, History } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { api } from '../services/api';
import { useAuthStore } from '../store/useAuthStore';
import { useFormatters } from '../hooks/useFormatters';
import { ControlPanel } from '../components/ControlPanel';
import { Modal } from '../components/Modal';
import { PageSkeleton } from '../components/LoadingSkeleton';

export function CustomersPage() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const canDelete = user?.role === 'admin' || user?.role === 'manager';
  const { formatMoney, formatDate } = useFormatters();

  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '' });

  const [detailsModal, setDetailsModal] = useState(null);

  const loadCustomers = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/customers', {
        params: { search: search || undefined, limit: 50 },
      });
      setCustomers(data.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, [search]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ name: '', phone: '', email: '', address: '' });
    setModalOpen(true);
  };

  const openEdit = (c) => {
    setEditingId(c._id);
    setForm({ name: c.name, phone: c.phone, email: c.email || '', address: c.address || '' });
    setModalOpen(true);
  };

  const openDetails = async (c) => {
    const { data } = await api.get(`/customers/${c._id}`);
    setDetailsModal({ customer: data.data, orders: data.orders || [] });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) {
      toast.error(t('common.required'));
      return;
    }
    try {
      if (editingId) {
        await api.put(`/customers/${editingId}`, form);
      } else {
        await api.post('/customers', form);
      }
      toast.success(t('customers.saved'));
      setModalOpen(false);
      loadCustomers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t('common.confirmDelete'))) return;
    try {
      await api.delete(`/customers/${id}`);
      toast.success(t('customers.deleted'));
      loadCustomers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error');
    }
  };

  return (
    <div>
      <ControlPanel
        title={t('customers.title')}
        subtitle={t('customers.subtitle')}
        searchValue={search}
        onSearchChange={setSearch}
        primaryAction={{ label: t('customers.addCustomer'), onClick: openCreate }}
      />

      {loading ? (
        <PageSkeleton />
      ) : (
        <div className="bg-white dark:bg-[#242424] border border-slate-200 dark:border-[#414141] rounded-[6px] shadow-erp overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 dark:bg-[#1D1D1D] border-b border-slate-200 dark:border-[#414141]">
              <tr>
                <th className="py-3 px-4 text-start font-semibold">{t('customers.name')}</th>
                <th className="py-3 px-4 text-start font-semibold">{t('customers.phone')}</th>
                <th className="py-3 px-4 text-start font-semibold">{t('customers.email')}</th>
                <th className="py-3 px-4 text-start font-semibold">{t('customers.address')}</th>
                <th className="py-3 px-4 text-end font-semibold">{t('common.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#333]">
              {customers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    {t('common.noData')}
                  </td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-50 dark:hover:bg-[#2C2C2C]">
                    <td className="py-3 px-4 font-semibold">{c.name}</td>
                    <td className="py-3 px-4">{c.phone}</td>
                    <td className="py-3 px-4 text-slate-500">{c.email || '-'}</td>
                    <td className="py-3 px-4 text-slate-500">{c.address || '-'}</td>
                    <td className="py-3 px-4 text-end">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openDetails(c)}
                          className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-[#333] text-[#35979C]"
                          title={t('customers.purchaseHistory')}
                        >
                          <History className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(c)}
                          className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-[#333] text-[#006DC2]"
                          title={t('common.edit')}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => handleDelete(c._id)}
                            className="p-1.5 rounded hover:bg-red-50 text-red-600"
                            title={t('common.delete')}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Customer Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? t('customers.editCustomer') : t('customers.addCustomer')}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSave} className="space-y-3 text-xs">
          <div>
            <label className="block font-medium mb-1">{t('customers.name')} *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 rounded border border-slate-300 dark:border-[#414141] bg-transparent"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">{t('customers.phone')} *</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3 py-2 rounded border border-slate-300 dark:border-[#414141] bg-transparent"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">{t('customers.email')}</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 py-2 rounded border border-slate-300 dark:border-[#414141] bg-transparent"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">{t('customers.address')}</label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3 py-2 rounded border border-slate-300 dark:border-[#414141] bg-transparent"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded border border-slate-300 dark:border-[#414141]"
            >
              {t('common.cancel')}
            </button>
            <button type="submit" className="px-4 py-2 rounded bg-[#006DC2] text-white font-semibold">
              {t('common.save')}
            </button>
          </div>
        </form>
      </Modal>

      {/* Customer Purchase History Modal */}
      <Modal
        open={Boolean(detailsModal)}
        onClose={() => setDetailsModal(null)}
        title={`${detailsModal?.customer?.name || ''} — ${t('customers.purchaseHistory')}`}
        maxWidth="max-w-2xl"
      >
        {detailsModal && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-2 p-3 rounded bg-slate-50 dark:bg-[#1D1D1D]">
              <div>
                <span className="text-slate-500">{t('customers.phone')}: </span>
                <span className="font-medium">{detailsModal.customer.phone}</span>
              </div>
              <div>
                <span className="text-slate-500">{t('customers.email')}: </span>
                <span className="font-medium">{detailsModal.customer.email || '-'}</span>
              </div>
            </div>

            {detailsModal.orders.length === 0 ? (
              <p className="text-center py-6 text-slate-400">{t('customers.noOrdersYet')}</p>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-[#414141] text-slate-500">
                    <th className="py-2 text-start">{t('invoices.orderNumber')}</th>
                    <th className="py-2 text-start">{t('common.date')}</th>
                    <th className="py-2 text-start">{t('common.status')}</th>
                    <th className="py-2 text-end">{t('invoices.total')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#333]">
                  {detailsModal.orders.map((ord) => (
                    <tr key={ord._id}>
                      <td className="py-2 font-medium text-[#006DC2]">{ord.orderNumber}</td>
                      <td className="py-2">{formatDate(ord.createdAt, true)}</td>
                      <td className="py-2">{t(`invoices.statuses.${ord.status}`)}</td>
                      <td className="py-2 text-end font-semibold">{formatMoney(ord.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
