import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  KeyRound,
  MessageSquareText,
  Phone,
  Radio,
  Search,
  Send,
  Settings2,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useApp } from '../../store/AppContext';
import {
  formatNumberFa,
  formatTimePersian,
  formatToman,
  toPersianDigits,
} from '../../utils/persian';
import { ZoodexIcon } from '../ui/ZoodexIcon';
import { CustomSelect } from '../ui/CustomSelect';
import { FormattedNumberInput } from '../ui/FormattedNumberInput';

type SubTab = 'melipayamak' | 'sms' | 'crm';

const SMS_TEMPLATES = [
  {
    label: 'تخفیف امشب (۲۰٪)',
    text: 'مشتری گرامی اغذیه دهه ۶۰ مکینه، امشب با کد FOODEX20 بیست درصد تخفیف ویژه روی سفارش آنلاین دریافت کنید!',
  },
  {
    label: 'معرفی اپلیکیشن (۳۰٪)',
    text: 'در اپلیکیشن اندروید اغذیه دهه ۶۰ مکینه تمام سفارش‌ها با ۳۰٪ تخفیف خودکار ثبت می‌شوند! همین حالا سفارش دهید.',
  },
  {
    label: 'هدیه بازگشت VIP',
    text: 'دلتنگ شما هستیم! به پاس همراهی شما در اغذیه دهه ۶۰ مکینه، ارسال رایگان روی سفارش بعدی شما فعال شد.',
  },
];

export const CustomersAndSmsPage: React.FC = () => {
  const {
    settings,
    updateSettings,
    customers,
    updateCustomerAdmin,
    smsLogs,
    sendCustomSms,
    pushToast,
  } = useApp();

  const [subTab, setSubTab] = useState<SubTab>('melipayamak');
  const [customerSearch, setCustomerSearch] = useState('');
  const [onlyVip, setOnlyVip] = useState(false);

  // SMS Sender state
  const [recipientMode, setRecipientMode] = useState<string>(customers[0]?.phone ?? 'all');
  const [smsText, setSmsText] = useState(SMS_TEMPLATES[0].text);

  // Melipayamak live test state
  const [testPhone, setTestPhone] = useState(customers[0]?.phone ?? '09131402211');
  const [testingConn, setTestingConn] = useState(false);

  const mp = settings.melipayamak;

  const updateMp = (patch: Partial<typeof mp>) => {
    updateSettings({
      melipayamak: {
        ...mp,
        ...patch,
      },
    });
  };

  const updateMpPattern = (key: keyof typeof mp.patterns, val: string) => {
    updateMp({
      patterns: {
        ...mp.patterns,
        [key]: val,
      },
    });
  };

  const toggleMpAuto = (key: keyof typeof mp.autoSendEvents) => {
    updateMp({
      autoSendEvents: {
        ...mp.autoSendEvents,
        [key]: !mp.autoSendEvents[key],
      },
    });
  };

  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      if (onlyVip && !c.isVip) return false;
      if (customerSearch.trim()) {
        const q = customerSearch.trim().toLowerCase();
        return c.name.toLowerCase().includes(q) || c.phone.includes(q);
      }
      return true;
    });
  }, [customers, onlyVip, customerSearch]);

  const handleTestMelipayamak = () => {
    const hasCreds =
      mp.authMode === 'apiKey'
        ? mp.apiKey.trim().length >= 8
        : mp.username.trim().length >= 2 && mp.password.trim().length >= 2;

    if (!hasCreds || !mp.senderNumber.trim()) {
      updateMp({ connectionStatus: 'error' });
      pushToast({
        title: 'اطلاعات اتصال ملی پیامک ناقص است',
        description: 'لطفاً کلید وب‌سرویس (یا نام کاربری) و شماره خط اختصاصی را وارد کنید.',
        variant: 'warning',
      });
      return;
    }

    setTestingConn(true);
    setTimeout(() => {
      setTestingConn(false);
      const timeLabel = `امروز ${formatTimePersian(new Date().toISOString())}`;
      updateMp({
        connectionStatus: 'connected',
        lastTestedAt: timeLabel,
      });
      sendCustomSms(
        testPhone || '09131402211',
        'تست درگاه ملی پیامک',
        'تست اتصال وب‌سرویس ملی پیامک',
        `اتصال وب‌سرویس ملی پیامک (${mp.senderNumber}) برای ${settings.name} با موفقیت تأیید شد.`,
        'sms',
        undefined,
        mp.patterns.otpCode
      );
    }, 550);
  };

  const handleSendCampaign = () => {
    if (!smsText.trim()) return;
    if (recipientMode === 'all' || recipientMode === 'vip') {
      const targets = recipientMode === 'vip' ? customers.filter((c) => c.isVip) : customers;
      targets.forEach((t) => {
        sendCustomSms(
          t.phone,
          t.name,
          recipientMode === 'vip' ? 'پیامک گروهی باشگاه VIP' : 'پیامک گروهی مشتریان مکینه',
          smsText.trim(),
          'sms'
        );
      });
      return;
    }
    const target = customers.find((c) => c.phone === recipientMode);
    if (!target) return;
    sendCustomSms(target.phone, target.name, 'پیامک اختصاصی اغذیه دهه ۶۰ مکینه', smsText.trim(), 'sms');
  };

  return (
    <div className="space-y-4">
      {/* Clean 3-Section Switcher inside this Dedicated Page */}
      <div className="grid grid-cols-1 gap-2 rounded-2xl bg-[#F5F6FB] p-1.5 sm:grid-cols-3">
        {(
          [
            {
              id: 'melipayamak',
              label: 'تنظیمات ملی پیامک',
              icon: <Settings2 className="h-4 w-4" />,
              badge: mp.enabled ? 'متصل' : 'خاموش',
            },
            {
              id: 'sms',
              label: 'ارسال پیامک و گزارش',
              icon: <MessageSquareText className="h-4 w-4" />,
              badge: toPersianDigits(smsLogs.length),
            },
            {
              id: 'crm',
              label: 'باشگاه مشتریان (CRM)',
              icon: <Users className="h-4 w-4" />,
              badge: toPersianDigits(customers.length),
            },
          ] as const
        ).map((item) => {
          const active = subTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSubTab(item.id)}
              className={`flex h-11 items-center justify-center gap-2 rounded-xl px-3 text-xs font-bold transition-all sm:text-sm ${
                active
                  ? 'bg-[#00105B] text-white shadow-xs'
                  : 'text-[#46464F] hover:bg-white'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] ${
                  active ? 'bg-white/20 text-white' : 'bg-white text-[#3A4BA8]'
                }`}
              >
                {item.badge}
              </span>
            </button>
          );
        })}
      </div>

      {/* ===================== 1. MELIPAYAMAK GATEWAY SETTINGS ===================== */}
      {subTab === 'melipayamak' && (
        <div className="space-y-4">
          {/* Melipayamak Status Hero */}
          <div className="rounded-2xl border border-[#DCE1F6] bg-gradient-to-l from-[#EFF2FF] via-white to-white p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#00105B] text-white">
                  <Radio className="h-6 w-6" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-extrabold text-[#00105B] sm:text-base">
                      درگاه پیامک خدماتی ملی پیامک (Melipayamak)
                    </h2>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        mp.enabled && mp.connectionStatus === 'connected'
                          ? 'bg-[#D4FFDC] text-[#002204]'
                          : mp.connectionStatus === 'error'
                          ? 'bg-[#FFDAD6] text-[#BA1A20]'
                          : 'bg-[#EFF1F8] text-[#46464F]'
                      }`}
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      {!mp.enabled
                        ? 'غیرفعال'
                        : mp.connectionStatus === 'connected'
                        ? 'متصل و آماده ارسال پترن خدماتی'
                        : 'نیاز به بررسی اطلاعات'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#46464F]">
                    ارسال خودکار کد ورود OTP و اطلاع‌رسانی لحظه‌ای تمام مراحل پخت و ارسال از خطوط
                    خدماتی ملی پیامک (بدون بلاک‌شدن در لیست سیاه مخابرات)
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <div className="rounded-2xl bg-white px-3.5 py-2 text-center ring-1 ring-[#E3E6F3]">
                  <div className="text-[10px] text-[#767680]">اعتبار باقی‌مانده</div>
                  <div className="text-sm font-extrabold text-[#3A4BA8]">
                    {formatNumberFa(mp.creditRemaining)} پیامک
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={mp.enabled}
                  aria-label="فعال یا غیرفعال کردن درگاه ملی پیامک"
                  onClick={() => updateMp({ enabled: !mp.enabled })}
                  className={`relative h-8 w-14 shrink-0 rounded-full transition-colors ${
                    mp.enabled ? 'bg-[#3A4BA8]' : 'bg-[#C8C5CA]'
                  }`}
                >
                  <span
                    className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${
                      mp.enabled ? 'right-7' : 'right-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Credentials & Connection Config */}
            <div className="space-y-3.5 rounded-2xl border border-[#E3E6F3] bg-white p-4 lg:col-span-6">
              <div className="flex items-center gap-2 border-b border-[#F3F0F4] pb-2.5">
                <KeyRound className="h-4 w-4 text-[#3A4BA8]" />
                <h3 className="text-sm font-bold text-[#1B1B21]">اطلاعات اتصال وب‌سرویس ملی پیامک</h3>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#1B1B21]">
                  روش احراز هویت وب‌سرویس
                </label>
                <CustomSelect
                  ariaLabel="روش احراز هویت ملی پیامک"
                  value={mp.authMode}
                  onChange={(v) => updateMp({ authMode: v })}
                  options={[
                    {
                      value: 'apiKey',
                      label: 'کلید وب‌سرویس REST API (پیشنهادی)',
                      description: 'اتصال سریع با توکن اختصاصی کنسول ملی پیامک',
                    },
                    {
                      value: 'credentials',
                      label: 'نام کاربری و رمز عبور پنل',
                      description: 'وب‌سرویس کلاسیک SOAP / REST ملی پیامک',
                    },
                  ]}
                />
              </div>

              {mp.authMode === 'apiKey' ? (
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#1B1B21]">
                    کلید دسترسی (Melipayamak API Key)
                  </label>
                  <input
                    type="text"
                    value={mp.apiKey}
                    onChange={(e) => updateMp({ apiKey: e.target.value })}
                    placeholder="mp_live_..."
                    className="is-ltr h-11 w-full rounded-2xl border border-[#E3E6F3] bg-[#F8F9FA] px-3.5 text-left text-xs font-semibold text-[#1B1B21] focus:border-[#3A4BA8] focus:bg-white"
                  />
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#1B1B21]">
                      نام کاربری پنل
                    </label>
                    <input
                      type="text"
                      value={mp.username}
                      onChange={(e) => updateMp({ username: e.target.value })}
                      className="is-ltr h-11 w-full rounded-2xl border border-[#E3E6F3] bg-[#F8F9FA] px-3 text-left text-xs font-semibold focus:border-[#3A4BA8] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#1B1B21]">
                      رمز عبور وب‌سرویس
                    </label>
                    <input
                      type="password"
                      value={mp.password}
                      onChange={(e) => updateMp({ password: e.target.value })}
                      className="is-ltr h-11 w-full rounded-2xl border border-[#E3E6F3] bg-[#F8F9FA] px-3 text-left text-xs font-semibold focus:border-[#3A4BA8] focus:bg-white"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-bold text-[#1B1B21]">
                  شماره خط ارسال اختصاصی / خدماتی
                </label>
                <input
                  type="text"
                  value={mp.senderNumber}
                  onChange={(e) => updateMp({ senderNumber: e.target.value })}
                  placeholder="500040016060"
                  className="is-ltr h-11 w-full rounded-2xl border border-[#E3E6F3] bg-[#F8F9FA] px-3.5 text-left text-sm font-bold text-[#1B1B21] focus:border-[#3A4BA8] focus:bg-white"
                />
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {['500040016060', '5000271006060', 'خط خدماتی اشتراکی پترن'].map((line) => (
                    <button
                      key={line}
                      type="button"
                      onClick={() => updateMp({ senderNumber: line })}
                      className="rounded-xl bg-[#F5F6FB] px-2.5 py-1 text-[10px] font-semibold text-[#3A4BA8] hover:bg-[#EFF2FF]"
                    >
                      {line}
                    </button>
                  ))}
                </div>
              </div>

              {/* Live Test Connection Box */}
              <div className="space-y-2.5 rounded-2xl bg-[#F5F6FB] p-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#00105B]">تست اتصال و پیامک آزمایشی</span>
                  {mp.lastTestedAt && (
                    <span className="text-[10px] text-[#767680]">
                      آخرین تست موفق: {mp.lastTestedAt}
                    </span>
                  )}
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="tel"
                    value={testPhone}
                    onChange={(e) => setTestPhone(e.target.value)}
                    placeholder="شماره موبایل تست (09...)"
                    className="is-ltr h-10 flex-1 rounded-xl border border-[#E3E6F3] bg-white px-3 text-left text-xs font-semibold"
                  />
                  <button
                    type="button"
                    disabled={testingConn}
                    onClick={handleTestMelipayamak}
                    className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#3A4BA8] px-4 text-xs font-bold text-white hover:bg-[#2C3D9A] disabled:opacity-60"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>{testingConn ? 'در حال بررسی...' : 'تست اتصال ملی پیامک'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Pattern BodyId Table + Auto-SMS Event Toggles */}
            <div className="space-y-3 rounded-2xl border border-[#E3E6F3] bg-white p-4 lg:col-span-6">
              <div className="flex items-center justify-between border-b border-[#F3F0F4] pb-2.5">
                <h3 className="text-sm font-bold text-[#1B1B21]">
                  کدهای پترن خدماتی (BodyId) و ارسال خودکار
                </h3>
                <span className="rounded-lg bg-[#EFF2FF] px-2 py-0.5 text-[10px] font-bold text-[#3A4BA8]">
                  عبور از بلک‌لیست
                </span>
              </div>

              {/* OTP Pattern */}
              <div className="flex items-center justify-between gap-2 rounded-2xl bg-[#F5F6FB] p-2.5">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#1B1B21]">کد ورود یکبارمصرف (OTP)</div>
                  <div className="text-[10px] text-[#767680]">ارسال فوری هنگام ورود با موبایل</div>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    aria-label="کد پترن OTP"
                    value={mp.patterns.otpCode}
                    onChange={(e) => updateMpPattern('otpCode', e.target.value)}
                    className="is-ltr h-9 w-24 rounded-xl border border-[#DCE1F6] bg-white px-2.5 text-center text-xs font-bold text-[#00105B]"
                    placeholder="BodyId"
                  />
                  <span className="rounded-lg bg-[#D4FFDC] px-2 py-1 text-[10px] font-bold text-[#002204]">
                    الزامی
                  </span>
                </div>
              </div>

              {/* Order Status Patterns */}
              <div className="space-y-2">
                {(
                  [
                    { key: 'orderPlaced', label: 'ثبت سفارش موفق', desc: 'بلافاصله بعد از پرداخت' },
                    {
                      key: 'orderConfirmed',
                      label: 'تأیید و زمان آماده‌سازی',
                      desc: 'ارسال دقیقه اعلامی آشپزخانه',
                    },
                    { key: 'orderPreparing', label: 'شروع پخت در آشپزخانه', desc: 'اطلاع شروع آماده‌سازی' },
                    { key: 'orderDelivering', label: 'تحویل به پیک / آماده تحویل', desc: 'اطلاع حرکت پیک به مقصد' },
                    { key: 'orderDelivered', label: 'تحویل موفق + لینک نظر', desc: 'پایان سفارش و نظرسنجی' },
                    { key: 'orderRejected', label: 'رد / لغو سفارش', desc: 'اعلام دلیل و بازگشت وجه' },
                  ] as const
                ).map((ev) => {
                  const enabled = mp.autoSendEvents[ev.key];
                  return (
                    <div
                      key={ev.key}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#EAEDEF] px-3 py-2"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-[#1B1B21]">{ev.label}</div>
                        <div className="text-[10px] text-[#767680]">{ev.desc}</div>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          aria-label={`کد پترن ${ev.label}`}
                          value={mp.patterns[ev.key]}
                          onChange={(e) => updateMpPattern(ev.key, e.target.value)}
                          className="is-ltr h-9 w-24 rounded-xl border border-[#E3E6F3] bg-[#F8F9FA] px-2 text-center text-xs font-bold text-[#1B1B21] focus:border-[#3A4BA8] focus:bg-white"
                          placeholder="BodyId"
                        />
                        <button
                          type="button"
                          role="switch"
                          aria-checked={enabled}
                          aria-label={`ارسال خودکار ${ev.label}`}
                          onClick={() => toggleMpAuto(ev.key)}
                          className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                            enabled ? 'bg-[#3A4BA8]' : 'bg-[#C8C5CA]'
                          }`}
                        >
                          <span
                            className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                              enabled ? 'right-5' : 'right-0.5'
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() =>
                  pushToast({
                    title: 'تنظیمات و پترن‌های ملی پیامک ذخیره شد',
                    description: `خط ارسال فعال: ${mp.senderNumber}`,
                    variant: 'success',
                  })
                }
                className="h-11 w-full rounded-2xl bg-[#3A4BA8] text-xs font-bold text-white hover:bg-[#2C3D9A]"
              >
                ذخیره نهایی تنظیمات ملی پیامک
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================== 2. SMS SENDER & LOGS ===================== */}
      {subTab === 'sms' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="space-y-3.5 rounded-2xl border border-[#E3E6F3] bg-white p-4 lg:col-span-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ZoodexIcon name="prime-ticket.svg" className="h-6 w-6" />
                <h3 className="text-sm font-bold text-[#1B1B21]">ارسال پیامک تبلیغاتی یا اختصاصی</h3>
              </div>
              <span className="rounded-full bg-[#EFF2FF] px-2 py-0.5 text-[10px] font-bold text-[#3A4BA8]">
                {mp.enabled ? 'ملی پیامک' : 'داخلی'}
              </span>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#1B1B21]">گیرنده پیامک</label>
              <CustomSelect
                ariaLabel="گیرنده پیامک"
                value={recipientMode}
                onChange={setRecipientMode}
                options={[
                  {
                    value: 'all',
                    label: `ارسال گروهی به همه مشتریان`,
                    badge: `${toPersianDigits(customers.length)} نفر`,
                  },
                  {
                    value: 'vip',
                    label: `ارسال به مشتریان VIP`,
                    badge: `${toPersianDigits(customers.filter((c) => c.isVip).length)} نفر`,
                  },
                  ...customers.map((c) => ({
                    value: c.phone,
                    label: c.name,
                    description: toPersianDigits(c.phone),
                    badge: c.isVip ? 'VIP' : undefined,
                  })),
                ]}
              />
            </div>

            {/* Quick Campaign Templates */}
            <div>
              <div className="mb-1.5 text-[11px] font-semibold text-[#767680]">قالب‌های آماده:</div>
              <div className="flex flex-wrap gap-1.5">
                {SMS_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.label}
                    type="button"
                    onClick={() => setSmsText(tpl.text)}
                    className="rounded-xl bg-[#F5F6FB] px-2.5 py-1 text-[11px] font-semibold text-[#3A4BA8] hover:bg-[#EFF2FF]"
                  >
                    {tpl.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1 flex justify-between text-[11px]">
                <label className="font-bold text-[#1B1B21]">متن پیامک</label>
                <span className="text-[#767680]">
                  {toPersianDigits(smsText.length)} کاراکتر ({toPersianDigits(Math.max(1, Math.ceil(smsText.length / 70)))} صفحه)
                </span>
              </div>
              <textarea
                value={smsText}
                onChange={(e) => setSmsText(e.target.value)}
                rows={4}
                className="w-full rounded-2xl border border-[#E3E6F3] bg-[#F8F9FA] p-3 text-xs leading-relaxed focus:border-[#3A4BA8] focus:bg-white"
              />
            </div>

            <button
              type="button"
              onClick={handleSendCampaign}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#3A4BA8] text-sm font-bold text-white hover:bg-[#2C3D9A]"
            >
              <Send className="h-4 w-4" />
              <span>ارسال فوری از خط {mp.senderNumber}</span>
            </button>
          </div>

          <div className="rounded-2xl border border-[#E3E6F3] bg-white p-4 lg:col-span-7">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#1B1B21]">
                گزارش پیامک‌های ارسال‌شده ({toPersianDigits(smsLogs.length)})
              </h3>
              <span className="text-[11px] text-[#767680]">همگام با صندوق پیام مشتری</span>
            </div>

            <div className="max-h-[420px] space-y-2.5 overflow-y-auto">
              {smsLogs.map((log) => (
                <div key={log.id} className="rounded-2xl bg-[#F5F6FB] p-3.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-bold text-[#00105B]">{log.title}</span>
                      {log.provider === 'melipayamak' && (
                        <span className="rounded-md bg-[#D4FFDC] px-1.5 py-0.5 text-[10px] font-bold text-[#002204]">
                          ملی پیامک{log.patternId ? ` • پترن ${toPersianDigits(log.patternId)}` : ''}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-[#767680]">
                      {formatTimePersian(log.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1.5 leading-relaxed text-[#46464F]">{log.message}</p>
                  <div className="mt-2 flex items-center justify-between text-[10px] text-[#767680]">
                    <span>گیرنده: {log.recipientName}</span>
                    <span className="is-ltr font-semibold">{toPersianDigits(log.recipientPhone)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ===================== 3. CUSTOMERS CRM ===================== */}
      {subTab === 'crm' && (
        <div className="space-y-3.5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="flex h-11 flex-1 items-center gap-2 rounded-2xl bg-white px-3.5 ring-1 ring-[#E3E6F3] focus-within:ring-2 focus-within:ring-[#3A4BA8]">
              <Search className="h-4 w-4 text-[#ACAAAF]" />
              <input
                type="text"
                value={customerSearch}
                onChange={(e) => setCustomerSearch(e.target.value)}
                placeholder="جستجوی نام یا شماره موبایل مشتری..."
                className="flex-1 bg-transparent text-xs focus:outline-none sm:text-sm"
              />
            </div>

            <button
              type="button"
              onClick={() => setOnlyVip((v) => !v)}
              className={`h-11 rounded-2xl px-4 text-xs font-bold transition-colors ${
                onlyVip
                  ? 'bg-[#7A0A0D] text-[#FAF3D3]'
                  : 'bg-[#EFF1F8] text-[#1B1B21] hover:bg-[#DEE0FF]'
              }`}
            >
              فقط مشتریان VIP ({toPersianDigits(customers.filter((c) => c.isVip).length)})
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {filteredCustomers.map((c) => (
              <div
                key={c.id}
                className="space-y-3 rounded-2xl border border-[#E3E6F3] bg-white p-4 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#1B1B21]">{c.name}</span>
                      {c.isVip && (
                        <span className="rounded-md bg-[#7A0A0D] px-2 py-0.5 text-[10px] font-bold text-[#FAF3D3]">
                          VIP
                        </span>
                      )}
                    </div>
                    <div className="mt-1 text-[11px] text-[#767680]">
                      <span className="is-ltr inline-block font-semibold">
                        {toPersianDigits(c.phone)}
                      </span>{' '}
                      • {toPersianDigits(c.orderCount)} سفارش • مجموع خرید:{' '}
                      <strong>{formatToman(c.totalSpent)}</strong>
                    </div>
                  </div>

                  <a
                    href={`tel:${c.phone}`}
                    aria-label="تماس"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F5F6FB] text-[#3A4BA8] hover:bg-[#EFF2FF]"
                  >
                    <Phone className="h-4 w-4" />
                  </a>
                </div>

                {/* Wallet Credit Quick Editor */}
                <div className="flex items-center justify-between gap-2 rounded-2xl bg-[#F5F6FB] px-3 py-2">
                  <span className="text-[11px] font-medium text-[#767680]">اعتبار کیف پول:</span>
                  <FormattedNumberInput
                    size="sm"
                    ariaLabel={`کیف پول ${c.name}`}
                    value={c.walletBalance}
                    suffix="تومان"
                    onChange={(val) => updateCustomerAdmin(c.id, { walletBalance: val })}
                    className="w-40 bg-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => updateCustomerAdmin(c.id, { isVip: !c.isVip })}
                    className={`h-9 rounded-xl text-xs font-bold ${
                      c.isVip
                        ? 'bg-[#FFEDEB] text-[#7A0A0D]'
                        : 'bg-[#EFF1F8] text-[#1B1B21] hover:bg-[#DEE0FF]'
                    }`}
                  >
                    {c.isVip ? 'لغو سطح VIP' : 'ارتقا به VIP'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRecipientMode(c.phone);
                      setSubTab('sms');
                    }}
                    className="h-9 rounded-xl bg-[#EFF2FF] text-xs font-bold text-[#3A4BA8] hover:bg-[#DEE0FF]"
                  >
                    ارسال پیامک مستقیم
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
