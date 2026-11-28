import { useEffect, useState, useRef } from 'react';
import {
  LayoutGrid,
  List,
  Pencil,
  Trash2,
  Download,
  Upload,
  Plus,
  X,
  Footprints,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { api, resolveAssetUrl } from '../services/api';
import { useAuthStore } from '../store/useAuthStore';
import { useFormatters } from '../hooks/useFormatters';
import { ControlPanel } from '../components/ControlPanel';
import { Modal } from '../components/Modal';
import { PageSkeleton } from '../components/LoadingSkeleton';

const EMPTY_FORM = {
  nameEn: '',
  nameAr: '',
  descEn: '',
  descAr: '',
  brand: '',
  category: '',
  sku: '',
  barcode: '',
  price: '',
  cost: '',
  variants: [{ size: '42', color: 'Black', stock: 10 }],
  existingImages: [],
};

export function ProductsPage() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const canEdit = user?.role === 'admin' || user?.role === 'manager';
  const { formatMoney, formatNumber, getLocalized } = useFormatters();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('table');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalPages: 1, total: 0 });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFiles, setImageFiles] = useState([]);
  const [saving, setSaving] = useState(false);
  const csvInputRef = useRef(null);

  const loadCategories = async () => {
    const { data } = await api.get('/categories');
    setCategories(data.data || []);
  };

  const loadProducts = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/products', {
        params: {
          page,
          limit: viewMode === 'grid' ? 12 : 10,
          search: search || undefined,
          category: categoryFilter || undefined,
        },
      });
      setProducts(data.data || []);
      setPagination(data.pagination || { totalPages: 1, total: 0 });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    loadProducts();
  }, [page, search, categoryFilter, viewMode]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      category: categories[0]?._id || '',
    });
    setImageFiles([]);
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p._id);
    setForm({
      nameEn: p.name?.en || '',
      nameAr: p.name?.ar || '',
      descEn: p.description?.en || '',
      descAr: p.description?.ar || '',
      brand: p.brand || '',
      category: p.category?._id || p.category || '',
      sku: p.sku || '',
      barcode: p.barcode || '',
      price: String(p.price ?? ''),
      cost: String(p.cost ?? ''),
      variants: p.variants?.length ? p.variants.map((v) => ({ ...v })) : [{ size: '42', color: 'Black', stock: 0 }],
      existingImages: p.images || [],
    });
    setImageFiles([]);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.nameEn || !form.nameAr || !form.sku || !form.brand || !form.category) {
      toast.error(t('common.required'));
      return;
    }

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('name', JSON.stringify({ en: form.nameEn, ar: form.nameAr }));
      fd.append('description', JSON.stringify({ en: form.descEn, ar: form.descAr }));
      fd.append('brand', form.brand);
      fd.append('category', form.category);
      fd.append('sku', form.sku);
      fd.append('barcode', form.barcode);
      fd.append('price', Number(form.price) || 0);
      fd.append('cost', Number(form.cost) || 0);
      fd.append(
        'variants',
        JSON.stringify(
          form.variants.map((v) => ({
            size: String(v.size).trim(),
            color: String(v.color).trim(),
            stock: Math.max(0, Number(v.stock) || 0),
          }))
        )
      );
      fd.append('existingImages', JSON.stringify(form.existingImages));
      for (const file of imageFiles) {
        fd.append('images', file);
      }

      if (editingId) {
        await api.put(`/products/${editingId}`, fd);
      } else {
        await api.post('/products', fd);
      }
      toast.success(t('products.saved'));
      setModalOpen(false);
      loadProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.required'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t('common.confirmDelete'))) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success(t('products.deleted'));
      loadProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error');
    }
  };

  const handleExportCsv = async () => {
    const res = await api.get('/products/export', { responseType: 'blob' });
    const url = window.URL.createObjectURL(res.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'marina-shoes-products.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleImportCsv = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    try {
      await api.post('/products/import', fd);
      toast.success(t('products.imported'));
      loadProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error');
    } finally {
      e.target.value = '';
    }
  };

  const updateVariant = (idx, key, val) => {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.map((v, i) => (i === idx ? { ...v, [key]: val } : v)),
    }));
  };

  return (
    <div>
      <ControlPanel
        title={t('products.title')}
        subtitle={t('products.subtitle')}
        searchValue={search}
        onSearchChange={(val) => {
          setPage(1);
          setSearch(val);
        }}
        primaryAction={canEdit ? { label: t('products.addProduct'), onClick: openCreate } : null}
        secondaryActions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] border border-slate-300 dark:border-[#414141] bg-white dark:bg-[#1D1D1D] text-xs font-medium hover:bg-slate-50 dark:hover:bg-[#333]"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t('common.exportCsv')}</span>
            </button>
            {canEdit && (
              <>
                <input
                  ref={csvInputRef}
                  type="file"
                  accept=".csv"
                  onChange={handleImportCsv}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => csvInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] border border-slate-300 dark:border-[#414141] bg-white dark:bg-[#1D1D1D] text-xs font-medium hover:bg-slate-50 dark:hover:bg-[#333]"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{t('common.importCsv')}</span>
                </button>
              </>
            )}
          </div>
        }
        rightControls={
          <div className="flex items-center gap-2">
            <select
              value={categoryFilter}
              onChange={(e) => {
                setPage(1);
                setCategoryFilter(e.target.value);
              }}
              className="px-2.5 py-1.5 rounded-[4px] border border-slate-300 dark:border-[#414141] bg-white dark:bg-[#1D1D1D] text-xs"
            >
              <option value="">{t('products.allCategories')}</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {getLocalized(c.name)}
                </option>
              ))}
            </select>

            <div className="inline-flex rounded-[4px] border border-slate-300 dark:border-[#414141] overflow-hidden">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`p-1.5 ${
                  viewMode === 'table' ? 'bg-[#006DC2] text-white' : 'bg-white dark:bg-[#1D1D1D]'
                }`}
                title={t('products.tableView')}
              >
                <List className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 ${
                  viewMode === 'grid' ? 'bg-[#006DC2] text-white' : 'bg-white dark:bg-[#1D1D1D]'
                }`}
                title={t('products.gridView')}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>
          </div>
        }
      />

      {loading ? (
        <PageSkeleton />
      ) : viewMode === 'table' ? (
        <div className="bg-white dark:bg-[#242424] border border-slate-200 dark:border-[#414141] rounded-[6px] shadow-erp overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 dark:bg-[#1D1D1D] border-b border-slate-200 dark:border-[#414141]">
              <tr>
                <th className="py-3 px-4 text-start font-semibold">{t('products.title')}</th>
                <th className="py-3 px-4 text-start font-semibold">{t('products.sku')}</th>
                <th className="py-3 px-4 text-start font-semibold">{t('products.brand')}</th>
                <th className="py-3 px-4 text-start font-semibold">{t('products.category')}</th>
                <th className="py-3 px-4 text-end font-semibold">{t('products.price')}</th>
                <th className="py-3 px-4 text-end font-semibold">{t('products.totalStock')}</th>
                {canEdit && (
                  <th className="py-3 px-4 text-end font-semibold">{t('common.actions')}</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#333]">
              {products.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    {t('common.noData')}
                  </td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50 dark:hover:bg-[#2C2C2C]">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        {p.images?.[0] ? (
                          <img
                            src={resolveAssetUrl(p.images[0])}
                            alt={getLocalized(p.name)}
                            className="w-10 h-10 rounded object-cover border border-slate-200"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded bg-[#F2F6FF] dark:bg-[#333] flex items-center justify-center text-[#006DC2]">
                            <Footprints className="w-5 h-5" />
                          </div>
                        )}
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-white">
                            {getLocalized(p.name)}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {(p.variants || []).length} {t('products.variants')}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono">{p.sku}</td>
                    <td className="py-3 px-4">{p.brand}</td>
                    <td className="py-3 px-4">{getLocalized(p.category?.name)}</td>
                    <td className="py-3 px-4 text-end font-semibold">{formatMoney(p.price)}</td>
                    <td className="py-3 px-4 text-end">
                      <span
                        className={`px-2 py-0.5 rounded font-semibold ${
                          p.totalStock <= 5
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {formatNumber(p.totalStock)}
                      </span>
                    </td>
                    {canEdit && (
                      <td className="py-3 px-4 text-end">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(p)}
                            className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-[#333] text-[#006DC2]"
                            title={t('common.edit')}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(p._id)}
                            className="p-1.5 rounded hover:bg-red-50 text-red-600"
                            title={t('common.delete')}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {products.map((p) => (
            <div
              key={p._id}
              className="bg-white dark:bg-[#242424] border border-slate-200 dark:border-[#414141] rounded-[6px] shadow-erp p-4 flex flex-col justify-between"
            >
              <div>
                <div className="h-36 rounded bg-[#F2F6FF] dark:bg-[#1D1D1D] flex items-center justify-center mb-3 overflow-hidden">
                  {p.images?.[0] ? (
                    <img
                      src={resolveAssetUrl(p.images[0])}
                      alt={getLocalized(p.name)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Footprints className="w-10 h-10 text-[#006DC2]" />
                  )}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {p.brand} · {p.sku}
                </div>
                <h3 className="text-sm font-semibold mt-0.5">{getLocalized(p.name)}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                  {getLocalized(p.description)}
                </p>
              </div>
              <div className="pt-3 mt-3 border-t border-slate-100 dark:border-[#333] flex items-center justify-between">
                <span className="font-bold text-[#006DC2]">{formatMoney(p.price)}</span>
                <span className="text-xs text-slate-500">
                  {t('products.stock')}: {formatNumber(p.totalStock)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      <div className="flex items-center justify-between mt-4 text-xs text-slate-600 dark:text-slate-400">
        <span>
          {t('common.page')} {formatNumber(page)} {t('common.of')}{' '}
          {formatNumber(pagination.totalPages || 1)}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="px-3 py-1 rounded border border-slate-300 dark:border-[#414141] disabled:opacity-40"
          >
            {t('common.previous')}
          </button>
          <button
            type="button"
            disabled={page >= (pagination.totalPages || 1)}
            onClick={() => setPage((p) => p + 1)}
            className="px-3 py-1 rounded border border-slate-300 dark:border-[#414141] disabled:opacity-40"
          >
            {t('common.next')}
          </button>
        </div>
      </div>

      {/* Create/Edit Product Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? t('products.editProduct') : t('products.addProduct')}
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-medium mb-1">{t('products.nameEn')} *</label>
              <input
                type="text"
                value={form.nameEn}
                onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                className="w-full px-3 py-2 rounded border border-slate-300 dark:border-[#414141] bg-transparent"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">{t('products.nameAr')} *</label>
              <input
                type="text"
                dir="rtl"
                value={form.nameAr}
                onChange={(e) => setForm({ ...form, nameAr: e.target.value })}
                className="w-full px-3 py-2 rounded border border-slate-300 dark:border-[#414141] bg-transparent"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">{t('products.brand')} *</label>
              <input
                type="text"
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
                className="w-full px-3 py-2 rounded border border-slate-300 dark:border-[#414141] bg-transparent"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">{t('products.category')} *</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 rounded border border-slate-300 dark:border-[#414141] bg-white dark:bg-[#1D1D1D]"
              >
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {getLocalized(c.name)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-medium mb-1">{t('products.sku')} *</label>
              <input
                type="text"
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                className="w-full px-3 py-2 rounded border border-slate-300 dark:border-[#414141] bg-transparent"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">{t('products.barcode')}</label>
              <input
                type="text"
                value={form.barcode}
                onChange={(e) => setForm({ ...form, barcode: e.target.value })}
                className="w-full px-3 py-2 rounded border border-slate-300 dark:border-[#414141] bg-transparent"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">{t('products.price')} *</label>
              <input
                type="number"
                step="0.01"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="w-full px-3 py-2 rounded border border-slate-300 dark:border-[#414141] bg-transparent"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">{t('products.cost')}</label>
              <input
                type="number"
                step="0.01"
                value={form.cost}
                onChange={(e) => setForm({ ...form, cost: e.target.value })}
                className="w-full px-3 py-2 rounded border border-slate-300 dark:border-[#414141] bg-transparent"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-medium mb-1">{t('products.descEn')}</label>
              <textarea
                rows={2}
                value={form.descEn}
                onChange={(e) => setForm({ ...form, descEn: e.target.value })}
                className="w-full px-3 py-2 rounded border border-slate-300 dark:border-[#414141] bg-transparent"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">{t('products.descAr')}</label>
              <textarea
                rows={2}
                dir="rtl"
                value={form.descAr}
                onChange={(e) => setForm({ ...form, descAr: e.target.value })}
                className="w-full px-3 py-2 rounded border border-slate-300 dark:border-[#414141] bg-transparent"
              />
            </div>
          </div>

          {/* Image Upload */}
          <div>
            <label className="block font-medium mb-1">{t('products.images')}</label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => setImageFiles(Array.from(e.target.files || []))}
              className="block w-full text-xs"
            />
          </div>

          {/* Variants */}
          <div className="border-t border-slate-200 dark:border-[#414141] pt-3">
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold">{t('products.variants')}</span>
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    variants: [...prev.variants, { size: '42', color: 'Black', stock: 5 }],
                  }))
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#006DC2]/10 text-[#006DC2] font-semibold"
              >
                <Plus className="w-3 h-3" />
                <span>{t('products.addVariant')}</span>
              </button>
            </div>
            <div className="space-y-2">
              {form.variants.map((v, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    placeholder={t('products.size')}
                    value={v.size}
                    onChange={(e) => updateVariant(idx, 'size', e.target.value)}
                    className="col-span-3 px-2.5 py-1.5 rounded border border-slate-300 dark:border-[#414141] bg-transparent"
                  />
                  <input
                    type="text"
                    placeholder={t('products.color')}
                    value={v.color}
                    onChange={(e) => updateVariant(idx, 'color', e.target.value)}
                    className="col-span-5 px-2.5 py-1.5 rounded border border-slate-300 dark:border-[#414141] bg-transparent"
                  />
                  <input
                    type="number"
                    placeholder={t('products.stock')}
                    value={v.stock}
                    onChange={(e) => updateVariant(idx, 'stock', e.target.value)}
                    className="col-span-3 px-2.5 py-1.5 rounded border border-slate-300 dark:border-[#414141] bg-transparent"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        variants: prev.variants.filter((_, i) => i !== idx),
                      }))
                    }
                    className="col-span-1 p-1.5 text-red-500 hover:bg-red-50 rounded"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-[#414141]">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded border border-slate-300 dark:border-[#414141]"
            >
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded bg-[#006DC2] hover:bg-[#00569B] text-white font-semibold"
            >
              {saving ? t('common.loading') : t('common.save')}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
