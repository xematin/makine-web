import React, { useState } from 'react';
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

export const StoreSettingsPage: React.FC = () => {
  const {
    settings,
    updateSettings,
    activeLogoFile,
    setShowLogoShowcase,
    playOrderChime,
    pushToast,
  } = useApp();

  const [newZoneName, setNewZoneName] = useState('');
  const [newZoneKm, setNewZoneKm] = useState(5);
  const [newZoneFee, setNewZoneFee] = useState(60000);
  const [newZoneMin, setNewZoneMin] = useState(250000);

  const pg = settings.paymentGateway;
  const pos = settings.posConfig;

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

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* 1. Store Identity, Hours & Logo */}
        <section className="space-y-3.5 rounded-2xl border border-[#E3E6F3] bg-white p-4 lg:col-span-6">
          <div className="flex items-center justify-between border-b border-[#F3F0F4] pb-2.5">
            <div className="flex items-center gap-2">
              <Store className="h-4 w-4 text-[#3A4BA8]" />
              <h2 className="text-sm font-bold text-[#1B1B21]">مشخصات فروشگاه و ساعات کاری</h2>
            </div>
            <button
              type="button"
              onClick={() => updateSettings({ isOpen: !settings.isOpen })}
              className={`rounded-xl px-3 py-1 text-xs font-bold ${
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
                <div className="text-[11px] text-[#767680]">۶ مدل وکتور SVG لایت و دارک</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowLogoShowcase(true)}
              className="h-9 rounded-xl bg-white px-3 text-xs font-bold text-[#7A0A0D] ring-1 ring-[#E3E6F3] hover:bg-[#FFF5F5]"
            >
              تغییر لوگو
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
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

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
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
        </section>

        {/* 2. Online Payment Gateway Settings */}
        <section className="space-y-3.5 rounded-2xl border border-[#E3E6F3] bg-white p-4 lg:col-span-6">
          <div className="flex items-center justify-between border-b border-[#F3F0F4] pb-2.5">
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-[#3A4BA8]" />
              <h2 className="text-sm font-bold text-[#1B1B21]">تنظیمات درگاه پرداخت آنلاین</h2>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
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
              onChange={(v) =>
                updateSettings({ paymentGateway: { ...pg, provider: v } })
              }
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

          <div className="space-y-2 rounded-2xl bg-[#F5F6FB] p-3">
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
        </section>

        {/* 3. Delivery Zones & Pricing */}
        <section className="space-y-3.5 rounded-2xl border border-[#E3E6F3] bg-white p-4 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-[#F3F0F4] pb-2.5">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#3A4BA8]" />
              <h2 className="text-sm font-bold text-[#1B1B21]">محدوده‌های ارسال و تعرفه پیک</h2>
            </div>
            <span className="text-[11px] text-[#767680]">
              {toPersianDigits(settings.deliveryZones.length)} محدوده فعال
            </span>
          </div>

          <div className="space-y-2.5">
            {settings.deliveryZones.map((z) => (
              <div
                key={z.id}
                className="space-y-2 rounded-2xl border border-[#EAEDEF] bg-[#F8F9FA] p-3 text-xs"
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

          <form onSubmit={addZone} className="space-y-2 rounded-2xl border border-dashed border-[#BAC3FF] bg-[#F5F7FF] p-3">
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

        {/* 4. Thermal POS Printer & Sound Alert */}
        <section className="space-y-3.5 rounded-2xl border border-[#E3E6F3] bg-white p-4 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-[#F3F0F4] pb-2.5">
            <div className="flex items-center gap-2">
              <Printer className="h-4 w-4 text-[#3A4BA8]" />
              <h2 className="text-sm font-bold text-[#1B1B21]">پرینتر حرارتی و زنگ صندوق</h2>
            </div>
            <button
              type="button"
              onClick={() => {
                playOrderChime();
                pushToast({ title: 'صدای زنگ هشدار سفارش جدید تست شد', variant: 'info' });
              }}
              className="inline-flex h-8 items-center gap-1 rounded-xl bg-[#EFF2FF] px-2.5 text-[11px] font-bold text-[#3A4BA8] hover:bg-[#DEE0FF]"
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>تست زنگ</span>
            </button>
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

          <div className="space-y-2 rounded-2xl bg-[#F5F6FB] p-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-medium text-[#1B1B21]">
                <BellRing className="h-3.5 w-3.5 text-[#7A0A0D]" />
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
          </div>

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

          {/* Mini Thermal Receipt Live Preview */}
          <div className="rounded-2xl border border-dashed border-[#C7C5D0] bg-[#FAFBFD] p-3 text-center text-[10px] leading-relaxed text-[#46464F]">
            <div className="font-extrabold text-[#1B1B21]">{pos.receiptHeader}</div>
            <div className="my-1 border-b border-dashed border-[#C7C5D0]" />
            <div className="flex justify-between">
              <span>۱× پیتزا فیلتو ایتالیایی</span>
              <span className="font-bold">{formatToman(495000, false)}</span>
            </div>
            <div className="my-1 border-b border-dashed border-[#C7C5D0]" />
            <div className="text-[9px] text-[#767680]">{pos.receiptFooter}</div>
          </div>
        </section>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() =>
            pushToast({
              title: 'تمام تنظیمات فروشگاه، درگاه، پیک و پرینتر ذخیره شد',
              variant: 'success',
            })
          }
          className="h-12 w-full rounded-2xl bg-[#3A4BA8] px-8 text-sm font-bold text-white hover:bg-[#2C3D9A] sm:w-auto"
        >
          ذخیره کل تنظیمات فروشگاه
        </button>
      </div>
    </div>
  );
};
