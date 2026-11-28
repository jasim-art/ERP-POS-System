import { useState, useEffect, useMemo } from 'react';
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingCart,
  Footprints,
  Boxes,
  Users,
  FileText,
  ShieldCheck,
  Settings,
  Bell,
  Moon,
  Sun,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Search,
  Maximize2,
  Grid,
  Menu,
  AlertTriangle,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/useAuthStore';
import { useAppStore } from '../store/useAppStore';
import { MarinaLogo } from '../components/MarinaLogo';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { useFormatters } from '../hooks/useFormatters';

export function ERPLayout() {
  const { t, i18n } = useTranslation();
  const { getLocalized } = useFormatters();
  const location = useLocation();
  const navigate = useNavigate();

  const { user, logout } = useAuthStore();
  const {
    darkMode,
    toggleDarkMode,
    sidebarCollapsed,
    toggleSidebar,
    appGridOpen,
    setAppGridOpen,
    lowStockAlerts,
    fetchLowStockAlerts,
    fetchSettings,
  } = useAppStore();

  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [dockOpen, setDockOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [appSearch, setAppSearch] = useState('');

  const navItems = useMemo(() => {
    const items = [
      { to: '/', label: t('nav.dashboard'), icon: LayoutDashboard, exact: true },
      { to: '/pos', label: t('nav.pos'), icon: ShoppingCart },
      { to: '/products', label: t('nav.products'), icon: Footprints },
      { to: '/inventory', label: t('nav.inventory'), icon: Boxes },
      { to: '/customers', label: t('nav.customers'), icon: Users },
      { to: '/invoices', label: t('nav.invoices'), icon: FileText },
      { to: '/users', label: t('nav.users'), icon: ShieldCheck, roles: ['admin'] },
      { to: '/settings', label: t('nav.settings'), icon: Settings, roles: ['admin', 'manager'] },
    ];
    return items.filter((item) => !item.roles || (user && item.roles.includes(user.role)));
  }, [t, user]);

  const activeItem = useMemo(() => {
    return (
      navItems.find((item) =>
        item.exact ? location.pathname === item.to : location.pathname.startsWith(item.to)
      ) || navItems[0]
    );
  }, [navItems, location.pathname]);

  useEffect(() => {
    fetchSettings();
    fetchLowStockAlerts();
  }, [fetchSettings, fetchLowStockAlerts]);

  useEffect(() => {
    const brandName = t('brand.name');
    document.title = activeItem ? `${activeItem.label} — ${brandName}` : brandName;
  }, [activeItem, t, i18n.language]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.altKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setAppGridOpen(!appGridOpen);
      } else if (e.key === 'Escape' && appGridOpen) {
        setAppGridOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [appGridOpen, setAppGridOpen]);

  const handleLogout = async () => {
    await logout();
    toast.success(t('auth.logoutSuccess'));
    navigate('/login');
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const filteredApps = navItems.filter((item) =>
    item.label.toLowerCase().includes(appSearch.trim().toLowerCase())
  );

  const userInitial = (user?.name || 'M').charAt(0).toUpperCase();

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F9] dark:bg-[#1D1D1D] text-slate-900 dark:text-white">
      {/* Top Horizontal Axanta-style Blue Navbar */}
      <header className="h-[72px] sm:h-[80px] px-4 sm:px-5 bg-[#006DC2] text-white rounded-b-[6px] shadow-erp flex items-center justify-between gap-3 sticky top-0 z-30 no-print">
        {/* Left/Start Cluster */}
        <div className="flex items-center gap-3 min-w-0">
          {/* Mobile sidebar button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden p-2 rounded hover:bg-white/15"
            aria-label="Toggle Menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* 4-Circle App Drawer Trigger (Alt+A) */}
          <button
            type="button"
            onClick={() => setAppGridOpen(true)}
            className="p-2 rounded-md hover:bg-white/15 transition flex items-center justify-center"
            title={`${t('nav.apps')} (Alt+A)`}
            aria-label={t('nav.apps')}
          >
            <Grid className="w-5 h-5" />
          </button>

          <NavLink to="/" className="hidden sm:flex items-center">
            <MarinaLogo variant="navbar" />
          </NavLink>

          <span className="hidden md:inline-block h-6 w-px bg-white/25 mx-1" />

          {/* Active Module Title */}
          <span className="text-[18px] sm:text-[21px] font-semibold truncate">
            {activeItem?.label}
          </span>

          {/* Quick Module Sub-Links (matching reference top bar) */}
          <nav className="hidden xl:flex items-center gap-1 ms-4">
            {navItems.slice(0, 5).map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.exact}
                className={({ isActive }) =>
                  `px-2.5 py-1.5 rounded text-xs font-medium transition ${
                    isActive ? 'bg-white/20 text-white' : 'text-white/80 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Right/End Systray Cluster */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Low-Stock Alerts */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setAlertsOpen((v) => !v);
                setUserMenuOpen(false);
              }}
              className="relative p-2 rounded hover:bg-white/15 transition"
              title={t('nav.lowStockAlerts')}
            >
              <Bell className="w-4 h-4" />
              {lowStockAlerts.length > 0 && (
                <span className="absolute -top-0.5 -end-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-white text-[#006DC2] text-[10px] font-bold flex items-center justify-center">
                  {lowStockAlerts.length}
                </span>
              )}
            </button>

            {alertsOpen && (
              <div className="absolute end-0 mt-2 w-72 rounded-md bg-white dark:bg-[#242424] text-slate-800 dark:text-white border border-slate-200 dark:border-[#414141] shadow-xl z-50 overflow-hidden">
                <div className="px-3.5 py-2.5 border-b border-slate-100 dark:border-[#414141] flex items-center justify-between text-xs font-semibold">
                  <span>{t('nav.lowStockAlerts')}</span>
                  <span className="text-[#006DC2]">{lowStockAlerts.length}</span>
                </div>
                <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-[#333]">
                  {lowStockAlerts.length === 0 ? (
                    <p className="p-4 text-xs text-slate-500 text-center">{t('nav.noAlerts')}</p>
                  ) : (
                    lowStockAlerts.slice(0, 6).map((alert, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setAlertsOpen(false);
                          navigate('/inventory');
                        }}
                        className="w-full text-start px-3.5 py-2.5 hover:bg-slate-50 dark:hover:bg-[#303030] flex items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <div className="font-medium">{getLocalized(alert.name)}</div>
                          <div className="text-slate-500 dark:text-slate-400">
                            {alert.size} / {alert.color}
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-semibold">
                          {alert.stock}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <LanguageSwitcher variant="navbar" />

          <button
            type="button"
            onClick={toggleDarkMode}
            className="p-2 rounded hover:bg-white/15 transition"
            title={darkMode ? t('common.lightMode') : t('common.darkMode')}
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* User Avatar & Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setUserMenuOpen((v) => !v);
                setAlertsOpen(false);
              }}
              className="flex items-center gap-2 p-1 rounded-full hover:bg-white/15 transition"
            >
              <span className="w-8 h-8 rounded-full bg-[#28A745] text-white font-bold text-sm flex items-center justify-center shadow">
                {userInitial}
              </span>
              <span className="hidden md:block text-xs font-medium max-w-[120px] truncate">
                {user?.name}
              </span>
            </button>

            {userMenuOpen && (
              <div className="absolute end-0 mt-2 w-52 rounded-md bg-white dark:bg-[#242424] text-slate-800 dark:text-white border border-slate-200 dark:border-[#414141] shadow-xl z-50 py-1 text-xs">
                <div className="px-3.5 py-2 border-b border-slate-100 dark:border-[#414141]">
                  <div className="font-semibold truncate">{user?.name}</div>
                  <div className="text-slate-500 dark:text-slate-400 truncate">{user?.email}</div>
                  <span className="inline-block mt-1 px-2 py-0.5 rounded bg-[#006DC2]/15 text-[#006DC2] font-semibold uppercase text-[10px]">
                    {t(`users.roles.${user?.role || 'cashier'}`)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    toggleDarkMode();
                    setUserMenuOpen(false);
                  }}
                  className="w-full text-start px-3.5 py-2 hover:bg-slate-50 dark:hover:bg-[#333] flex items-center gap-2"
                >
                  {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                  <span>{darkMode ? t('common.lightMode') : t('common.darkMode')}</span>
                </button>
                {user?.role === 'admin' && (
                  <button
                    type="button"
                    onClick={() => {
                      setUserMenuOpen(false);
                      navigate('/settings');
                    }}
                    className="w-full text-start px-3.5 py-2 hover:bg-slate-50 dark:hover:bg-[#333] flex items-center gap-2"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    <span>{t('nav.settings')}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-start px-3.5 py-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center gap-2 border-t border-slate-100 dark:border-[#414141]"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{t('auth.logout')}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Workspace: Collapsible Sidebar + Page Content */}
      <div className="flex flex-1 min-h-0 relative">
        {/* Desktop Collapsible Sidebar (automatically right-side in RTL) */}
        <aside
          className={`hidden lg:flex flex-col shrink-0 bg-white dark:bg-[#242424] border-e border-slate-200 dark:border-[#414141] transition-all duration-200 no-print ${
            sidebarCollapsed ? 'w-[68px]' : 'w-[232px]'
          }`}
        >
          <div className="flex-1 py-3 px-2 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.exact}
                  title={item.label}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-[6px] text-sm font-medium transition ${
                      isActive
                        ? 'bg-[#006DC2] text-white shadow-sm'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#303030]'
                    }`
                  }
                >
                  <Icon className="w-[18px] h-[18px] shrink-0" />
                  {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                </NavLink>
              );
            })}
          </div>

          <div className="p-2 border-t border-slate-100 dark:border-[#414141]">
            <button
              type="button"
              onClick={toggleSidebar}
              className="w-full flex items-center justify-center py-2 rounded-[6px] text-slate-500 hover:bg-slate-100 dark:hover:bg-[#303030] transition"
              aria-label="Collapse sidebar"
            >
              {sidebarCollapsed ? (
                <ChevronRight className="w-4 h-4 rtl:rotate-180" />
              ) : (
                <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
              )}
            </button>
          </div>
        </aside>

        {/* Mobile Drawer Sidebar */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-40 lg:hidden flex no-print">
            <div
              className="fixed inset-0 bg-black/40"
              onClick={() => setMobileMenuOpen(false)}
            />
            <aside className="relative z-50 w-64 bg-white dark:bg-[#242424] h-full p-3 space-y-1 shadow-xl">
              <div className="pb-3 mb-2 border-b border-slate-200 dark:border-[#414141] flex items-center justify-between">
                <span className="font-bold text-[#2F2D6C] dark:text-white">{t('brand.name')}</span>
              </div>
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.exact}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 rounded-[6px] text-sm font-medium ${
                        isActive
                          ? 'bg-[#006DC2] text-white'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#303030]'
                      }`
                    }
                  >
                    <Icon className="w-[18px] h-[18px]" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </aside>
          </div>
        )}

        {/* Main Content Canvas */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 overflow-x-hidden">
          <Outlet />
        </main>
      </div>

      {/* Floating Edge Quick Utility Dock (matching Spiffy Bookmark Panel) */}
      <div className="fixed bottom-6 end-0 z-20 flex items-center no-print">
        {dockOpen && (
          <div className="flex flex-col gap-1.5 bg-white dark:bg-[#242424] border border-slate-200 dark:border-[#414141] p-1.5 rounded-s-md shadow-lg">
            <button
              type="button"
              onClick={() => navigate('/pos')}
              className="p-2 rounded bg-[#006DC2] text-white hover:bg-[#00569B]"
              title={t('nav.pos')}
            >
              <ShoppingCart className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/inventory')}
              className="p-2 rounded bg-[#006DC2] text-white hover:bg-[#00569B]"
              title={t('nav.lowStockAlerts')}
            >
              <AlertTriangle className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              className="p-2 rounded bg-[#006DC2] text-white hover:bg-[#00569B]"
              title={t('nav.fullscreen')}
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        )}
        <button
          type="button"
          onClick={() => setDockOpen((v) => !v)}
          className="w-[24px] h-[40px] bg-[#006DC2] text-white rounded-s-[4px] shadow flex items-center justify-center hover:bg-[#00569B]"
          title={t('nav.shortcuts')}
        >
          {dockOpen ? (
            <ChevronRight className="w-4 h-4 rtl:rotate-180" />
          ) : (
            <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
          )}
        </button>
      </div>

      {/* Full-Screen Axanta-Style App Switcher Overlay */}
      {appGridOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col text-white no-print"
          style={{
            background: 'linear-gradient(135deg, #2F2D6C 0%, #006DC2 48%, #50A2F8 100%)',
          }}
        >
          <div className="h-[72px] px-5 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setAppGridOpen(false)}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded bg-white/15 hover:bg-white/25 text-sm font-medium"
            >
              <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
              <span>{t('brand.name')}</span>
            </button>
            <LanguageSwitcher variant="navbar" />
          </div>

          <div className="max-w-4xl w-full mx-auto px-6 pt-8 pb-12 flex-1 overflow-y-auto">
            <div className="relative max-w-xl mx-auto mb-10">
              <Search className="w-5 h-5 text-white/80 absolute top-1/2 -translate-y-1/2 start-4" />
              <input
                type="text"
                autoFocus
                value={appSearch}
                onChange={(e) => setAppSearch(e.target.value)}
                placeholder={t('nav.searchApps')}
                className="w-full ps-12 pe-4 py-3 rounded-full bg-white/20 backdrop-blur border border-white/30 text-white placeholder:text-white/75 text-base focus:outline-none focus:bg-white/25"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
              {filteredApps.map((app) => {
                const Icon = app.icon;
                return (
                  <button
                    key={app.to}
                    type="button"
                    onClick={() => {
                      setAppGridOpen(false);
                      setAppSearch('');
                      navigate(app.to);
                    }}
                    className="group flex flex-col items-center gap-2.5"
                  >
                    <div className="w-20 h-20 rounded-2xl bg-white shadow-lg flex items-center justify-center group-hover:scale-105 transition">
                      <Icon className="w-9 h-9 text-[#006DC2]" />
                    </div>
                    <span className="text-[13px] font-medium text-white text-center">
                      {app.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
