import { useEffect, useState } from 'react';
import {
  Search,
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  Printer,
  Download,
  Footprints,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { api, resolveAssetUrl } from '../services/api';
import { useAppStore } from '../store/useAppStore';
import { useFormatters } from '../hooks/useFormatters';
import { Modal } from '../components/Modal';
import { MarinaLogo } from '../components/MarinaLogo';

export function PosPage() {
  const { t } = useTranslation();
  const settings = useAppStore((s) => s.settings);
  const fetchLowStockAlerts = useAppStore((s) => s.fetchLowStockAlerts);
  const { formatMoney, formatNumber, formatDate, getLocalized } = useFormatters();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const [cart, setCart] = useState([]);
  const [customerId, setCustomerId] = useState('');
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [submitting, setSubmitting] = useState(false);

  const [variantModalProduct, setVariantModalProduct] = useState(null);
  const [receiptOrder, setReceiptOrder] = useState(null);

  const loadData = async () => {
    const [prodRes, catRes, custRes] = await Promise.all([
      api.get('/products', { params: { limit: 100, activeOnly: true } }),
      api.get('/categories'),
      api.get('/customers', { params: { limit: 100 } }),
    ]);
    setProducts(prodRes.data.data || []);
    setCategories(catRes.data.data || []);
    setCustomers(custRes.data.data || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredProducts = products.filter((p) => {
    if (categoryFilter && (p.category?._id || p.category) !== categoryFilter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      p.name?.en?.toLowerCase().includes(q) ||
      p.name?.ar?.toLowerCase().includes(q) ||
      p.brand?.toLowerCase().includes(q) ||
      p.sku?.toLowerCase().includes(q) ||
      p.barcode?.toLowerCase().includes(q)
    );
  });

  const addVariantToCart = (product, variant) => {
    if (variant.stock <= 0) {
      toast.error(t('pos.outOfStock'));
      return;
    }
    setCart((prev) => {
      const idx = prev.findIndex(
        (item) =>
          item.productId === product._id &&
          item.size === variant.size &&
          item.color === variant.color
      );
      if (idx >= 0) {
        const current = prev[idx];
        if (current.qty >= variant.stock) {
          toast.error(t('pos.outOfStock'));
          return prev;
        }
        return prev.map((item, i) => (i === idx ? { ...item, qty: item.qty + 1 } : item));
      }
      return [
        ...prev,
        {
          productId: product._id,
          name: product.name,
          sku: product.sku,
          size: variant.size,
          color: variant.color,
          price: product.price,
          maxStock: variant.stock,
          qty: 1,
        },
      ];
    });
    setVariantModalProduct(null);
  };

  const updateCartQty = (idx, delta) => {
    setCart((prev) =>
      prev
        .map((item, i) => {
          if (i !== idx) return item;
          const nextQty = item.qty + delta;
          if (nextQty <= 0) return null;
          if (nextQty > item.maxStock) return item;
          return { ...item, qty: nextQty };
        })
        .filter(Boolean)
    );
  };

  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const safeDiscount = Math.min(subtotal, Math.max(0, Number(discount) || 0));
  const taxRate = Number(settings?.taxRate ?? 15);
  const tax = Number((((subtotal - safeDiscount) * taxRate) / 100).toFixed(2));
  const total = Number((subtotal - safeDiscount + tax).toFixed(2));

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setSubmitting(true);
    try {
      const { data } = await api.post('/orders', {
        customerId: customerId || null,
        items: cart.map((i) => ({
          productId: i.productId,
          size: i.size,
          color: i.color,
          qty: i.qty,
          price: i.price,
        })),
        discount: safeDiscount,
        paymentMethod,
      });
      toast.success(t('pos.saleCompleted'));
      setReceiptOrder(data.data);
      setCart([]);
      setDiscount(0);
      loadData();
      fetchLowStockAlerts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error');
    } finally {
      setSubmitting(false);
    }
  };

  const downloadPdf = async (order) => {
    const res = await api.get(`/orders/${order._id}/invoice`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(res.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = `invoice-${order.orderNumber}.pdf`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left: Shoe Catalog */}
      <div className="lg:col-span-7 xl:col-span-8 space-y-4 no-print">
        <div className="bg-white dark:bg-[#242424] border border-slate-200 dark:border-[#414141] rounded-[6px] p-4 shadow-erp space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-lg font-semibold">{t('pos.title')}</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">{t('pos.subtitle')}</p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('pos.searchPlaceholder')}
                className="w-full ps-9 pe-3 py-2 text-xs rounded-[4px] border border-slate-300 dark:border-[#414141] bg-slate-50 dark:bg-[#1D1D1D]"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setCategoryFilter('')}
              className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                !categoryFilter
                  ? 'bg-[#006DC2] text-white'
                  : 'bg-slate-100 dark:bg-[#333] text-slate-700 dark:text-slate-300'
              }`}
            >
              {t('products.allCategories')}
            </button>
            {categories.map((cat) => (
              <button
                key={cat._id}
                type="button"
                onClick={() => setCategoryFilter(cat._id)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                  categoryFilter === cat._id
                    ? 'bg-[#006DC2] text-white'
                    : 'bg-slate-100 dark:bg-[#333] text-slate-700 dark:text-slate-300'
                }`}
              >
                {getLocalized(cat.name)}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
          {filteredProducts.map((p) => (
            <button
              key={p._id}
              type="button"
              onClick={() => setVariantModalProduct(p)}
              className="text-start bg-white dark:bg-[#242424] border border-slate-200 dark:border-[#414141] hover:border-[#006DC2] rounded-[6px] p-3 shadow-erp transition flex flex-col justify-between"
            >
              <div>
                <div className="h-28 rounded bg-[#F2F6FF] dark:bg-[#1D1D1D] flex items-center justify-center mb-2.5 overflow-hidden">
                  {p.images?.[0] ? (
                    <img
                      src={resolveAssetUrl(p.images[0])}
                      alt={getLocalized(p.name)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Footprints className="w-8 h-8 text-[#006DC2]" />
                  )}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">{p.brand}</div>
                <div className="text-xs font-semibold line-clamp-1 mt-0.5">
                  {getLocalized(p.name)}
                </div>
              </div>
              <div className="mt-2 pt-2 border-t border-slate-100 dark:border-[#333] flex items-center justify-between w-full">
                <span className="text-xs font-bold text-[#006DC2]">{formatMoney(p.price)}</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-[#333]">
                  {formatNumber(p.totalStock)}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Right: Cart & Checkout */}
      <div className="lg:col-span-5 xl:col-span-4 bg-white dark:bg-[#242424] border border-slate-200 dark:border-[#414141] rounded-[6px] p-4 shadow-erp space-y-4 sticky top-24 no-print">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#414141]">
          <div className="flex items-center gap-2 font-semibold text-sm">
            <ShoppingCart className="w-4 h-4 text-[#006DC2]" />
            <span>{t('pos.cart')}</span>
          </div>
          {cart.length > 0 && (
            <button
              type="button"
              onClick={() => setCart([])}
              className="text-xs text-red-500 hover:underline"
            >
              {t('pos.clearCart')}
            </button>
          )}
        </div>

        {/* Cart Items */}
        <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-[#333]">
          {cart.length === 0 ? (
            <p className="py-10 text-center text-xs text-slate-400">{t('pos.emptyCart')}</p>
          ) : (
            cart.map((item, idx) => (
              <div key={`${item.productId}-${item.size}-${item.color}`} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <div className="font-semibold truncate">{getLocalized(item.name)}</div>
                  <div className="text-slate-500 dark:text-slate-400">
                    {item.size} / {item.color} · {formatMoney(item.price)}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => updateCartQty(idx, -1)}
                    className="p-1 rounded border border-slate-300 dark:border-[#414141]"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="w-6 text-center font-semibold">{formatNumber(item.qty)}</span>
                  <button
                    type="button"
                    onClick={() => updateCartQty(idx, 1)}
                    className="p-1 rounded border border-slate-300 dark:border-[#414141]"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCart((prev) => prev.filter((_, i) => i !== idx))}
                    className="p-1 text-red-500"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Customer, Discount & Payment Method */}
        <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-[#414141] text-xs">
          <div>
            <label className="block font-medium mb-1">{t('pos.customer')}</label>
            <select
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="w-full px-3 py-2 rounded border border-slate-300 dark:border-[#414141] bg-white dark:bg-[#1D1D1D]"
            >
              <option value="">{t('pos.walkInCustomer')}</option>
              {customers.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name} ({c.phone})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-medium mb-1">{t('pos.discount')}</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                className="w-full px-3 py-2 rounded border border-slate-300 dark:border-[#414141] bg-transparent"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">{t('pos.paymentMethod')}</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full px-3 py-2 rounded border border-slate-300 dark:border-[#414141] bg-white dark:bg-[#1D1D1D]"
              >
                <option value="cash">{t('pos.cash')}</option>
                <option value="card">{t('pos.card')}</option>
                <option value="transfer">{t('pos.transfer')}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Totals */}
        <div className="space-y-1.5 pt-3 border-t border-slate-200 dark:border-[#414141] text-xs">
          <div className="flex justify-between">
            <span className="text-slate-500">{t('pos.subtotal')}</span>
            <span>{formatMoney(subtotal)}</span>
          </div>
          {safeDiscount > 0 && (
            <div className="flex justify-between text-emerald-600">
              <span>{t('pos.discount')}</span>
              <span>-{formatMoney(safeDiscount)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-slate-500">
              {t('pos.tax')} ({taxRate}%)
            </span>
            <span>{formatMoney(tax)}</span>
          </div>
          <div className="flex justify-between text-base font-bold pt-2 border-t border-slate-200 dark:border-[#414141]">
            <span>{t('pos.total')}</span>
            <span className="text-[#006DC2]">{formatMoney(total)}</span>
          </div>
        </div>

        <button
          type="button"
          disabled={cart.length === 0 || submitting}
          onClick={handleCheckout}
          className="w-full py-3 rounded-[6px] bg-[#2F2D6C] hover:bg-[#252357] disabled:opacity-50 text-white font-semibold text-sm transition"
        >
          {submitting ? t('common.loading') : t('pos.completeSale')}
        </button>
      </div>

      {/* Variant Picker Modal */}
      <Modal
        open={Boolean(variantModalProduct)}
        onClose={() => setVariantModalProduct(null)}
        title={
          variantModalProduct
            ? `${getLocalized(variantModalProduct.name)} — ${t('pos.selectVariant')}`
            : ''
        }
        maxWidth="max-w-lg"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {(variantModalProduct?.variants || []).map((variant) => (
            <button
              key={variant._id || `${variant.size}-${variant.color}`}
              type="button"
              disabled={variant.stock <= 0}
              onClick={() => addVariantToCart(variantModalProduct, variant)}
              className="p-3 rounded border border-slate-200 dark:border-[#414141] hover:border-[#006DC2] disabled:opacity-45 text-start flex items-center justify-between text-xs"
            >
              <div>
                <div className="font-semibold">
                  {t('products.size')}: {variant.size}
                </div>
                <div className="text-slate-500 dark:text-slate-400">
                  {t('products.color')}: {variant.color}
                </div>
              </div>
              <span
                className={`px-2 py-0.5 rounded font-semibold ${
                  variant.stock > 0
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-red-100 text-red-700'
                }`}
              >
                {variant.stock > 0
                  ? `${formatNumber(variant.stock)} ${t('pos.inStock')}`
                  : t('pos.outOfStock')}
              </span>
            </button>
          ))}
        </div>
      </Modal>

      {/* Printable Marina Shoes Receipt Modal */}
      <Modal
        open={Boolean(receiptOrder)}
        onClose={() => setReceiptOrder(null)}
        title={t('pos.receiptTitle')}
        maxWidth="max-w-md"
      >
        {receiptOrder && (
          <div className="space-y-4 text-xs">
            <div className="border-b border-dashed border-slate-300 pb-3 text-center">
              <div className="inline-block mb-1">
                <MarinaLogo variant="login" />
              </div>
              <p className="text-slate-500 mt-1">{getLocalized(settings?.address)}</p>
              <p className="text-slate-500">{settings?.phone}</p>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-500">{t('pos.receiptNumber')}</span>
                <span className="font-bold">{receiptOrder.orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{t('common.date')}</span>
                <span>{formatDate(receiptOrder.createdAt, true)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{t('pos.customer')}</span>
                <span>{receiptOrder.customer?.name || t('pos.walkInCustomer')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{t('pos.paymentMethod')}</span>
                <span>{t(`pos.${receiptOrder.paymentMethod}`)}</span>
              </div>
            </div>

            <table className="w-full border-t border-b border-dashed border-slate-300 py-2">
              <thead>
                <tr className="text-slate-500">
                  <th className="py-1 text-start">{t('products.title')}</th>
                  <th className="py-1 text-center">{t('inventory.quantity')}</th>
                  <th className="py-1 text-end">{t('pos.total')}</th>
                </tr>
              </thead>
              <tbody>
                {receiptOrder.items.map((item, i) => (
                  <tr key={i}>
                    <td className="py-1">
                      <div className="font-medium">{getLocalized(item.productName)}</div>
                      <div className="text-[10px] text-slate-500">
                        {item.size} / {item.color}
                      </div>
                    </td>
                    <td className="py-1 text-center">{formatNumber(item.qty)}</td>
                    <td className="py-1 text-end">{formatMoney(item.qty * item.price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="space-y-1">
              <div className="flex justify-between">
                <span>{t('pos.subtotal')}</span>
                <span>{formatMoney(receiptOrder.subtotal)}</span>
              </div>
              {receiptOrder.discount > 0 && (
                <div className="flex justify-between">
                  <span>{t('pos.discount')}</span>
                  <span>-{formatMoney(receiptOrder.discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>{t('pos.tax')}</span>
                <span>{formatMoney(receiptOrder.tax)}</span>
              </div>
              <div className="flex justify-between font-bold text-sm pt-1 border-t border-slate-200">
                <span>{t('pos.total')}</span>
                <span>{formatMoney(receiptOrder.total)}</span>
              </div>
            </div>

            <p className="text-center text-slate-500 pt-2 border-t border-dashed border-slate-300">
              {t('pos.thankYou')}
            </p>

            <div className="flex items-center gap-2 pt-2 no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded bg-[#006DC2] text-white font-semibold"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>{t('common.print')}</span>
              </button>
              <button
                type="button"
                onClick={() => downloadPdf(receiptOrder)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded border border-slate-300 dark:border-[#414141] font-semibold"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t('common.downloadPdf')}</span>
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
