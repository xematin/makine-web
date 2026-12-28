import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from 'recharts';
import {
  Bike,
  CheckCircle2,
  ChefHat,
  Clock,
  Download,
  Moon,
  Radio,
  RotateCcw,
  Settings,
  Smartphone,
  Sun,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { AdminPage } from '../../types';
import { DAILY_SALES_HISTORY } from '../../data/seedData';
import {
  formatNumberFa,
  formatTimePersian,
  formatToman,
  toPersianDigits,
} from '../../utils/persian';
import { AdaptiveSheet } from '../ui/AdaptiveSheet';
import { ZoodexIcon } from '../ui/ZoodexIcon';
import { LiveOrdersBoard } from './LiveOrdersBoard';
import { DiscountEngineManager } from './DiscountEngineManager';
import { MenuManager } from './MenuManager';
import { SalesAnalyticsPage } from './SalesAnalyticsPage';
import { CustomersAndSmsPage } from './CustomersAndSmsPage';
import { StoreSettingsPage } from './StoreSettingsPage';

const PATH_TO_PAGE: Record<string, AdminPage> = {
  '/admin': 'hub',
  '/admin/': 'hub',
  '/admin/orders': 'orders',
  '/admin/menu': 'menu',
  '/admin/discounts': 'discounts',
  '/admin/analytics': 'analytics',
  '/admin/customers': 'customers',
  '/admin/settings': 'settings',
};

const PAGE_TO_PATH: Record<AdminPage, string> = {
  hub: '/admin',
  orders: '/admin/orders',
  menu: '/admin/menu',
  discounts: '/admin/discounts',
  analytics: '/admin/analytics',
  customers: '/admin/customers',
  settings: '/admin/settings',
};

function resolveAdminPageFromLocation(): AdminPage {
  try {
    const cleanPath = window.location.pathname.replace(/\/+$/, '') || '/';
    if (cleanPath.startsWith('/admin/settings')) return 'settings';
    if (PATH_TO_PAGE[cleanPath]) return PATH_TO_PAGE[cleanPath];

    const queryPage = new URLSearchParams(window.location.search).get('page') as AdminPage | null;
    if (queryPage && PAGE_TO_PATH[queryPage]) return queryPage;
  } catch {
    // ignore
  }
  return 'hub';
}

export const AdminDashboard: React.FC = () => {
  const {
    theme,
    toggleTheme,
    pwa,
    settings,
    activeLogoFile,
    updateSettings,
    orders,
    updateOrderStatus,
    products,
    categories,
    discountRules,
    smsLogs,
    setAppMode,
    setChannel,
    resetDemoData,
  } = useApp();

  const [page, setPage] = useState<AdminPage>(() => resolveAdminPageFromLocation());
  const [moreSheetOpen, setMoreSheetOpen] = useState(false);

  // Normalize legacy ?view=admin&page=... to clean /admin/... path on mount (preserving /admin/settings/* sub-paths)
  useEffect(() => {
    const cleanPath = window.location.pathname.replace(/\/+$/, '') || '/';
    if (cleanPath.startsWith('/admin/settings')) return;
    const resolved = resolveAdminPageFromLocation();
    const targetPath = PAGE_TO_PATH[resolved];
    if (window.location.pathname !== targetPath || window.location.search.includes('view=admin')) {
      try {
        window.history.replaceState({ adminPage: resolved }, '', targetPath);
      } catch {
        // ignore
      }
    }
  }, []);

  const navigatePage = useCallback((nextPage: AdminPage) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    try {
      const targetPath = PAGE_TO_PATH[nextPage];
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ adminPage: nextPage }, '', targetPath);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const handlePop = () => {
      setPage(resolveAdminPageFromLocation());
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  const pendingOrders = orders.filter((o) => o.status === 'pending');
  const kitchenOrders = orders.filter((o) => o.status === 'confirmed' || o.status === 'preparing');
  const courierOrders = orders.filter((o) => o.status === 'delivering');
  const deliveredOrders = orders.filter((o) => o.status === 'delivered');

  const pendingCount = pendingOrders.length;
  const activeDiscounts = discountRules.filter((r) => r.enabled);
  const availableProductsCount = products.filter((p) => p.available).length;
  const unavailableProductsCount = products.length - availableProductsCount;

  const todayStats = useMemo(() => {
    const valid = orders.filter((o) => o.status !== 'rejected');
    const sales = valid.reduce((s, o) => s + o.finalTotal, 0);
    const profit = valid.reduce((s, o) => s + o.estimatedProfit, 0);
    const androidCount = valid.filter((o) => o.channel === 'android').length;
    const deliveryCount = valid.filter((o) => o.deliveryMode === 'delivery').length;
    const pickupCount = valid.length - deliveryCount;
    const androidPct = valid.length > 0 ? Math.round((androidCount / valid.length) * 100) : 0;
    const marginPct = sales > 0 ? Math.round((profit / sales) * 100) : 0;
    return {
      sales,
      profit,
      count: valid.length,
      androidPct,
      marginPct,
      deliveryCount,
      pickupCount,
    };
  }, [orders]);

  const miniSalesData = useMemo(() => {
    return DAILY_SALES_HISTORY.map((row, idx) =>
      idx === DAILY_SALES_HISTORY.length - 1
        ? {
            day: row.day,
            sales: Math.round(todayStats.sales / 1000),
            profit: Math.round(todayStats.profit / 1000),
          }
        : {
            day: row.day,
            sales: Math.round(row.sales / 1000),
            profit: Math.round(row.profit / 1000),
          }
    );
  }, [todayStats.sales, todayStats.profit]);

  const navItems: {
    id: AdminPage;
    label: string;
    icon: string;
    badge?: number;
  }[] = [
    { id: 'hub', label: 'داشبورد', icon: 'p-home.svg' },
    { id: 'orders', label: 'سفارش‌های لحظه‌ای', icon: 'p-list.svg', badge: pendingCount || undefined },
    { id: 'menu', label: 'منو و قیمت‌ها', icon: 'collection.svg' },
    { id: 'discounts', label: 'تخفیف‌ها', icon: 'p-percent.svg' },
    { id: 'analytics', label: 'گزارش فروش', icon: 'prime-group.svg' },
    { id: 'customers', label: 'مشتریان و پیامک', icon: 'p-user.svg' },
    { id: 'settings', label: 'تنظیمات', icon: 'more-menu.svg' },
  ];

  const mobileNavItems: {
    id: AdminPage;
    label: string;
    icon: string;
    badge?: number;
  }[] = [
    { id: 'hub', label: 'داشبورد', icon: 'p-home.svg' },
    { id: 'orders', label: 'سفارش‌ها', icon: 'p-list.svg', badge: pendingCount || undefined },
    { id: 'menu', label: 'منو', icon: 'collection.svg' },
    { id: 'analytics', label: 'گزارش', icon: 'prime-group.svg' },
  ];

  const isMoreSectionActive =
    moreSheetOpen || page === 'discounts' || page === 'customers' || page === 'settings';

  const latestSms = smsLogs[0];
  const activeZonesCount = settings.deliveryZones.filter((z) => z.enabled).length;

  return (
    <div className="min-h-screen bg-[#F3F4F6] pb-24 md:pb-8">
      {/* Centered White/Dark Zoodex Surface */}
      <div className="mx-auto min-h-screen max-w-[1140px] overflow-x-clip bg-white shadow-sm">
        {/* Clean Zoodex 64px Solid Sticky Header (zero translucent blur for crisp iOS PWA top bar) */}
        <header className="sticky top-0 z-30 flex min-h-[calc(64px+env(safe-area-inset-top))] w-full items-center justify-between gap-2 border-b-[0.5px] border-[#EAECEF] bg-white px-3 pt-[env(safe-area-inset-top)] sm:px-5">
          {/* Right: Brand + Store Open/Close 1-Tap Pill */}
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigatePage('hub')}
              className="flex min-w-0 items-center gap-2 text-right focus:outline-none"
            >
              <img
                src={activeLogoFile}
                alt={settings.name}
                className="h-9 w-9 shrink-0 object-contain sm:h-10 sm:w-10"
              />
              <div className="min-w-0">
                <div className="truncate text-sm font-extrabold text-[#1B1B21] sm:text-base">
                  <span className="hidden min-[360px]:inline sm:hidden">مدیریت مکینه</span>
                  <span className="hidden sm:inline">پنل مدیریت {settings.name}</span>
                </div>
                <p className="hidden text-[11px] text-[#767680] md:block">
                  مدیریت یکپارچه سفارش‌ها، منو، تخفیف‌ها و گزارش مالی
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => updateSettings({ isOpen: !settings.isOpen })}
              className={`inline-flex shrink-0 items-center gap-1 rounded-2xl px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                settings.isOpen
                  ? 'bg-[#D4FFDC] text-[#002204]'
                  : 'bg-[#FFDAD6] text-[#BA1A20]'
              }`}
            >
              <ZoodexIcon name="store-status-clock.svg" className="h-3.5 w-3.5" />
              <span>{settings.isOpen ? 'باز' : 'بسته'}</span>
              <span className="hidden sm:inline">است</span>
            </button>
          </div>

          {/* Left: Clean Actions (PWA Install + Theme toggle + Storefront) */}
          <div className="flex shrink-0 items-center gap-1.5">
            {!pwa.isStandalone && (
              <button
                type="button"
                onClick={pwa.openInstallSheet}
                title="نصب پنل مدیریت روی ویندوز / موبایل (PWA)"
                aria-label="نصب اپلیکیشن (PWA)"
                className="inline-flex h-9 items-center gap-1.5 rounded-2xl bg-[#FFEDEB] px-2.5 text-xs font-bold text-[#7A0A0D] transition-colors hover:bg-[#FFDAD6] sm:px-3"
              >
                <Download className="h-4 w-4 shrink-0" />
                <span className="hidden lg:inline">نصب اپ</span>
              </button>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              title={theme === 'dark' ? 'تغییر به حالت روشن' : 'تغییر به حالت تاریک'}
              aria-label={theme === 'dark' ? 'حالت روشن' : 'حالت تاریک'}
              className={`flex h-9 w-9 items-center justify-center rounded-2xl transition-colors ${
                theme === 'dark'
                  ? 'bg-[#252B3D] text-[#FBBF24] hover:bg-[#2F3750]'
                  : 'bg-[#F5F6FB] text-[#46464F] hover:bg-[#EFF1F8]'
              }`}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={resetDemoData}
              title="بازنشانی داده‌های دمو"
              aria-label="بازنشانی داده‌های دمو"
              className="hidden h-9 w-9 items-center justify-center rounded-2xl bg-[#F5F6FB] hover:bg-[#EFF1F8] sm:flex"
            >
              <ZoodexIcon name="leading.svg" className="h-4 w-4 opacity-60 brightness-0" />
            </button>

            <button
              type="button"
              onClick={() => {
                setAppMode('customer');
                setChannel('android');
              }}
              className="hidden h-9 items-center rounded-2xl bg-[#D4FFDC] px-3 text-xs font-semibold text-[#002204] hover:bg-[#BCF0B4] md:inline-flex"
            >
              اپ اندروید (۳۰٪)
            </button>

            <button
              type="button"
              onClick={() => {
                setAppMode('customer');
                setChannel('web');
              }}
              className="inline-flex h-9 items-center gap-1 rounded-2xl bg-[#EFF2FF] px-3 text-xs font-bold text-[#3A4BA8] transition-colors hover:bg-[#DEE0FF] sm:px-3.5"
            >
              <span>فروشگاه</span>
              <ZoodexIcon name="chevron-l.svg" className="to-primary-filter h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Top Sticky Navigation Bar (Clean in-page /admin/* routing, solid surface) */}
        <div className="sticky top-[calc(64px+env(safe-area-inset-top))] z-20 hidden border-b border-[#E8EBF5] bg-white md:block">
          <nav
            aria-label="بخش‌های پنل مدیریت"
            className="flex h-14 items-center gap-1.5 overflow-x-auto px-5 py-1 hide-scrollbar"
          >
            {navItems.map((item) => {
              const active = page === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigatePage(item.id)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-2xl px-3.5 py-2 text-xs font-semibold transition-all lg:text-sm ${
                    active
                      ? 'bg-[#00105B] text-white shadow-xs'
                      : 'text-[#1B1B21] hover:bg-[#F5F6FB]'
                  }`}
                >
                  {item.id === 'settings' ? (
                    <Settings
                      className={`h-4 w-4 ${active ? 'text-white' : 'text-[#767680]'}`}
                    />
                  ) : (
                    <ZoodexIcon
                      name={item.icon}
                      className={`h-4 w-4 ${active ? 'to-white-filter' : 'opacity-65'}`}
                    />
                  )}
                  <span>{item.label}</span>
                  {item.badge && item.badge > 0 && (
                    <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#BA1A20] px-1.5 text-[10px] font-bold text-white">
                      {toPersianDigits(item.badge)}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* ===================== DEDICATED PAGE CONTENT ===================== */}
        <main className="px-3 py-4 sm:px-5 sm:py-5">
          {page === 'hub' ? (
            /* ========== LIVE OPERATIONAL DASHBOARD (/admin) ========== */
            <div className="space-y-4">
              {/* 1. Makineh Crimson VIP Live Summary Banner */}
              <section className="vip-crimson-card relative overflow-hidden rounded-3xl p-4 text-white sm:p-5">
                <ZoodexIcon
                  name="faded-ovals.svg"
                  className="to-white-filter pointer-events-none absolute right-0 bottom-0 w-72 opacity-20 sm:w-96"
                />

                <div className="relative z-10">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-5 shrink-0 items-center justify-center rounded-md bg-[#FAF3D3] px-2 text-[10px] font-black tracking-wider text-[#7A0A0D]">
                        VIP POS
                      </span>
                      <span className="text-xs font-semibold text-[#FFF8EC] sm:text-sm">
                        نمای لحظه‌ای عملکرد امروز فروشگاه
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {settings.melipayamak.enabled && (
                        <button
                          type="button"
                          onClick={() => navigatePage('customers')}
                          className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#FAF3D3] hover:bg-white/25"
                        >
                          <Radio className="h-3 w-3" />
                          <span>ملی پیامک متصل</span>
                        </button>
                      )}
                      {pendingCount > 0 && (
                        <button
                          type="button"
                          onClick={() => navigatePage('orders')}
                          className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-[#7A0A0D]"
                        >
                          {toPersianDigits(pendingCount)} سفارش جدید منتظر تأیید!
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 rounded-2xl bg-gradient-to-b from-white/25 to-white/15 text-center backdrop-blur-[2px] sm:grid-cols-4">
                    <button
                      type="button"
                      onClick={() => navigatePage('analytics')}
                      className="border-b border-l border-white/15 px-2 py-3 transition-colors hover:bg-white/10 sm:border-b-0"
                    >
                      <div className="text-[11px] text-white/80">فروش امروز</div>
                      <div className="mt-0.5 text-xs font-extrabold text-white sm:text-base">
                        {formatToman(todayStats.sales)}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigatePage('analytics')}
                      className="border-b border-white/15 px-2 py-3 transition-colors hover:bg-white/10 sm:border-b-0 sm:border-l"
                    >
                      <div className="text-[11px] text-white/80">سود خالص امروز</div>
                      <div className="mt-0.5 text-xs font-extrabold text-[#FAF3D3] sm:text-base">
                        {formatToman(todayStats.profit)}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigatePage('orders')}
                      className="border-l border-white/15 px-2 py-3 transition-colors hover:bg-white/10"
                    >
                      <div className="text-[11px] text-white/80">سفارش‌های امروز</div>
                      <div className="mt-0.5 text-xs font-extrabold text-white sm:text-base">
                        {toPersianDigits(todayStats.count)} سفارش
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigatePage('discounts')}
                      className="px-2 py-3 transition-colors hover:bg-white/10"
                    >
                      <div className="text-[11px] text-white/80">سهم اپ اندروید</div>
                      <div className="mt-0.5 text-xs font-extrabold text-white sm:text-base">
                        {toPersianDigits(todayStats.androidPct)}٪
                      </div>
                    </button>
                  </div>
                </div>
              </section>

              {/* 2. Bespoke Matte Tactile 4-Stage Pipeline Strip (Non-generic warm stone/matte palette) */}
              <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <button
                  type="button"
                  onClick={() => navigatePage('orders')}
                  className="matte-tile-pending flex items-center justify-between rounded-2xl px-4 py-3.5 text-right transition-transform duration-150 hover:-translate-y-0.5"
                >
                  <div>
                    <div className="text-xs font-semibold text-[#7A0A0D]">منتظر تأیید</div>
                    <div className="mt-1 text-2xl font-black text-[#590507] dark:text-[#FF8E93]">
                      {toPersianDigits(pendingCount)}
                    </div>
                  </div>
                  <div className="matte-recessed flex h-11 w-11 items-center justify-center rounded-2xl text-[#8E151A] dark:text-[#FF8E93]">
                    <Clock className="h-5 w-5" />
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => navigatePage('orders')}
                  className="matte-tile-kitchen flex items-center justify-between rounded-2xl px-4 py-3.5 text-right transition-transform duration-150 hover:-translate-y-0.5"
                >
                  <div>
                    <div className="text-xs font-semibold text-[#8A4D0D] dark:text-[#FBD38D]">
                      در حال پخت
                    </div>
                    <div className="mt-1 text-2xl font-black text-[#A65A0A] dark:text-[#FBBF24]">
                      {toPersianDigits(kitchenOrders.length)}
                    </div>
                  </div>
                  <div className="matte-recessed flex h-11 w-11 items-center justify-center rounded-2xl text-[#C26D14] dark:text-[#FBBF24]">
                    <ChefHat className="h-5 w-5" />
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => navigatePage('orders')}
                  className="matte-tile-courier flex items-center justify-between rounded-2xl px-4 py-3.5 text-right transition-transform duration-150 hover:-translate-y-0.5"
                >
                  <div>
                    <div className="text-xs font-semibold text-[#2E3C8C] dark:text-[#9DB0FF]">
                      در مسیر پیک
                    </div>
                    <div className="mt-1 text-2xl font-black text-[#1F2D75] dark:text-[#B9C7FF]">
                      {toPersianDigits(courierOrders.length)}
                    </div>
                  </div>
                  <div className="matte-recessed flex h-11 w-11 items-center justify-center rounded-2xl text-[#3A4BA8] dark:text-[#9DB0FF]">
                    <Bike className="h-5 w-5" />
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => navigatePage('orders')}
                  className="matte-tile-done flex items-center justify-between rounded-2xl px-4 py-3.5 text-right transition-transform duration-150 hover:-translate-y-0.5"
                >
                  <div>
                    <div className="text-xs font-semibold text-[#165734] dark:text-[#7CE8A5]">
                      تحویل‌شده
                    </div>
                    <div className="mt-1 text-2xl font-black text-[#0F4D2C] dark:text-[#7CE8A5]">
                      {toPersianDigits(deliveredOrders.length)}
                    </div>
                  </div>
                  <div className="matte-recessed flex h-11 w-11 items-center justify-center rounded-2xl text-[#1E6F43] dark:text-[#7CE8A5]">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                </button>
              </section>

              {/* 3. Main Operational Grid: Latest Live Orders (7 cols) + Sales Trend Mini Chart (5 cols) */}
              <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                {/* Latest Orders Feed (Upgraded larger, crystal-clear Order Number, Status Badge & Meta Row!) */}
                <div className="min-w-0 rounded-2xl border border-[#E3E6F3] bg-white p-4 lg:col-span-7">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <ZoodexIcon name="p-list.svg" className="to-primary-filter h-5 w-5" />
                      <h2 className="text-sm font-extrabold text-[#1B1B21] sm:text-[15px]">
                        آخرین سفارش‌های زنده
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigatePage('orders')}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#3A4BA8] hover:underline"
                    >
                      <span>مدیریت همه سفارش‌ها</span>
                      <ZoodexIcon name="chevron-l.svg" className="to-primary-filter h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="divide-y divide-[#F3F0F4]">
                    {orders.slice(0, 4).map((order) => (
                      <div
                        key={order.id}
                        className="flex flex-col gap-3 py-3.5 first:pt-1 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div
                          role="button"
                          tabIndex={0}
                          onClick={() => navigatePage('orders')}
                          onKeyDown={(e) => e.key === 'Enter' && navigatePage('orders')}
                          className="min-w-0 flex-1 cursor-pointer space-y-1.5"
                        >
                          {/* Enlarged Customer Name + Order Code + Status Pill */}
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-extrabold text-[#1B1B21] sm:text-[15px]">
                              {order.customerName}
                            </span>
                            <span className="rounded-lg bg-[#EFF2FF] px-2.5 py-0.5 text-xs font-extrabold tracking-wide text-[#3A4BA8]">
                              {order.orderNumber}
                            </span>
                            <span
                              className={`rounded-xl px-3 py-1 text-xs font-bold ${
                                order.status === 'pending'
                                  ? 'bg-[#FFDAD6] text-[#BA1A20]'
                                  : order.status === 'preparing' || order.status === 'confirmed'
                                  ? 'bg-[#FFF4E5] text-[#B54708]'
                                  : order.status === 'delivering'
                                  ? 'bg-[#EFF2FF] text-[#3A4BA8]'
                                  : order.status === 'delivered'
                                  ? 'bg-[#D4FFDC] text-[#002204]'
                                  : 'bg-[#F5F6FB] text-[#767680]'
                              }`}
                            >
                              {order.status === 'pending'
                                ? 'منتظر تأیید'
                                : order.status === 'confirmed'
                                ? 'تأییدشده'
                                : order.status === 'preparing'
                                ? 'در حال پخت'
                                : order.status === 'delivering'
                                ? 'در مسیر پیک'
                                : order.status === 'delivered'
                                ? 'تحویل شد'
                                : 'لغو'}
                            </span>
                          </div>

                          <div className="truncate text-xs text-[#46464F]">
                            {order.items
                              .map((i) => `${toPersianDigits(i.quantity)}× ${i.name}`)
                              .join('، ')}
                          </div>

                          {/* Enlarged, High-Visibility Meta Row (Time • Delivery Mode • Prominent Price) */}
                          <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs sm:text-[13px]">
                            <span className="rounded-lg bg-[#F5F6FB] px-2 py-0.5 font-semibold text-[#46464F]">
                              {formatTimePersian(order.createdAt)}
                            </span>
                            <span className="text-[#C7C5D0]">•</span>
                            <span className="font-semibold text-[#46464F]">
                              {order.deliveryMode === 'pickup'
                                ? 'تحویل حضوری'
                                : order.address?.zone || 'پیک اختصاصی'}
                            </span>
                            <span className="text-[#C7C5D0]">•</span>
                            <span className="text-sm font-black text-[#1B1B21]">
                              {formatToman(order.finalTotal)}
                            </span>
                          </div>
                        </div>

                        {/* Quick 1-Tap Kitchen Action directly from Dashboard */}
                        <div className="flex shrink-0 items-center gap-1.5">
                          {order.status === 'pending' ? (
                            <button
                              type="button"
                              onClick={() =>
                                updateOrderStatus(order.id, 'confirmed', {
                                  prepMinutes: settings.defaultPrepMinutes,
                                })
                              }
                              className="h-10 rounded-xl bg-[#3A4BA8] px-3.5 text-xs font-bold text-white hover:bg-[#2C3D9A]"
                            >
                              تأیید فوری ({toPersianDigits(settings.defaultPrepMinutes)} د)
                            </button>
                          ) : order.status === 'confirmed' ? (
                            <button
                              type="button"
                              onClick={() => updateOrderStatus(order.id, 'preparing')}
                              className="h-10 rounded-xl bg-[#FFF4E5] px-3.5 text-xs font-bold text-[#B54708] hover:bg-[#FFE4C2]"
                            >
                              شروع پخت
                            </button>
                          ) : order.status === 'preparing' ? (
                            <button
                              type="button"
                              onClick={() => updateOrderStatus(order.id, 'delivering')}
                              className="h-10 rounded-xl bg-[#EFF2FF] px-3.5 text-xs font-bold text-[#3A4BA8] hover:bg-[#DEE0FF]"
                            >
                              تحویل به پیک
                            </button>
                          ) : order.status === 'delivering' ? (
                            <button
                              type="button"
                              onClick={() => updateOrderStatus(order.id, 'delivered')}
                              className="h-10 rounded-xl bg-[#D4FFDC] px-3.5 text-xs font-bold text-[#002204] hover:bg-[#BCF0B4]"
                            >
                              ثبت تحویل
                            </button>
                          ) : null}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Live Sales & Profit Mini Analytics Widget */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => navigatePage('analytics')}
                  onKeyDown={(e) => e.key === 'Enter' && navigatePage('analytics')}
                  className="matte-widget-surface group flex min-w-0 cursor-pointer flex-col justify-between rounded-2xl p-4 transition-transform duration-150 hover:-translate-y-0.5 lg:col-span-5"
                >
                  <div>
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <div>
                        <h2 className="text-sm font-extrabold text-[#1B1B21] group-hover:text-[#3A4BA8]">
                          خلاصه گزارش فروش هفته
                        </h2>
                        <p className="text-xs text-[#46464F]">
                          حاشیه سود امروز:{' '}
                          <strong className="text-[#067647]">
                            {toPersianDigits(todayStats.marginPct)}٪
                          </strong>
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#D4FFDC] px-2.5 py-0.5 text-[11px] font-bold text-[#002204]">
                        <TrendingUp className="h-3.5 w-3.5" />
                        +۲۲٪
                      </span>
                    </div>

                    <div className="matte-recessed mt-2 h-44 w-full rounded-2xl p-2" dir="ltr">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                          data={miniSalesData}
                          margin={{ top: 8, right: 4, left: 4, bottom: 0 }}
                        >
                          <defs>
                            <linearGradient id="hubSalesGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#3A4BA8" stopOpacity={0.35} />
                              <stop offset="95%" stopColor="#3A4BA8" stopOpacity={0.02} />
                            </linearGradient>
                          </defs>
                          <XAxis
                            dataKey="day"
                            tick={{ fontSize: 10, fill: '#767680' }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <Tooltip
                            formatter={(val: number, name: string) => [
                              `${toPersianDigits(val.toLocaleString('en-US'))} هزار تومان`,
                              name === 'sales' ? 'فروش' : 'سود',
                            ]}
                          />
                          <Area
                            type="monotone"
                            dataKey="sales"
                            stroke="#3A4BA8"
                            strokeWidth={2.4}
                            fill="url(#hubSalesGrad)"
                          />
                          <Area
                            type="monotone"
                            dataKey="profit"
                            stroke="#7A0A0D"
                            strokeWidth={2.2}
                            fill="none"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between pt-2 text-xs font-semibold text-[#46464F]">
                    <span>مشاهده تحلیل کامل، ساعات اوج و خروجی اکسل</span>
                    <ZoodexIcon name="chevron-l.svg" className="to-primary-filter h-4 w-4" />
                  </div>
                </div>
              </section>

              {/* 4. Bespoke Matte Tactile Bottom Operational Widgets */}
              <section className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
                {/* Courier & Delivery Status Matte Slate Card */}
                <button
                  type="button"
                  onClick={() => navigatePage('settings')}
                  className="matte-widget-surface-slate group flex flex-col justify-between rounded-2xl p-4 text-right transition-transform duration-150 hover:-translate-y-0.5"
                >
                  <div className="w-full">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-extrabold text-[#1B1B21] group-hover:text-[#3A4BA8]">
                        وضعیت پیک و محدوده‌های ارسال
                      </span>
                      <span className="matte-recessed flex h-9 w-9 items-center justify-center rounded-xl">
                        <ZoodexIcon name="outline-motor.svg" className="to-primary-filter h-5 w-5" />
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs">
                      <div className="matte-recessed rounded-xl p-3">
                        <div className="text-[11px] font-medium text-[#767680]">ارسال با پیک</div>
                        <div className="mt-1 text-sm font-black text-[#1B1B21]">
                          {toPersianDigits(todayStats.deliveryCount)} سفارش
                        </div>
                      </div>
                      <div className="matte-recessed rounded-xl p-3">
                        <div className="text-[11px] font-medium text-[#767680]">تحویل حضوری</div>
                        <div className="mt-1 text-sm font-black text-[#1B1B21]">
                          {toPersianDigits(todayStats.pickupCount)} سفارش
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3.5 flex w-full items-center justify-between border-t border-black/[0.06] pt-2.5 text-xs font-medium text-[#46464F] dark:border-white/10">
                    <span>
                      {toPersianDigits(activeZonesCount)} محدوده فعال • رایگان بالای{' '}
                      {formatToman(settings.freeDeliveryThreshold, false)}
                    </span>
                    <ZoodexIcon name="chevron-l.svg" className="h-4 w-4 opacity-60" />
                  </div>
                </button>

                {/* Menu Stock & Active Discounts Warm Makineh Matte Card */}
                <div className="matte-widget-surface-warm flex flex-col justify-between rounded-2xl p-4">
                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={() => navigatePage('menu')}
                      className="matte-recessed flex w-full items-center justify-between rounded-xl p-3 text-right transition-colors hover:bg-white"
                    >
                      <div>
                        <div className="text-sm font-extrabold text-[#1B1B21]">وضعیت منو و موجودی</div>
                        <div className="mt-1 text-xs text-[#46464F]">
                          {toPersianDigits(availableProductsCount)} موجود در{' '}
                          {toPersianDigits(categories.length)} دسته
                          {unavailableProductsCount > 0 && (
                            <span className="mr-1 font-bold text-[#BA1A20]">
                              ({toPersianDigits(unavailableProductsCount)} ناموجود)
                            </span>
                          )}
                        </div>
                      </div>
                      <ZoodexIcon name="chevron-l.svg" className="to-primary-filter h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => navigatePage('discounts')}
                      className="matte-recessed flex w-full items-center justify-between rounded-xl p-3 text-right transition-colors hover:bg-white"
                    >
                      <div>
                        <div className="text-sm font-extrabold text-[#7A0A0D]">
                          قوانین تخفیف فعال ({toPersianDigits(activeDiscounts.length)})
                        </div>
                        <div className="mt-1 text-xs text-[#46464F]">
                          اپ اندروید ۳۰٪ • وب‌سایت ۱۰٪ • خرید اول و کوپن
                        </div>
                      </div>
                      <ZoodexIcon name="chevron-l.svg" className="to-error-filter h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Melipayamak & Latest SMS Matte Surface Card */}
                <button
                  type="button"
                  onClick={() => navigatePage('customers')}
                  className="matte-widget-surface group flex flex-col justify-between rounded-2xl p-4 text-right transition-transform duration-150 hover:-translate-y-0.5"
                >
                  <div className="w-full">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-extrabold text-[#1B1B21] group-hover:text-[#3A4BA8]">
                        درگاه ملی پیامک و مشتریان
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          settings.melipayamak.enabled
                            ? 'bg-[#D4FFDC] text-[#002204]'
                            : 'bg-[#FFDAD6] text-[#BA1A20]'
                        }`}
                      >
                        {settings.melipayamak.enabled ? 'متصل' : 'خاموش'}
                      </span>
                    </div>

                    <div className="matte-recessed mt-3 rounded-xl p-3 text-xs">
                      <div className="flex items-center justify-between font-bold text-[#00105B]">
                        <span>
                          اعتبار: {formatNumberFa(settings.melipayamak.creditRemaining)} پیامک
                        </span>
                        <span className="is-ltr text-[11px] text-[#767680]">
                          {settings.melipayamak.senderNumber}
                        </span>
                      </div>
                      {latestSms && (
                        <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-[#46464F]">
                          آخرین ارسال: {latestSms.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-3.5 flex w-full items-center justify-between border-t border-black/[0.06] pt-2.5 text-xs font-medium text-[#46464F] dark:border-white/10">
                    <span>تنظیمات پترن‌ها و ارسال پیامک گروهی</span>
                    <ZoodexIcon name="chevron-l.svg" className="h-4 w-4 opacity-60" />
                  </div>
                </button>
              </section>
            </div>
          ) : page === 'orders' ? (
            <LiveOrdersBoard />
          ) : page === 'menu' ? (
            <MenuManager />
          ) : page === 'discounts' ? (
            <DiscountEngineManager />
          ) : page === 'analytics' ? (
            <SalesAnalyticsPage />
          ) : page === 'customers' ? (
            <CustomersAndSmsPage />
          ) : (
            <StoreSettingsPage />
          )}
        </main>
      </div>

      {/* Zoodex-Style Fixed Bottom Navigation on Mobile (<768px) with "بیشتر" Drawer & Safe-Area Support */}
      <nav
        aria-label="ناوبری موبایل مدیریت"
        className="sh-t fixed right-0 bottom-0 left-0 z-40 grid min-h-[76px] grid-cols-5 bg-white pt-2 pb-[calc(1rem+env(safe-area-inset-bottom))] md:hidden"
      >
        {mobileNavItems.map((item) => {
          const active = !moreSheetOpen && page === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setMoreSheetOpen(false);
                navigatePage(item.id);
              }}
              className="flex flex-col items-center justify-center gap-1 focus:outline-none"
            >
              <div className="relative flex h-7 w-7 items-center justify-center">
                <ZoodexIcon
                  name={item.icon}
                  className={`h-6 w-6 transition-all ${active ? 'to-primary-filter' : 'opacity-65'}`}
                />
                {item.badge && item.badge > 0 && (
                  <span className="absolute -top-1 -left-2 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#BA1A20] px-1 text-[9px] font-bold text-white">
                    {toPersianDigits(item.badge)}
                  </span>
                )}
              </div>
              <span
                className={`text-[11px] ${
                  active ? 'font-bold text-[#3A4BA8]' : 'font-normal text-[#ACAAAF]'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}

        {/* 5th Tab: "بیشتر" opens clean AdaptiveSheet for SMS, Discounts, Settings & Quick Controls */}
        <button
          type="button"
          onClick={() => setMoreSheetOpen(true)}
          aria-expanded={moreSheetOpen}
          aria-haspopup="dialog"
          className="flex flex-col items-center justify-center gap-1 focus:outline-none"
        >
          <div className="relative flex h-7 w-7 items-center justify-center">
            <ZoodexIcon
              name="more-menu.svg"
              className={`h-6 w-6 transition-all ${
                isMoreSectionActive ? 'to-primary-filter' : 'opacity-65'
              }`}
            />
          </div>
          <span
            className={`text-[11px] ${
              isMoreSectionActive ? 'font-bold text-[#3A4BA8]' : 'font-normal text-[#ACAAAF]'
            }`}
          >
            بیشتر
          </span>
        </button>
      </nav>

      {/* Mobile Admin "بیشتر" Sheet — Uncluttered hub for SMS/Customers, Discounts, Settings & Quick Tools */}
      <AdaptiveSheet
        open={moreSheetOpen}
        onClose={() => setMoreSheetOpen(false)}
        title="بیشتر — سایر بخش‌های مدیریت"
        zIndexClass="z-[70]"
      >
        <div className="space-y-4">
          {/* Primary Admin Sections */}
          <div className="space-y-2.5">
            <div className="px-1 text-xs font-bold text-[#767680]">بخش‌های تکمیلی مدیریت</div>

            <button
              type="button"
              onClick={() => {
                setMoreSheetOpen(false);
                navigatePage('customers');
              }}
              className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-3.5 text-right transition-colors ${
                page === 'customers'
                  ? 'border-[#3A4BA8] bg-[#EFF2FF]'
                  : 'border-[#E3E6F3] bg-[#F5F6FB] hover:bg-[#EFF2FF]'
              }`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white shadow-2xs">
                  <ZoodexIcon name="p-user.svg" className="to-primary-filter h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-[#1B1B21]">
                      مشتریان و درگاه ملی پیامک
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        settings.melipayamak.enabled
                          ? 'bg-[#D4FFDC] text-[#002204]'
                          : 'bg-[#FFDAD6] text-[#BA1A20]'
                      }`}
                    >
                      {settings.melipayamak.enabled ? 'متصل' : 'خاموش'}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-[#767680]">
                    تنظیمات پترن، اعتبار {formatNumberFa(settings.melipayamak.creditRemaining)} پیامک و باشگاه مشتریان
                  </p>
                </div>
              </div>
              <ZoodexIcon name="chevron-l.svg" className="h-4 w-4 shrink-0 opacity-60" />
            </button>

            <button
              type="button"
              onClick={() => {
                setMoreSheetOpen(false);
                navigatePage('discounts');
              }}
              className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-3.5 text-right transition-colors ${
                page === 'discounts'
                  ? 'border-[#3A4BA8] bg-[#EFF2FF]'
                  : 'border-[#E3E6F3] bg-[#F5F6FB] hover:bg-[#EFF2FF]'
              }`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white shadow-2xs">
                  <ZoodexIcon name="p-percent.svg" className="to-error-filter h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-[#1B1B21]">
                      موتور هوشمند تخفیف‌ها
                    </span>
                    <span className="rounded-full bg-[#FFEDEB] px-2 py-0.5 text-[10px] font-bold text-[#7A0A0D]">
                      {toPersianDigits(activeDiscounts.length)} فعال
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-[#767680]">
                    تخفیف اپ اندروید ۳۰٪، وب‌سایت ۱۰٪، خرید اول و کد کوپن
                  </p>
                </div>
              </div>
              <ZoodexIcon name="chevron-l.svg" className="h-4 w-4 shrink-0 opacity-60" />
            </button>

            <button
              type="button"
              onClick={() => {
                setMoreSheetOpen(false);
                navigatePage('settings');
              }}
              className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-3.5 text-right transition-colors ${
                page === 'settings'
                  ? 'border-[#3A4BA8] bg-[#EFF2FF]'
                  : 'border-[#E3E6F3] bg-[#F5F6FB] hover:bg-[#EFF2FF]'
              }`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-[#3A4BA8] shadow-2xs">
                  <Settings className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-extrabold text-[#1B1B21]">
                    تنظیمات فروشگاه، پیک، درگاه و پرینتر
                  </div>
                  <p className="mt-0.5 truncate text-xs text-[#767680]">
                    ساعات کاری، زرین‌پال، محدوده‌های ارسال و پرینتر فیش حرارتی
                  </p>
                </div>
              </div>
              <ZoodexIcon name="chevron-l.svg" className="h-4 w-4 shrink-0 opacity-60" />
            </button>
          </div>

          {/* Quick Utility Actions */}
          <div className="space-y-2.5 border-t border-[#F3F0F4] pt-4">
            <div className="px-1 text-xs font-bold text-[#767680]">ابزارهای سریع</div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => updateSettings({ isOpen: !settings.isOpen })}
                className={`flex items-center justify-center gap-2 rounded-2xl px-3 py-3 text-xs font-bold transition-colors ${
                  settings.isOpen
                    ? 'bg-[#D4FFDC] text-[#002204]'
                    : 'bg-[#FFDAD6] text-[#BA1A20]'
                }`}
              >
                <ZoodexIcon name="store-status-clock.svg" className="h-4 w-4" />
                <span>فروشگاه {settings.isOpen ? 'باز است' : 'بسته است'}</span>
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                className="flex items-center justify-center gap-2 rounded-2xl bg-[#F5F6FB] px-3 py-3 text-xs font-bold text-[#1B1B21] transition-colors hover:bg-[#EFF2FF]"
              >
                {theme === 'dark' ? (
                  <Sun className="h-4 w-4 text-[#FBBF24]" />
                ) : (
                  <Moon className="h-4 w-4 text-[#3A4BA8]" />
                )}
                <span>{theme === 'dark' ? 'حالت روشن' : 'حالت تاریک'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMoreSheetOpen(false);
                  setAppMode('customer');
                  setChannel('android');
                }}
                className="flex items-center justify-center gap-2 rounded-2xl bg-[#F5F6FB] px-3 py-3 text-xs font-bold text-[#067647] transition-colors hover:bg-[#D4FFDC]"
              >
                <Smartphone className="h-4 w-4" />
                <span>پیش‌نمایش اپ (۳۰٪)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMoreSheetOpen(false);
                  resetDemoData();
                }}
                className="flex items-center justify-center gap-2 rounded-2xl bg-[#F5F6FB] px-3 py-3 text-xs font-bold text-[#46464F] transition-colors hover:bg-[#FFDAD6] hover:text-[#BA1A20]"
              >
                <RotateCcw className="h-4 w-4" />
                <span>بازنشانی دمو</span>
              </button>
            </div>

            {!pwa.isStandalone && (
              <button
                type="button"
                onClick={() => {
                  setMoreSheetOpen(false);
                  pwa.openInstallSheet();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#FFEDEB] px-4 py-3 text-xs font-extrabold text-[#7A0A0D] transition-colors hover:bg-[#FFDAD6]"
              >
                <Download className="h-4 w-4" />
                <span>نصب پنل مدیریت به‌عنوان اپلیکیشن (PWA)</span>
              </button>
            )}
          </div>
        </div>
      </AdaptiveSheet>
    </div>
  );
};
