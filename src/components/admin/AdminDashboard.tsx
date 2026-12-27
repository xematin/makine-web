import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ExternalLink, Radio, Settings } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { AdminPage } from '../../types';
import { formatToman, toPersianDigits } from '../../utils/persian';
import { ZoodexIcon } from '../ui/ZoodexIcon';
import { LiveOrdersBoard } from './LiveOrdersBoard';
import { DiscountEngineManager } from './DiscountEngineManager';
import { MenuManager } from './MenuManager';
import { SalesAnalyticsPage } from './SalesAnalyticsPage';
import { CustomersAndSmsPage } from './CustomersAndSmsPage';
import { StoreSettingsPage } from './StoreSettingsPage';

const VALID_PAGES: AdminPage[] = [
  'hub',
  'orders',
  'menu',
  'discounts',
  'analytics',
  'customers',
  'settings',
];

function getInitialAdminPage(): AdminPage {
  try {
    const param = new URLSearchParams(window.location.search).get('page') as AdminPage | null;
    if (param && VALID_PAGES.includes(param)) return param;
  } catch {
    // ignore
  }
  return 'hub';
}

export const AdminDashboard: React.FC = () => {
  const {
    settings,
    activeLogoFile,
    updateSettings,
    orders,
    products,
    categories,
    discountRules,
    customers,
    smsLogs,
    setAppMode,
    setChannel,
    setShowLogoShowcase,
    resetDemoData,
  } = useApp();

  const [page, setPage] = useState<AdminPage>(() => getInitialAdminPage());

  const navigatePage = useCallback((nextPage: AdminPage) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('view', 'admin');
      url.searchParams.set('page', nextPage);
      window.history.pushState({ adminPage: nextPage }, '', url.toString());
    } catch {
      // ignore history errors
    }
  }, []);

  useEffect(() => {
    const handlePop = () => {
      setPage(getInitialAdminPage());
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  const pendingCount = orders.filter((o) => o.status === 'pending').length;
  const activeOrdersCount = orders.filter((o) =>
    ['pending', 'confirmed', 'preparing', 'delivering'].includes(o.status)
  ).length;
  const activeDiscountsCount = discountRules.filter((r) => r.enabled).length;
  const unavailableProductsCount = products.filter((p) => !p.available).length;

  const todayStats = useMemo(() => {
    const valid = orders.filter((o) => o.status !== 'rejected');
    const sales = valid.reduce((s, o) => s + o.finalTotal, 0);
    const profit = valid.reduce((s, o) => s + o.estimatedProfit, 0);
    const androidCount = valid.filter((o) => o.channel === 'android').length;
    const androidPct = valid.length > 0 ? Math.round((androidCount / valid.length) * 100) : 0;
    return { sales, profit, count: valid.length, androidPct };
  }, [orders]);

  const moduleCards: {
    id: Exclude<AdminPage, 'hub'>;
    title: string;
    subtitle: string;
    metric: string;
    icon: string;
    accentBg: string;
    badge?: string;
  }[] = [
    {
      id: 'orders',
      title: 'سفارش‌های لحظه‌ای و صندوق',
      subtitle: 'تأیید و زمان‌دهی به مشتری، مراحل پخت و ارسال، چاپ فیش و ثبت سفارش تلفنی',
      metric: `${toPersianDigits(activeOrdersCount)} سفارش جاری`,
      icon: 'p-list.svg',
      accentBg: 'bg-[#EFF2FF]',
      badge: pendingCount > 0 ? `${toPersianDigits(pendingCount)} جدید` : undefined,
    },
    {
      id: 'menu',
      title: 'منو، قیمت‌ها، دسته‌بندی و سئو',
      subtitle: 'تغییر سریع قیمت و موجودی، مدیریت دسته‌بندی، آپلود خودکار WebP و سئو هر غذا',
      metric: `${toPersianDigits(products.length)} غذا در ${toPersianDigits(categories.length)} دسته`,
      icon: 'collection.svg',
      accentBg: 'bg-[#FFF4E5]',
      badge:
        unavailableProductsCount > 0
          ? `${toPersianDigits(unavailableProductsCount)} ناموجود`
          : undefined,
    },
    {
      id: 'discounts',
      title: 'موتور هوشمند تخفیف‌ها',
      subtitle: 'تخفیف مجزا اپ اندروید (۳۰٪) و سایت (۱۰٪)، تعدادی، ساعتی، خرید اول/دوم و کوپن',
      metric: `${toPersianDigits(activeDiscountsCount)} قانون فعال`,
      icon: 'p-percent.svg',
      accentBg: 'bg-[#FFEDEB]',
    },
    {
      id: 'analytics',
      title: 'گزارش فروش و سود مجلل',
      subtitle: 'نمودار فروش و سود خالص، ساعات اوج سفارش، پرفروش‌ترین غذاها و خروجی اکسل',
      metric: `فروش امروز: ${formatToman(todayStats.sales)}`,
      icon: 'prime-group.svg',
      accentBg: 'bg-[#ECFDF3]',
    },
    {
      id: 'customers',
      title: 'مشتریان و درگاه ملی پیامک',
      subtitle: 'تنظیمات کامل وب‌سرویس ملی پیامک، پترن خدماتی OTP و مراحل سفارش، باشگاه VIP',
      metric: `${toPersianDigits(customers.length)} مشتری • ${toPersianDigits(smsLogs.length)} پیامک`,
      icon: 'p-user.svg',
      accentBg: 'bg-[#F3E8FF]',
      badge: settings.melipayamak.enabled ? 'ملی پیامک متصل' : undefined,
    },
    {
      id: 'settings',
      title: 'تنظیمات فروشگاه، پیک و درگاه',
      subtitle: 'مشخصات و ساعات کاری، محدوده و تعرفه پیک، درگاه پرداخت آنلاین و پرینتر حرارتی',
      metric: `${toPersianDigits(settings.deliveryZones.length)} محدوده ارسال`,
      icon: 'more-menu.svg',
      accentBg: 'bg-[#F1F5F9]',
    },
  ];

  const currentModuleMeta = moduleCards.find((m) => m.id === page);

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
    { id: 'customers', label: 'پیامک', icon: 'p-user.svg' },
  ];

  return (
    <div className="min-h-screen bg-[#F3F4F6] pb-24 md:pb-8">
      {/* Centered White Zoodex Surface */}
      <div className="mx-auto min-h-screen max-w-[1120px] bg-white shadow-sm">
        {/* Dedicated Contextual 64px Sticky Header */}
        <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between gap-2 border-b-[0.5px] border-[#EAECEF] bg-white/95 px-3 backdrop-blur-xs sm:px-5">
          {page === 'hub' ? (
            /* HUB HEADER */
            <div className="flex min-w-0 items-center gap-2.5">
              <img
                src={activeLogoFile}
                alt={settings.name}
                className="h-9 w-9 shrink-0 object-contain sm:h-10 sm:w-10"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="truncate text-sm font-extrabold text-[#1B1B21] sm:text-base">
                    <span className="sm:hidden">مدیریت مکینه</span>
                    <span className="hidden sm:inline">پنل مدیریت {settings.name}</span>
                  </h1>
                  <button
                    type="button"
                    onClick={() => updateSettings({ isOpen: !settings.isOpen })}
                    className={`inline-flex shrink-0 items-center gap-1 rounded-2xl px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${
                      settings.isOpen
                        ? 'bg-[#D4FFDC] text-[#002204]'
                        : 'bg-[#FFDAD6] text-[#BA1A20]'
                    }`}
                  >
                    <ZoodexIcon name="store-status-clock.svg" className="h-3.5 w-3.5" />
                    <span>{settings.isOpen ? 'باز است' : 'بسته است'}</span>
                  </button>
                </div>
                <p className="hidden text-[11px] text-[#767680] md:block">
                  هر بخش در صفحه مجزا و با آدرس اختصاصی برای مدیریت سریع و بی‌دردسر باز می‌شود
                </p>
              </div>
            </div>
          ) : (
            /* DEDICATED SUB-PAGE HEADER (Back to Hub + Page Title) */
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => navigatePage('hub')}
                aria-label="بازگشت به صفحه اصلی مدیریت"
                className="flex h-10 items-center gap-1 rounded-2xl bg-[#F5F6FB] px-2.5 text-xs font-bold text-[#00105B] transition-colors hover:bg-[#EFF2FF] sm:px-3"
              >
                <ZoodexIcon name="chevron-r.svg" className="h-4 w-4" />
                <span className="hidden sm:inline">داشبورد</span>
              </button>

              <div className="min-w-0">
                <h1 className="truncate text-sm font-extrabold text-[#1B1B21] sm:text-base">
                  {currentModuleMeta?.title}
                </h1>
                <p className="hidden truncate text-[11px] text-[#767680] lg:block">
                  {currentModuleMeta?.subtitle}
                </p>
              </div>
            </div>
          )}

          {/* Left Header Actions */}
          <div className="flex shrink-0 items-center gap-1.5">
            {page !== 'hub' && (
              <a
                href={`/?view=admin&page=${page}`}
                target="_blank"
                rel="noreferrer"
                title="باز کردن این بخش در تب مجزای مرورگر"
                className="hidden h-9 items-center gap-1.5 rounded-2xl border border-[#E3E6F3] bg-white px-3 text-xs font-semibold text-[#46464F] hover:bg-[#F5F6FB] sm:inline-flex"
              >
                <ExternalLink className="h-3.5 w-3.5 text-[#3A4BA8]" />
                <span>تب جدید</span>
              </a>
            )}

            {page === 'hub' && (
              <>
                <button
                  type="button"
                  onClick={() => setShowLogoShowcase(true)}
                  className="hidden h-9 items-center rounded-2xl bg-[#F5F6FB] px-3 text-xs font-medium text-[#46464F] hover:bg-[#EFF1F8] lg:inline-flex"
                >
                  لوگوها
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
              </>
            )}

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

        {/* Subtle Desktop Quick-Page Breadcrumb Switcher when inside a dedicated sub-page */}
        {page !== 'hub' && (
          <div className="hidden border-b border-[#F3F0F4] bg-[#FAFBFD] px-5 py-2 md:block">
            <nav aria-label="جابه جایی بین صفحات مدیریت" className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar">
              <button
                type="button"
                onClick={() => navigatePage('hub')}
                className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-[#46464F] hover:bg-white"
              >
                <ZoodexIcon name="p-home.svg" className="h-3.5 w-3.5 opacity-65" />
                <span>داشبورد اصلی</span>
              </button>
              <span className="text-[#C8C5CA]">/</span>
              {moduleCards.map((m) => {
                const active = page === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => navigatePage(m.id)}
                    className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[#00105B] text-white'
                        : 'text-[#46464F] hover:bg-white'
                    }`}
                  >
                    <ZoodexIcon
                      name={m.icon}
                      className={`h-3.5 w-3.5 ${active ? 'to-white-filter' : 'opacity-65'}`}
                    />
                    <span>{m.title.split('،')[0]}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        )}

        {/* ===================== PAGE CONTENT ===================== */}
        <main className="px-3 py-4 sm:px-5 sm:py-5">
          {page === 'hub' ? (
            <div className="space-y-5">
              {/* Makineh Crimson VIP POS Hero Summary (ONLY on Hub Home Page — keeps every sub-page spacious!) */}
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
                        خلاصه لحظه‌ای عملکرد امروز فروشگاه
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
                          {toPersianDigits(pendingCount)} سفارش جدید!
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 rounded-2xl bg-gradient-to-b from-white/25 to-white/15 text-center backdrop-blur-[2px] sm:grid-cols-4">
                    <div className="border-b border-l border-white/15 px-2 py-3 sm:border-b-0">
                      <div className="text-[11px] text-white/80">فروش امروز</div>
                      <div className="mt-0.5 text-xs font-extrabold text-white sm:text-base">
                        {formatToman(todayStats.sales)}
                      </div>
                    </div>
                    <div className="border-b border-white/15 px-2 py-3 sm:border-b-0 sm:border-l">
                      <div className="text-[11px] text-white/80">سود خالص امروز</div>
                      <div className="mt-0.5 text-xs font-extrabold text-[#FAF3D3] sm:text-base">
                        {formatToman(todayStats.profit)}
                      </div>
                    </div>
                    <div className="border-l border-white/15 px-2 py-3">
                      <div className="text-[11px] text-white/80">منتظر تأیید</div>
                      <div className="mt-0.5 text-xs font-extrabold text-white sm:text-base">
                        {toPersianDigits(pendingCount)} سفارش
                      </div>
                    </div>
                    <div className="px-2 py-3">
                      <div className="text-[11px] text-white/80">سهم اپ اندروید</div>
                      <div className="mt-0.5 text-xs font-extrabold text-white sm:text-base">
                        {toPersianDigits(todayStats.androidPct)}٪
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Urgent Pending Alert Strip if any order is waiting */}
              {pendingCount > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-[#7A0A0D] bg-[#FFF5F5] px-4 py-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#7A0A0D] sm:text-sm">
                    <ZoodexIcon name="store-status-clock.svg" className="to-error-filter h-5 w-5" />
                    <span>
                      {toPersianDigits(pendingCount)} سفارش جدید دریافت شده و منتظر تأیید و اعلام زمان
                      است!
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigatePage('orders')}
                    className="h-9 rounded-xl bg-[#7A0A0D] px-4 text-xs font-bold text-white hover:bg-[#590507]"
                  >
                    مشاهده و تأیید سفارش‌ها
                  </button>
                </div>
              )}

              {/* 6 Dedicated Module Launcher Cards (Each opens its own dedicated page OR new browser tab!) */}
              <section>
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-sm font-extrabold text-[#1B1B21] sm:text-base">
                    بخش‌های مدیریتی (هر بخش در صفحه مجزا)
                  </h2>
                  <span className="text-[11px] text-[#767680]">
                    برای مدیریت هم‌زمان می‌توانید هر بخش را در تب جدید باز کنید
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                  {moduleCards.map((card) => (
                    <div
                      key={card.id}
                      className="group flex flex-col justify-between rounded-2xl border border-[#E3E6F3] bg-white p-4 transition-all hover:border-[#3A4BA8] hover:shadow-[0_8px_24px_rgba(58,75,168,0.09)]"
                    >
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => navigatePage(card.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            navigatePage(card.id);
                          }
                        }}
                        className="cursor-pointer space-y-3 focus:outline-none"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div
                            className={`flex h-12 w-12 items-center justify-center rounded-2xl ${card.accentBg}`}
                          >
                            {card.id === 'settings' ? (
                              <Settings className="h-6 w-6 text-[#3A4BA8]" />
                            ) : (
                              <ZoodexIcon
                                name={card.icon}
                                className="to-primary-filter h-6 w-6"
                              />
                            )}
                          </div>
                          {card.badge && (
                            <span className="rounded-full bg-[#FFEDEB] px-2.5 py-0.5 text-[10px] font-bold text-[#7A0A0D]">
                              {card.badge}
                            </span>
                          )}
                        </div>

                        <div>
                          <h3 className="text-sm font-extrabold text-[#1B1B21] group-hover:text-[#3A4BA8]">
                            {card.title}
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-[#767680]">
                            {card.subtitle}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-[#F3F0F4] pt-3">
                        <span className="text-[11px] font-bold text-[#00105B]">{card.metric}</span>

                        <div className="flex items-center gap-1.5">
                          <a
                            href={`/?view=admin&page=${card.id}`}
                            target="_blank"
                            rel="noreferrer"
                            title="باز کردن در تب جدید"
                            className="inline-flex h-8 items-center gap-1 rounded-xl bg-[#F5F6FB] px-2.5 text-[11px] font-semibold text-[#46464F] hover:bg-[#EFF2FF] hover:text-[#3A4BA8]"
                          >
                            <ExternalLink className="h-3 w-3" />
                            <span>تب جدید</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => navigatePage(card.id)}
                            className="inline-flex h-8 items-center gap-1 rounded-xl bg-[#3A4BA8] px-3 text-[11px] font-bold text-white hover:bg-[#2C3D9A]"
                          >
                            <span>ورود</span>
                            <ZoodexIcon
                              name="chevron-l.svg"
                              className="to-white-filter h-3.5 w-3.5"
                            />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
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

      {/* Zoodex-Style Fixed Bottom Navigation on Mobile (<768px) */}
      <nav
        aria-label="ناوبری موبایل مدیریت"
        className="sh-t fixed right-0 bottom-0 left-0 z-40 grid h-[76px] grid-cols-5 bg-white pt-2 pb-4 md:hidden"
      >
        {mobileNavItems.map((item) => {
          const active = page === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigatePage(item.id)}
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
      </nav>
    </div>
  );
};
