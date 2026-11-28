import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TrendingUp,
  ShoppingBag,
  AlertTriangle,
  Users,
  ShoppingCart,
  ArrowUpRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useTranslation } from 'react-i18next';
import { api } from '../services/api';
import { useFormatters } from '../hooks/useFormatters';
import { PageSkeleton } from '../components/LoadingSkeleton';
import { ControlPanel } from '../components/ControlPanel';

export function DashboardPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { formatMoney, formatNumber, formatDate, getLocalized } = useFormatters();

  const [loading, setLoading] = useState(true);
  const [sales, setSales] = useState(null);
  const [topProducts, setTopProducts] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [salesRes, topRes, lowRes, ordersRes] = await Promise.all([
          api.get('/reports/sales'),
          api.get('/reports/top-products'),
          api.get('/reports/low-stock'),
          api.get('/orders?limit=5'),
        ]);
        if (!active) return;
        setSales(salesRes.data.data);
        setTopProducts(topRes.data.data || []);
        setLowStock(lowRes.data.data || []);
        setRecentOrders(ordersRes.data.data || []);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <PageSkeleton />;

  const kpis = [
    {
      label: t('dashboard.todaySales'),
      value: formatMoney(sales?.todaySales || 0),
      sub: `${formatNumber(sales?.todayOrdersCount || 0)} ${t('dashboard.todayOrders')}`,
      icon: TrendingUp,
      accent: 'text-[#006DC2] bg-[#006DC2]/10',
    },
    {
      label: t('dashboard.ordersCount'),
      value: formatNumber(sales?.totalOrders || 0),
      sub: formatMoney(sales?.periodRevenue || 0),
      icon: ShoppingBag,
      accent: 'text-[#35979C] bg-[#35979C]/10',
    },
    {
      label: t('dashboard.lowStockAlerts'),
      value: formatNumber(lowStock.length),
      sub: t('dashboard.variantsBelow'),
      icon: AlertTriangle,
      accent: 'text-amber-600 bg-amber-500/10',
    },
    {
      label: t('dashboard.totalCustomers'),
      value: formatNumber(sales?.totalCustomers || 0),
      sub: `${formatNumber(sales?.totalProducts || 0)} ${t('dashboard.activeProducts')}`,
      icon: Users,
      accent: 'text-[#2F2D6C] bg-[#2F2D6C]/10 dark:text-indigo-300 dark:bg-indigo-500/20',
    },
  ];

  return (
    <div className="space-y-5">
      <ControlPanel
        title={t('dashboard.title')}
        subtitle={t('dashboard.subtitle')}
        rightControls={
          <button
            type="button"
            onClick={() => navigate('/pos')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-[4px] bg-[#006DC2] hover:bg-[#00569B] text-white text-xs font-semibold uppercase tracking-wide transition"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>{t('dashboard.openPos')}</span>
          </button>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div
              key={idx}
              className="bg-white dark:bg-[#242424] border border-slate-200 dark:border-[#414141] rounded-[6px] p-4 shadow-erp flex items-start justify-between"
            >
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {kpi.label}
                </p>
                <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                  {kpi.value}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{kpi.sub}</p>
              </div>
              <div className={`p-2.5 rounded-lg ${kpi.accent}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Chart + Top Selling Shoes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white dark:bg-[#242424] border border-slate-200 dark:border-[#414141] rounded-[6px] p-4 shadow-erp">
          <h2 className="text-sm font-semibold text-slate-800 dark:text-white mb-4">
            {t('dashboard.salesChartTitle')}
          </h2>
          <div className="h-72 w-full" dir="ltr">
            {sales?.dailySeries?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sales.dailySeries}>
                  <defs>
                    <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#006DC2" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#006DC2" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" opacity={0.4} />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="sales"
                    stroke="#006DC2"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#salesFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-slate-400">
                {t('common.noData')}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-[#242424] border border-slate-200 dark:border-[#414141] rounded-[6px] p-4 shadow-erp">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-slate-800 dark:text-white">
              {t('dashboard.topSellingShoes')}
            </h2>
            <button
              type="button"
              onClick={() => navigate('/products')}
              className="text-xs text-[#006DC2] hover:underline inline-flex items-center gap-0.5"
            >
              <span>{t('common.all')}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-[#333]">
            {topProducts.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-400">{t('common.noData')}</p>
            ) : (
              topProducts.slice(0, 5).map((item) => (
                <div key={item.productId} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{getLocalized(item.name)}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {formatNumber(item.unitsSold)} {t('dashboard.unitsSold')}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-[#006DC2] whitespace-nowrap">
                    {formatMoney(item.revenue)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Orders + Low Stock Watchlist */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white dark:bg-[#242424] border border-slate-200 dark:border-[#414141] rounded-[6px] p-4 shadow-erp overflow-x-auto">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold">{t('dashboard.recentOrders')}</h2>
            <button
              type="button"
              onClick={() => navigate('/invoices')}
              className="text-xs text-[#006DC2] hover:underline"
            >
              {t('common.all')}
            </button>
          </div>
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-[#414141] text-slate-500 dark:text-slate-400">
                <th className="py-2 text-start font-semibold">{t('invoices.orderNumber')}</th>
                <th className="py-2 text-start font-semibold">{t('invoices.customer')}</th>
                <th className="py-2 text-start font-semibold">{t('common.date')}</th>
                <th className="py-2 text-end font-semibold">{t('invoices.total')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#333]">
              {recentOrders.map((order) => (
                <tr key={order._id} className="hover:bg-slate-50 dark:hover:bg-[#2C2C2C]">
                  <td className="py-2.5 font-medium text-[#006DC2]">{order.orderNumber}</td>
                  <td className="py-2.5">{order.customer?.name || t('pos.walkInCustomer')}</td>
                  <td className="py-2.5 text-slate-500 dark:text-slate-400">
                    {formatDate(order.createdAt)}
                  </td>
                  <td className="py-2.5 text-end font-semibold">{formatMoney(order.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-white dark:bg-[#242424] border border-slate-200 dark:border-[#414141] rounded-[6px] p-4 shadow-erp overflow-x-auto">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold">{t('dashboard.lowStockList')}</h2>
            <button
              type="button"
              onClick={() => navigate('/inventory')}
              className="text-xs text-[#006DC2] hover:underline"
            >
              {t('nav.inventory')}
            </button>
          </div>
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-[#414141] text-slate-500 dark:text-slate-400">
                <th className="py-2 text-start font-semibold">{t('products.title')}</th>
                <th className="py-2 text-start font-semibold">{t('products.size')} / {t('products.color')}</th>
                <th className="py-2 text-end font-semibold">{t('products.stock')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#333]">
              {lowStock.slice(0, 5).map((row, i) => (
                <tr key={i} className="hover:bg-slate-50 dark:hover:bg-[#2C2C2C]">
                  <td className="py-2.5 font-medium">{getLocalized(row.name)}</td>
                  <td className="py-2.5 text-slate-500 dark:text-slate-400">
                    {row.size} / {row.color}
                  </td>
                  <td className="py-2.5 text-end">
                    <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-semibold">
                      {formatNumber(row.stock)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
