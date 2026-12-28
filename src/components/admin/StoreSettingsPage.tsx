import React, { useCallback, useEffect, useState } from 'react';
import {
  BellRing,
  CreditCard,
  MapPin,
  Plus,
  Printer,
  Store,
  Trash2,
  Volume2,
} from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { DeliveryZone } from '../../types';
import { formatToman, toPersianDigits } from '../../utils/persian';
import { CustomSelect } from '../ui/CustomSelect';
import { FormattedNumberInput } from '../ui/FormattedNumberInput';
import { ZoodexIcon } from '../ui/ZoodexIcon';
import { buildSampleTestOrder, printThermalReceipt } from '../../utils/posHardware';

type SettingsSection = null | 'store' | 'payment' | 'delivery' | 'printer';

const PROVIDER_LABELS: Record<string, string> = {
  zarinpal: 'زرین‌پال',
  zibal: 'زیبال',
  idpay: 'آیدی‌پی',
  sep: 'سامان سپ',
};

function resolveSettingsSubSection(): SettingsSection {
  const p = window.location.pathname.replace(/\/+$/, '');
  if (p === '/admin/settings/store') return 'store';
  if (p === '/admin/settings/payment') return 'payment';
  if (p === '/admin/settings/delivery') return 'delivery';
  if (p === '/admin/settings/printer') return 'printer';
  return null;
}

export const StoreSettingsPage: React.FC = () => {
  const {
    settings,
    updateSettings,
    activeLogoFile,
    setShowLogoShowcase,
    playOrderChime,
    pushToast,
  } = useApp();

  const [activeSection, setActiveSection] = useState<SettingsSection>(() =>
    resolveSettingsSubSection()
  );

  const [newZoneName, setNewZoneName] = useState('');
  const [newZoneKm, setNewZoneKm] = useState(5);
  const [newZoneFee, setNewZoneFee] = useState(60000);
  const [newZoneMin, setNewZoneMin] = useState(250000);

  const openSection = useCallback((sec: SettingsSection) => {
    setActiveSection(sec);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    try {
      const target = sec ? `/admin/settings/${sec}` : '/admin/settings';
      if (window.location.pathname !== target) {
        window.history.pushState({ settingsSection: sec }, '', target);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const onPop = () => setActiveSection(resolveSettingsSubSection());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const pg = settings.paymentGateway;
  const pos = settings.posConfig;
  const activeZonesCount = settings.deliveryZones.filter((z) => z.enabled).length;

  const updateZone = (id: string, patch: Partial<DeliveryZone>) => {
    updateSettings({
      deliveryZones: settings.deliveryZones.map((z) => (z.id === id ? { ...z, ...patch } : z)),
    });
  };

  const addZone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newZoneName.trim()) return;
    const created: DeliveryZone = {
      id: `zone-${Date.now()}`,
      name: newZoneName.trim(),
      maxKm: newZoneKm,
      fee: newZoneFee,
      minOrder: newZoneMin,
      enabled: true,
    };
    updateSettings({ deliveryZones: [...settings.deliveryZones, created] });
    setNewZoneName('');
    pushToast({ title: `محدوده ارسال «${created.name}» اضافه شد`, variant: 'success' });
  };

  const removeZone = (id: string) => {
    if (settings.deliveryZones.length <= 1) return;
    updateSettings({
      deliveryZones: settings.deliveryZones.filter((z) => z.id !== id),
    });
  };

  const sectionsMeta: {
    id: Exclude<SettingsSection, null>;
    title: string;
    subtitle: string;
    statusText: string;
    statusTone: 'green' | 'amber' | 'indigo';
    surfaceClass: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'store',
      title: 'مشخصات فروشگاه، ساعات کاری و لوگو',
      subtitle: `${settings.name} • زمان پیش‌فرض آماده‌سازی ${toPersianDigits(
        settings.defaultPrepMinutes
      )} دقیقه`,
      statusText: settings.isOpen ? 'فروشگاه باز است' : 'فروشگاه بسته است',
      statusTone: settings.isOpen ? 'green' : 'amber',
      surfaceClass: 'matte-widget-surface-warm',
      icon: <Store className="h-5 w-5 text-[#7A0A0D] dark:text-[#FF8E93]" />,
    },
    {
      id: 'payment',
      title: 'تنظیمات درگاه پرداخت آنلاین',
      subtitle: `درگاه فعال: ${PROVIDER_LABELS[pg.provider] ?? pg.provider} • آنلاین، کیف پول و پرداخت در محل`,
      statusText: pg.sandboxMode ? 'حالت آزمایشی (Sandbox)' : 'درگاه عملیاتی (Live)',
      statusTone: pg.sandboxMode ? 'amber' : 'green',
      surfaceClass: 'matte-widget-surface-slate',
      icon: <CreditCard className="h-5 w-5 text-[#3A4BA8] dark:text-[#9DB0FF]" />,
    },
    {
      id: 'delivery',
      title: 'محدوده‌های ارسال و تعرفه پیک',
      subtitle: `${toPersianDigits(activeZonesCount)} محدوده فعال • ارسال رایگان بالای ${formatToman(
        settings.freeDeliveryThreshold
      )}`,
      statusText: `${toPersianDigits(settings.deliveryZones.length)} منطقه ثبت‌شده`,
      statusTone: 'indigo',
      surfaceClass: 'matte-widget-surface',
      icon: <MapPin className="h-5 w-5 text-[#1E6F43] dark:text-[#7CE8A5]" />,
    },
    {
      id: 'printer',
      title: 'پرینتر حرارتی و زنگ هشدار صندوق',
      subtitle: `عرض رول کاغذ: ${pos.paperWidth} • ${
        pos.autoPrintOnConfirm ? 'چاپ خودکار فعال' : 'چاپ دستی'
      }`,
      statusText: pos.soundAlertEnabled ? 'زنگ هشدار فعال' : 'زنگ هشدار خاموش',
      statusTone: pos.soundAlertEnabled ? 'green' : 'amber',
      surfaceClass: 'matte-widget-surface-slate',
      icon: <Printer className="h-5 w-5 text-[#3A4BA8] dark:text-[#9DB0FF]" />,
    },
  ];

  /* ===================== LEVEL 1: CLEAN SETTINGS DIRECTORY (/admin/settings) ===================== */
  if (!activeSection) {
    return (
      <div className="mx-auto max-w-[820px] space-y-4">
        <div className="space-y-1">
          <h2 className="text-base font-extrabold text-[#1B1B21] sm:text-lg">
            تنظیمات فروشگاه و عملیات
          </h2>
          <p className="text-xs text-[#767680]">
            بخش مورد نظر خود را انتخاب کنید تا فقط تنظیمات همان زیرشاخه به‌صورت خلوت و متمرکز باز
            شود.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {sectionsMeta.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => openSection(sec.id)}
              className={`${sec.surfaceClass} group flex flex-col justify-between rounded-2xl p-4 text-right transition-transform duration-150 hover:-translate-y-0.5`}
            >
              <div className="w-full space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="matte-recessed flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl">
                    {sec.icon}
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      sec.statusTone === 'green'
                        ? 'bg-[#D4FFDC] text-[#002204]'
                        : sec.statusTone === 'amber'
                        ? 'bg-[#FFF4D1] text-[#8A5A00]'
                        : 'bg-[#EFF2FF] text-[#3A4BA8]'
                    }`}
                  >
                    {sec.statusText}
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-extrabold text-[#1B1B21] group-hover:text-[#3A4BA8]">
                    {sec.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#46464F]">{sec.subtitle}</p>
                </div>
              </div>

              <div className="mt-4 flex w-full items-center justify-between border-t border-black/[0.06] pt-2.5 text-xs font-semibold text-[#3A4BA8] dark:border-white/10">
                <span>باز کردن تنظیمات این بخش</span>
                <ZoodexIcon name="chevron-l.svg" className="to-primary-filter h-4 w-4" />
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  /* ===================== LEVEL 2: FOCUSED SUB-SECTION PAGE (/admin/settings/*) ===================== */
  const currentMeta = sectionsMeta.find((s) => s.id === activeSection)!;

  return (
    <div className="mx-auto max-w-[780px] space-y-4">
      {/* Sub-page Back Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#F5F6FB] px-3.5 py-2.5">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => openSection(null)}
            className="inline-flex h-9 items-center gap-1 rounded-xl bg-white px-3 text-xs font-bold text-[#00105B] shadow-2xs hover:bg-[#EFF2FF]"
          >
            <ZoodexIcon name="chevron-r.svg" className="h-4 w-4" />
            <span>بازگشت به تنظیمات</span>
          </button>
          <h2 className="text-sm font-extrabold text-[#1B1B21] sm:text-base">
            {currentMeta.title}
          </h2>
        </div>

        {/* Quick Sub-section Switch Pills on Desktop */}
        <div className="hidden items-center gap-1 sm:flex">
          {sectionsMeta.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => openSection(s.id)}
              title={s.title}
              className={`flex h-8 w-8 items-center justify-center rounded-xl transition-colors ${
                s.id === activeSection
                  ? 'bg-[#00105B] text-white'
                  : 'bg-white text-[#767680] hover:bg-[#EFF2FF]'
              }`}
            >
              {s.id === 'store' ? (
                <Store className="h-4 w-4" />
              ) : s.id === 'payment' ? (
                <CreditCard className="h-4 w-4" />
              ) : s.id === 'delivery' ? (
                <MapPin className="h-4 w-4" />
              ) : (
                <Printer className="h-4 w-4" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* 1. STORE PROFILE SUB-SECTION */}
      {activeSection === 'store' && (
        <section className="space-y-4 rounded-2xl border border-[#E3E6F3] bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between border-b border-[#F3F0F4] pb-3">
            <div className="text-xs font-semibold text-[#767680]">وضعیت پذیرش سفارش فروشگاه</div>
            <button
              type="button"
              onClick={() => updateSettings({ isOpen: !settings.isOpen })}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold ${
                settings.isOpen ? 'bg-[#D4FFDC] text-[#002204]' : 'bg-[#FFDAD6] text-[#BA1A20]'
              }`}
            >
              {settings.isOpen ? 'فروشگاه باز است' : 'فروشگاه بسته است'}
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#F5F6FB] p-3">
            <div className="flex items-center gap-3">
              <img
                src={activeLogoFile}
                alt={settings.name}
                className="h-12 w-12 rounded-2xl bg-white object-contain p-1 ring-1 ring-[#E3E6F3]"
              />
              <div>
                <div className="text-xs font-bold text-[#1B1B21]">لوگوی فعال برند</div>
                <div className="text-[11px] text-[#767680]">
                  هماهنگ خودکار با لایت‌مد و دارک‌مد (۶ مدل SVG)
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowLogoShowcase(true)}
              className="h-9 rounded-xl bg-white px-3 text-xs font-bold text-[#7A0A0D] ring-1 ring-[#E3E6F3] hover:bg-[#FFF5F5]"
            >
              انتخاب لوگو
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#1B1B21]">نام فروشگاه</label>
              <input
                type="text"
                value={settings.name}
                onChange={(e) => updateSettings({ name: e.target.value })}
                className="h-11 w-full rounded-2xl border border-[#E3E6F3] bg-[#F8F9FA] px-3 text-xs font-semibold focus:border-[#3A4BA8] focus:bg-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#1B1B21]">شماره تماس ثابت</label>
              <input
                type="text"
                value={settings.phone}
                onChange={(e) => updateSettings({ phone: e.target.value })}
                className="is-ltr h-11 w-full rounded-2xl border border-[#E3E6F3] bg-[#F8F9FA] px-3 text-left text-xs font-semibold focus:border-[#3A4BA8] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#1B1B21]">ساعات سرویس‌دهی</label>
            <input
              type="text"
              value={settings.workingHours}
              onChange={(e) => updateSettings({ workingHours: e.target.value })}
              className="h-11 w-full rounded-2xl border border-[#E3E6F3] bg-[#F8F9FA] px-3 text-xs focus:border-[#3A4BA8] focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#1B1B21]">آدرس دقیق مغازه</label>
            <input
              type="text"
              value={settings.address}
              onChange={(e) => updateSettings({ address: e.target.value })}
              className="h-11 w-full rounded-2xl border border-[#E3E6F3] bg-[#F8F9FA] px-3 text-xs focus:border-[#3A4BA8] focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#1B1B21]">
                زمان پیش‌فرض آماده‌سازی
              </label>
              <FormattedNumberInput
                ariaLabel="زمان پیش‌فرض آماده‌سازی"
                min={5}
                max={120}
                value={settings.defaultPrepMinutes}
                onChange={(v) => updateSettings({ defaultPrepMinutes: v })}
                suffix="دقیقه"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#1B1B21]">
                حداقل سبد برای ارسال رایگان
              </label>
              <FormattedNumberInput
                ariaLabel="حداقل ارسال رایگان"
                value={settings.freeDeliveryThreshold}
                onChange={(v) => updateSettings({ freeDeliveryThreshold: v })}
                suffix="تومان"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              pushToast({ title: 'مشخصات فروشگاه و ساعات کاری ذخیره شد', variant: 'success' })
            }
            className="h-11 w-full rounded-2xl bg-[#3A4BA8] text-xs font-bold text-white hover:bg-[#2C3D9A]"
          >
            ذخیره مشخصات فروشگاه
          </button>
        </section>
      )}

      {/* 2. PAYMENT GATEWAY SUB-SECTION */}
      {activeSection === 'payment' && (
        <section className="space-y-4 rounded-2xl border border-[#E3E6F3] bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between border-b border-[#F3F0F4] pb-3">
            <span className="text-xs font-semibold text-[#767680]">وضعیت درگاه بانکی</span>
            <span
              className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                pg.sandboxMode ? 'bg-[#FFF4D1] text-[#8A5A00]' : 'bg-[#D4FFDC] text-[#002204]'
              }`}
            >
              {pg.sandboxMode ? 'حالت آزمایشی (Sandbox)' : 'درگاه عملیاتی (Live)'}
            </span>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#1B1B21]">انتخاب درگاه پرداخت</label>
            <CustomSelect
              ariaLabel="انتخاب درگاه پرداخت"
              value={pg.provider}
              onChange={(v) => updateSettings({ paymentGateway: { ...pg, provider: v } })}
              options={[
                { value: 'zarinpal', label: 'زرین‌پال (Zarinpal)', badge: 'پیشنهادی' },
                { value: 'zibal', label: 'زیبال (Zibal)', description: 'تسویه سریع و کارمزد پایین' },
                { value: 'idpay', label: 'آیدی‌پی (IDPay)' },
                { value: 'sep', label: 'پرداخت الکترونیک سامان (SEP)' },
              ]}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#1B1B21]">
              کد پذیرنده (Merchant ID)
            </label>
            <input
              type="text"
              value={pg.merchantId}
              onChange={(e) =>
                updateSettings({ paymentGateway: { ...pg, merchantId: e.target.value } })
              }
              className="is-ltr h-11 w-full rounded-2xl border border-[#E3E6F3] bg-[#F8F9FA] px-3.5 text-left text-xs font-semibold focus:border-[#3A4BA8] focus:bg-white"
            />
          </div>

          <div className="space-y-2.5 rounded-2xl bg-[#F5F6FB] p-3.5">
            {(
              [
                {
                  key: 'enableOnline',
                  label: 'پرداخت آنلاین اینترنتی (شاپرک)',
                  checked: pg.enableOnline,
                },
                {
                  key: 'enableWallet',
                  label: 'پرداخت با اعتبار کیف پول باشگاه مشتریان',
                  checked: pg.enableWallet,
                },
                {
                  key: 'enableCashOnDelivery',
                  label: 'پرداخت در محل (کارت‌خوان پیک / نقدی)',
                  checked: pg.enableCashOnDelivery,
                },
                {
                  key: 'sandboxMode',
                  label: 'حالت آزمایشی (Sandbox) برای تست بدون کسر وجه',
                  checked: pg.sandboxMode,
                },
              ] as const
            ).map((opt) => (
              <div key={opt.key} className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-[#1B1B21]">{opt.label}</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={opt.checked}
                  onClick={() =>
                    updateSettings({
                      paymentGateway: { ...pg, [opt.key]: !opt.checked },
                    })
                  }
                  className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                    opt.checked ? 'bg-[#3A4BA8]' : 'bg-[#C8C5CA]'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                      opt.checked ? 'right-5' : 'right-0.5'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              pushToast({ title: 'تنظیمات درگاه پرداخت آنلاین ذخیره شد', variant: 'success' })
            }
            className="h-11 w-full rounded-2xl bg-[#3A4BA8] text-xs font-bold text-white hover:bg-[#2C3D9A]"
          >
            ذخیره تنظیمات درگاه پرداخت
          </button>
        </section>
      )}

      {/* 3. DELIVERY ZONES SUB-SECTION */}
      {activeSection === 'delivery' && (
        <section className="space-y-4 rounded-2xl border border-[#E3E6F3] bg-white p-4 sm:p-5">
          <div className="space-y-2.5">
            {settings.deliveryZones.map((z) => (
              <div
                key={z.id}
                className="space-y-2.5 rounded-2xl border border-[#EAEDEF] bg-[#F8F9FA] p-3.5 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="font-bold text-[#1B1B21]">{z.name}</div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateZone(z.id, { enabled: !z.enabled })}
                      className={`rounded-xl px-2.5 py-1 text-[10px] font-bold ${
                        z.enabled ? 'bg-[#D4FFDC] text-[#002204]' : 'bg-[#FFDAD6] text-[#BA1A20]'
                      }`}
                    >
                      {z.enabled ? 'فعال' : 'غیرفعال'}
                    </button>
                    {settings.deliveryZones.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeZone(z.id)}
                        aria-label="حذف محدوده"
                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#BA1A20] hover:bg-[#FFEDEB]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <div>
                    <span className="mb-1 block text-[10px] text-[#767680]">کرایه پیک</span>
                    <FormattedNumberInput
                      size="sm"
                      value={z.fee}
                      onChange={(v) => updateZone(z.id, { fee: v })}
                      suffix="تومان"
                      className="bg-white"
                    />
                  </div>
                  <div>
                    <span className="mb-1 block text-[10px] text-[#767680]">حداقل سفارش</span>
                    <FormattedNumberInput
                      size="sm"
                      value={z.minOrder}
                      onChange={(v) => updateZone(z.id, { minOrder: v })}
                      suffix="تومان"
                      className="bg-white"
                    />
                  </div>
                  <div>
                    <span className="mb-1 block text-[10px] text-[#767680]">حداکثر شعاع</span>
                    <FormattedNumberInput
                      size="sm"
                      min={1}
                      max={30}
                      value={z.maxKm}
                      onChange={(v) => updateZone(z.id, { maxKm: v })}
                      suffix="کیلومتر"
                      className="bg-white"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={addZone}
            className="space-y-2.5 rounded-2xl border border-dashed border-[#BAC3FF] bg-[#F5F7FF] p-3.5"
          >
            <div className="text-xs font-bold text-[#00105B]">افزودن محدوده ارسال جدید</div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <input
                type="text"
                value={newZoneName}
                onChange={(e) => setNewZoneName(e.target.value)}
                placeholder="نام محله یا محدوده..."
                className="h-9 rounded-xl border border-[#DCE1F6] bg-white px-3 text-xs sm:col-span-2"
              />
              <FormattedNumberInput
                size="sm"
                value={newZoneFee}
                onChange={setNewZoneFee}
                suffix="تومان"
                className="bg-white"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FormattedNumberInput
                  size="sm"
                  value={newZoneKm}
                  onChange={setNewZoneKm}
                  suffix="کیلومتر"
                  className="w-28 bg-white"
                />
                <FormattedNumberInput
                  size="sm"
                  value={newZoneMin}
                  onChange={setNewZoneMin}
                  suffix="حداقل"
                  className="w-36 bg-white"
                />
              </div>
              <button
                type="submit"
                className="inline-flex h-9 items-center gap-1 rounded-xl bg-[#3A4BA8] px-3.5 text-xs font-bold text-white hover:bg-[#2C3D9A]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>افزودن محدوده</span>
              </button>
            </div>
          </form>
        </section>
      )}

      {/* 4. THERMAL PRINTER & SOUND SUB-SECTION */}
      {activeSection === 'printer' && (
        <section className="space-y-4 rounded-2xl border border-[#E3E6F3] bg-white p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F3F0F4] pb-3">
            <span className="text-xs font-semibold text-[#767680]">تنظیمات چاپگر فیش و صدای صندوق</span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  playOrderChime();
                  pushToast({
                    title: 'صدای صندوق (Cash Register) پخش شد',
                    description: 'همین افکت هنگام ثبت هر سفارش جدید به‌صورت خودکار پخش می‌شود.',
                    variant: 'success',
                  });
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#EFF2FF] px-3 text-xs font-bold text-[#3A4BA8] hover:bg-[#DEE0FF]"
              >
                <Volume2 className="h-4 w-4" />
                <span>تست صدای صندوق (Cash)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const ok = printThermalReceipt(buildSampleTestOrder(settings), settings);
                  pushToast({
                    title: ok ? `فیش آزمایشی ${pos.paperWidth} به پرینتر ارسال شد` : 'امکان باز کردن پنجره چاپ نبود',
                    description: ok ? 'می‌توانید روی پرینتر حرارتی چاپ یا PDF ذخیره کنید.' : undefined,
                    variant: ok ? 'info' : 'warning',
                  });
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#3A4BA8] px-3 text-xs font-bold text-white hover:bg-[#2C3D9A]"
              >
                <Printer className="h-4 w-4" />
                <span>تست چاپ فیش واقعی</span>
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#1B1B21]">عرض رول کاغذ پرینتر</label>
            <CustomSelect
              ariaLabel="عرض کاغذ پرینتر"
              value={pos.paperWidth}
              onChange={(v) => updateSettings({ posConfig: { ...pos, paperWidth: v } })}
              options={[
                { value: '80mm', label: '۸۰ میلی‌متر (پرینتر فیش رومیزی استاندارد)' },
                { value: '58mm', label: '۵۸ میلی‌متر (پرینتر سیار بلوتوثی)' },
              ]}
            />
          </div>

          <div className="space-y-2.5 rounded-2xl bg-[#F5F6FB] p-3.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-medium text-[#1B1B21]">
                <BellRing className="h-4 w-4 text-[#7A0A0D]" />
                <span>پخش زنگ هشدار هنگام سفارش جدید</span>
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={pos.soundAlertEnabled}
                onClick={() =>
                  updateSettings({
                    posConfig: { ...pos, soundAlertEnabled: !pos.soundAlertEnabled },
                  })
                }
                className={`relative h-6 w-11 rounded-full transition-colors ${
                  pos.soundAlertEnabled ? 'bg-[#3A4BA8]' : 'bg-[#C8C5CA]'
                }`}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                    pos.soundAlertEnabled ? 'right-5' : 'right-0.5'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <span className="font-medium text-[#1B1B21]">چاپ خودکار فیش آشپزخانه پس از تأیید</span>
              <button
                type="button"
                role="switch"
                aria-checked={pos.autoPrintOnConfirm}
                onClick={() =>
                  updateSettings({
                    posConfig: { ...pos, autoPrintOnConfirm: !pos.autoPrintOnConfirm },
                  })
                }
                className={`relative h-6 w-11 rounded-full transition-colors ${
                  pos.autoPrintOnConfirm ? 'bg-[#3A4BA8]' : 'bg-[#C8C5CA]'
                }`}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                    pos.autoPrintOnConfirm ? 'right-5' : 'right-0.5'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <span className="font-medium text-[#1B1B21]">نمایش شماره تماس مشتری روی فیش آشپزخانه</span>
              <button
                type="button"
                role="switch"
                aria-checked={pos.showCustomerPhoneOnKitchenSlip}
                onClick={() =>
                  updateSettings({
                    posConfig: {
                      ...pos,
                      showCustomerPhoneOnKitchenSlip: !pos.showCustomerPhoneOnKitchenSlip,
                    },
                  })
                }
                className={`relative h-6 w-11 rounded-full transition-colors ${
                  pos.showCustomerPhoneOnKitchenSlip ? 'bg-[#3A4BA8]' : 'bg-[#C8C5CA]'
                }`}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                    pos.showCustomerPhoneOnKitchenSlip ? 'right-5' : 'right-0.5'
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#1B1B21]">متن سربرگ فیش</label>
              <input
                type="text"
                value={pos.receiptHeader}
                onChange={(e) =>
                  updateSettings({ posConfig: { ...pos, receiptHeader: e.target.value } })
                }
                className="h-10 w-full rounded-xl border border-[#E3E6F3] bg-[#F8F9FA] px-3 text-xs focus:border-[#3A4BA8] focus:bg-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#1B1B21]">متن پاورقی فیش</label>
              <input
                type="text"
                value={pos.receiptFooter}
                onChange={(e) =>
                  updateSettings({ posConfig: { ...pos, receiptFooter: e.target.value } })
                }
                className="h-10 w-full rounded-xl border border-[#E3E6F3] bg-[#F8F9FA] px-3 text-xs focus:border-[#3A4BA8] focus:bg-white"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-dashed border-[#C7C5D0] bg-[#FAFBFD] p-3.5 text-center text-xs leading-relaxed text-[#46464F]">
            <div className="font-extrabold text-[#1B1B21]">{pos.receiptHeader}</div>
            <div className="my-1.5 border-b border-dashed border-[#C7C5D0]" />
            <div className="flex justify-between">
              <span>۱× پیتزا فیلتو ایتالیایی</span>
              <span className="font-bold">{formatToman(495000, false)}</span>
            </div>
            <div className="my-1.5 border-b border-dashed border-[#C7C5D0]" />
            <div className="text-[11px] text-[#767680]">{pos.receiptFooter}</div>
          </div>

          <button
            type="button"
            onClick={() =>
              pushToast({ title: 'تنظیمات پرینتر حرارتی و زنگ ذخیره شد', variant: 'success' })
            }
            className="h-11 w-full rounded-2xl bg-[#3A4BA8] text-xs font-bold text-white hover:bg-[#2C3D9A]"
          >
            ذخیره تنظیمات پرینتر
          </button>
        </section>
      )}
    </div>
  );
};
