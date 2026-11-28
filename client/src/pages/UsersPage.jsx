import { useEffect, useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { api } from '../services/api';
import { ControlPanel } from '../components/ControlPanel';
import { Modal } from '../components/Modal';
import { PageSkeleton } from '../components/LoadingSkeleton';

export function UsersPage() {
  const { t } = useTranslation();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'cashier',
    preferredLanguage: 'en',
    isActive: true,
  });

  const loadUsers = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/users');
      setUsers(data.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      name: '',
      email: '',
      password: '',
      role: 'cashier',
      preferredLanguage: 'en',
      isActive: true,
    });
    setModalOpen(true);
  };

  const openEdit = (u) => {
    setEditingId(u._id);
    setForm({
      name: u.name,
      email: u.email,
      password: '',
      role: u.role,
      preferredLanguage: u.preferredLanguage || 'en',
      isActive: u.isActive,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form };
      if (editingId && !payload.password) delete payload.password;

      if (editingId) {
        await api.put(`/users/${editingId}`, payload);
      } else {
        await api.post('/users', payload);
      }
      toast.success(t('users.saved'));
      setModalOpen(false);
      loadUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.required'));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t('common.confirmDelete'))) return;
    try {
      await api.delete(`/users/${id}`);
      toast.success(t('users.deleted'));
      loadUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error');
    }
  };

  return (
    <div>
      <ControlPanel
        title={t('users.title')}
        subtitle={t('users.subtitle')}
        primaryAction={{ label: t('users.addUser'), onClick: openCreate }}
      />

      {loading ? (
        <PageSkeleton />
      ) : (
        <div className="bg-white dark:bg-[#242424] border border-slate-200 dark:border-[#414141] rounded-[6px] shadow-erp overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 dark:bg-[#1D1D1D] border-b border-slate-200 dark:border-[#414141]">
              <tr>
                <th className="py-3 px-4 text-start font-semibold">{t('users.name')}</th>
                <th className="py-3 px-4 text-start font-semibold">{t('users.email')}</th>
                <th className="py-3 px-4 text-start font-semibold">{t('users.role')}</th>
                <th className="py-3 px-4 text-start font-semibold">{t('users.preferredLanguage')}</th>
                <th className="py-3 px-4 text-start font-semibold">{t('common.status')}</th>
                <th className="py-3 px-4 text-end font-semibold">{t('common.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#333]">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-slate-50 dark:hover:bg-[#2C2C2C]">
                  <td className="py-3 px-4 font-semibold">{u.name}</td>
                  <td className="py-3 px-4">{u.email}</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded bg-[#006DC2]/10 text-[#006DC2] font-semibold">
                      {t(`users.roles.${u.role}`)}
                    </span>
                  </td>
                  <td className="py-3 px-4 uppercase">{u.preferredLanguage}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded font-semibold ${
                        u.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {u.isActive ? t('common.active') : t('common.inactive')}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-end">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(u)}
                        className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-[#333] text-[#006DC2]"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(u._id)}
                        className="p-1.5 rounded hover:bg-red-50 text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? t('users.editUser') : t('users.addUser')}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSave} className="space-y-3 text-xs">
          <div>
            <label className="block font-medium mb-1">{t('users.name')} *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 rounded border border-slate-300 dark:border-[#414141] bg-transparent"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">{t('users.email')} *</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 py-2 rounded border border-slate-300 dark:border-[#414141] bg-transparent"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">
              {editingId ? t('users.passwordOptional') : `${t('users.password')} *`}
            </label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full px-3 py-2 rounded border border-slate-300 dark:border-[#414141] bg-transparent"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium mb-1">{t('users.role')}</label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="w-full px-3 py-2 rounded border border-slate-300 dark:border-[#414141] bg-white dark:bg-[#1D1D1D]"
              >
                <option value="admin">{t('users.roles.admin')}</option>
                <option value="manager">{t('users.roles.manager')}</option>
                <option value="cashier">{t('users.roles.cashier')}</option>
              </select>
            </div>
            <div>
              <label className="block font-medium mb-1">{t('users.preferredLanguage')}</label>
              <select
                value={form.preferredLanguage}
                onChange={(e) => setForm({ ...form, preferredLanguage: e.target.value })}
                className="w-full px-3 py-2 rounded border border-slate-300 dark:border-[#414141] bg-white dark:bg-[#1D1D1D]"
              >
                <option value="en">{t('common.english')}</option>
                <option value="ar">{t('common.arabic')}</option>
              </select>
            </div>
          </div>
          <label className="inline-flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            />
            <span>{t('common.active')}</span>
          </label>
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
    </div>
  );
}
