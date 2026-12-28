import React, { useState } from 'react';
import { Check, Phone, Plus, Star } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import {
  formatTimePersian,
  formatToman,
  isValidIranMobile,
  normalizeIranPhone,
  toPersianDigits,
} from '../../utils/persian';
import { AdaptiveSheet } from '../ui/AdaptiveSheet';
import { InteractiveLocationMap } from '../ui/InteractiveLocationMap';
import { ZoodexIcon } from '../ui/ZoodexIcon';

/* ===================== 1. EXACT 1:1 ZOODEX /user PROFILE PAGE ===================== */
export const ProfilePage: React.FC = () => {
  const {
    pwa,
    currentCustomer,
    channel,
    setChannel,
    setActiveTab,
    setAppMode,
    setShowAddressSheet,
    setShowSmsDrawer,
    setShowAuthModal,
    setShowStoreInfo,
    logoutCustomer,
    unreadSmsCount,
    orders,
    pushToast,
  } = useApp();

  const totalSaved = orders
    .filter((o) => o.customerPhone === currentCustomer.phone)
    .reduce((sum, o) => sum + o.itemDiscountTotal + o.ruleDiscountTotal, 0);

  const menuItems: {
    id: string;
    label: string;
    icon: string;
    iconClass?: string;
    badge?: number;
    onClick: () => void;
  }[] = [
    {
      id: 'favorites',
      label: 'علاقه مندی ها',
      icon: 'prime-heart.svg',
      onClick: () => setActiveTab('menu'),
    },
    {
      id: 'discounts',
      label: 'جوایز و تخفیف‌ها',
      icon: 'prime-discount.svg',
      onClick: () => setActiveTab('offers'),
    },
    {
      id: 'gifts',
      label: 'کارت هدیه و کد تخفیف',
      icon: 'gift-primary.svg',
      onClick: () => setActiveTab('offers'),
    },
    {
      id: 'comments',
      label: 'نظرات من',
      icon: 'prime-comments.svg',
      onClick: () => setShowStoreInfo(true),
    },
    {
      id: 'tickets',
      label: 'پیامک‌ها و تیکت‌ها',
      icon: 'prime-ticket.svg',
      badge: unreadSmsCount || undefined,
      onClick: () => setShowSmsDrawer(true),
    },
    {
      id: 'invite',
      label: 'دعوت دوستان',
      icon: 'prime-gift.svg',
      onClick: () =>
        pushToast({
          title: 'لینک دعوت دوستان کپی شد',
          description: 'با هر دعوت موفق ۵۰,۰۰۰ تومان اعتبار هدیه دریافت کنید.',
          variant: 'success',
        }),
    },
    {
      id: 'about',
      label: 'درباره ما',
      icon: 'info.svg',
      iconClass: 'to-primary-filter h-6 w-6',
      onClick: () => setShowStoreInfo(true),
    },
    {
      id: 'pwa-install',
      label: pwa.isStandalone
        ? 'اپلیکیشن مکینه ۶۰ نصب است (PWA)'
        : 'نصب اپلیکیشن مکینه ۶۰ روی گوشی و ویندوز',
      icon: 'prime-gift.svg',
      onClick: () => pwa.openInstallSheet(),
    },
    {
      id: 'admin',
      label: 'پنل مدیریت مغازه (ویندوز / وب)',
      icon: 'collection-active.svg',
      onClick: () => setAppMode('admin'),
    },
  ];

  return (
    <div className="min-h-[100dvh] bg-white pb-24">
      {/* Exact Zoodex /user 64px Sticky Header */}
      <header className="sticky top-0 z-30 flex min-h-[calc(64px+env(safe-area-inset-top))] w-full items-center justify-between border-b-[0.5px] border-[#F3F0F4] bg-white px-4 pt-[env(safe-area-inset-top)]">
        <button
          type="button"
          onClick={() => setActiveTab('menu')}
          aria-label="بازگشت"
          className="flex h-8 w-8 items-center justify-center"
        >
          <ZoodexIcon name="chevron-r.svg" className="h-6 w-6" />
        </button>
        <span className="text-base font-medium text-[#1B1B21]">پروفایل</span>
        <div className="w-8" />
      </header>

      <section className="space-y-3 p-4">
        {/* 1. Exact User Summary Card (rounded-[10px] border-[#e7e7e7] p-[10px]) */}
        <div className="rounded-[10px] border border-[#E7E7E7] bg-white p-[12px]">
          <div className="flex items-center justify-between">
            <div>
              <span className="mb-1.5 block max-w-[220px] truncate text-sm font-medium text-[#1B1B21]">
                {currentCustomer.name}
              </span>
              <span className="is-ltr block text-right text-xs text-[#1B1B21]/60">
                {toPersianDigits(currentCustomer.phone)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowAuthModal(true)}
              className="flex items-center gap-1 text-xs font-medium text-[#3A4BA8]"
            >
              <span>اطلاعات کاربری</span>
              <ZoodexIcon name="chevron-l.svg" className="to-primary-filter h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 2. Exact 3 Quick-Action Tiles (آدرس‌ها | گردش اعتبار | پشتیبانی) */}
        <div className="grid grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => setShowAddressSheet(true)}
            className="flex h-16 flex-col items-center justify-center gap-1.5 rounded-lg border border-[#E7E7E7] bg-white p-2 transition-colors hover:bg-[#F8F9FA]"
          >
            <ZoodexIcon name="location-outline-primary.svg" className="h-6 w-6" />
            <span className="text-xs font-semibold text-[#1B1B21]">آدرس‌ها</span>
          </button>

          <button
            type="button"
            onClick={() => setShowSmsDrawer(true)}
            className="flex h-16 flex-col items-center justify-center gap-1.5 rounded-lg border border-[#E7E7E7] bg-white p-2 transition-colors hover:bg-[#F8F9FA]"
          >
            <ZoodexIcon name="prime-group.svg" className="h-6 w-6" />
            <span className="text-xs font-semibold text-[#1B1B21]">گردش اعتبار</span>
          </button>

          <button
            type="button"
            onClick={() => setShowStoreInfo(true)}
            className="flex h-16 flex-col items-center justify-center gap-1.5 rounded-lg border border-[#E7E7E7] bg-white p-2 transition-colors hover:bg-[#F8F9FA]"
          >
            <ZoodexIcon name="support2.svg" className="to-primary-filter h-6 w-6" />
            <span className="text-xs font-semibold text-[#1B1B21]">پشتیبانی</span>
          </button>
        </div>

        {/* 3. Exact Wallet Credit Box (bg-[#eff2ff] rounded-xl px-3 py-2.5) */}
        <div className="flex items-center justify-between rounded-xl bg-[#EFF2FF] px-3 py-2.5">
          <span className="text-xs text-[#515B92]">اعتبار مکینه</span>
          <button
            type="button"
            onClick={() =>
              pushToast({
                title: 'شارژ کیف پول آزمایشی',
                description: `موجودی فعلی شما ${formatToman(currentCustomer.walletBalance)} است.`,
                variant: 'info',
              })
            }
            className="flex items-center gap-1.5 text-xs font-semibold text-[#515B92]"
          >
            <span>{formatToman(currentCustomer.walletBalance)}</span>
            <ZoodexIcon name="add-square.svg" className="h-4 w-4" />
          </button>
        </div>

        {/* 4. Makineh Crimson VIP Card with preserved white gradient sheen & faded-ovals.svg */}
        <div className="vip-crimson-card relative overflow-hidden rounded-2xl p-4 text-white shadow-sm">
          <ZoodexIcon
            name="faded-ovals.svg"
            className="to-white-filter pointer-events-none absolute right-0 bottom-0 w-80 opacity-25"
          />

          <div className="relative z-10">
            <div className="mb-3 flex items-center gap-2">
              <span className="inline-flex h-5 items-center justify-center rounded-md bg-[#FAF3D3] px-2 text-[11px] font-black tracking-wider text-[#7A0A0D]">
                VIP
              </span>
              <span className="text-xs font-medium text-[#FFF8EC]">
                تخفیف ۱۰ تا ۳۰٪ همراه با ارسال رایگان در سایت و اپلیکیشن اندروید
              </span>
            </div>

            {/* 2-Col Translucent Frosted White Stats Pill with vertical white divider */}
            <div className="relative mb-4 grid w-full grid-cols-2 rounded-2xl bg-gradient-to-b from-white/25 to-white/15 py-3 text-center backdrop-blur-[2px]">
              <div className="flex flex-col items-center justify-center gap-1">
                <span className="text-xs text-white/85">سود و تخفیف دریافتی</span>
                <span className="text-sm font-bold text-white">
                  {formatToman(totalSaved > 0 ? totalSaved : 79350)}
                </span>
              </div>

              <div className="pointer-events-none absolute top-1/2 left-1/2 h-9 w-[2px] -translate-x-1/2 -translate-y-1/2 bg-white/75" />

              <div className="flex flex-col items-center justify-center gap-1">
                <span className="text-xs text-white/85">تعداد سفارش</span>
                <span className="text-sm font-bold text-white">
                  {toPersianDigits(currentCustomer.orderCount)}
                </span>
              </div>
            </div>

            {/* White Full-Width CTA Button */}
            <button
              type="button"
              onClick={() => {
                setChannel(channel === 'android' ? 'web' : 'android');
                pushToast({
                  title:
                    channel === 'android'
                      ? 'تغییر به نمای وب‌سایت (۱۰٪ تخفیف)'
                      : 'نمای اپلیکیشن اندروید (۳۰٪ تخفیف) فعال شد!',
                  variant: 'success',
                });
              }}
              className="h-10 w-full rounded-2xl bg-white text-sm font-bold text-[#7A0A0D] transition-colors hover:bg-[#FFF8EC]"
            >
              {channel === 'android'
                ? 'اپلیکیشن اندروید فعال است (بازگشت به وب)'
                : 'تست اپلیکیشن اندروید (تخفیف ۳۰٪)'}
            </button>
          </div>
        </div>

        {/* 5. Exact Zoodex Account Menu List (rounded-2xl border-[#e3e6f3] px-3) */}
        <div className="divide-y divide-[#F3F0F4] rounded-2xl border border-[#E3E6F3] bg-white px-3">
          {menuItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className="flex w-full items-center justify-between py-3.5 text-right transition-colors hover:bg-[#FBFBFF]"
            >
              <div className="flex items-center gap-3.5">
                <div className="flex h-8 w-8 items-center justify-center">
                  <ZoodexIcon name={item.icon} className={item.iconClass ?? 'h-7 w-7'} />
                </div>
                <span className="text-sm font-medium text-[#1B1B21]">{item.label}</span>
              </div>

              <div className="flex items-center gap-2">
                {item.badge && item.badge > 0 && (
                  <span className="rounded-full bg-[#BA1A20] px-2 py-0.5 text-[10px] font-bold text-white">
                    {toPersianDigits(item.badge)}
                  </span>
                )}
                <ZoodexIcon name="chevron-l.svg" className="h-4 w-4 opacity-50" />
              </div>
            </button>
          ))}

          {/* Logout Row with prime-exit.svg */}
          <button
            type="button"
            onClick={() => {
              logoutCustomer();
              setShowAuthModal(true);
            }}
            className="flex w-full items-center justify-between py-3.5 text-right hover:bg-[#FFFBFB]"
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-8 w-8 items-center justify-center">
                <ZoodexIcon name="prime-exit.svg" className="h-6 w-6" />
              </div>
              <span className="text-sm font-medium text-[#BA1A20]">خروج از حساب کاربری</span>
            </div>
            <ZoodexIcon name="chevron-l.svg" className="h-4 w-4 opacity-40" />
          </button>
        </div>
      </section>
    </div>
  );
};

/* ===================== 2. MOBILE OTP AUTH MODAL ===================== */
export const MobileOtpAuthModal: React.FC = () => {
  const { showAuthModal, setShowAuthModal, loginWithMobile, pushToast } = useApp();
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('09131405599');
  const [name, setName] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [error, setError] = useState('');

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const norm = normalizeIranPhone(phone);
    if (!isValidIranMobile(norm)) {
      setError('شماره موبایل معتبر وارد کنید (مثلاً 09131234567)');
      return;
    }
    setError('');
    const code = String(Math.floor(10000 + Math.random() * 89999));
    setGeneratedOtp(code);
    setOtpInput(code);
    setStep('otp');
    pushToast({
      title: 'پیامک کد تأیید ارسال شد',
      description: `کد تأیید ورود شما به فودکس: ${toPersianDigits(code)}`,
      variant: 'sms',
    });
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpInput.trim() !== generatedOtp) {
      setError('کد تأیید واردشده صحیح نیست.');
      return;
    }
    loginWithMobile(normalizeIranPhone(phone), name);
    setStep('phone');
    setError('');
  };

  return (
    <AdaptiveSheet
      open={showAuthModal}
      onClose={() => setShowAuthModal(false)}
      title="ورود یا ثبت‌نام با شماره موبایل"
      zIndexClass="z-[65]"
    >
      {step === 'phone' ? (
        <form onSubmit={handleSendOtp} className="space-y-4">
          <p className="text-xs leading-relaxed text-[#767680]">
            شماره موبایل خود را وارد کنید تا سوابق سفارش، آدرس‌ها و تخفیف‌های اختصاصی شما (خرید اول، خرید دوم یا VIP) فعال شود.
          </p>

          <div>
            <label htmlFor="auth-phone" className="mb-1.5 block text-xs font-bold text-[#1B1B21]">
              شماره موبایل
            </label>
            <div className="relative">
              <Phone className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#767680]" />
              <input
                id="auth-phone"
                type="tel"
                inputMode="numeric"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="09131234567"
                className="is-ltr h-12 w-full rounded-2xl border border-[#C8C5CA] bg-[#F8F9FA] pr-10 pl-4 text-left text-sm font-bold tracking-wider focus:border-[#3A4BA8] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label htmlFor="auth-name" className="mb-1.5 block text-xs font-bold text-[#1B1B21]">
              نام و نام خانوادگی (اختیاری)
            </label>
            <input
              id="auth-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="مثلاً علی محمدی"
              className="h-11 w-full rounded-2xl border border-[#C8C5CA] bg-[#F8F9FA] px-4 text-sm focus:border-[#3A4BA8] focus:bg-white"
            />
          </div>

          {error && <p className="text-xs font-semibold text-[#BA1A20]">{error}</p>}

          <button
            type="submit"
            className="h-12 w-full rounded-2xl bg-[#3A4BA8] text-sm font-bold text-white hover:bg-[#2C3D9A]"
          >
            ارسال کد تأیید پیامکی
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerify} className="space-y-4">
          <div className="rounded-2xl bg-[#EFF2FF] p-3 text-xs text-[#00105B]">
            کد ۵ رقمی به شماره <strong>{toPersianDigits(normalizeIranPhone(phone))}</strong> پیامک شد
            (در دمو کد <strong>{toPersianDigits(generatedOtp)}</strong> خودکار پر شده است).
          </div>

          <div>
            <label htmlFor="auth-otp" className="mb-1.5 block text-xs font-bold text-[#1B1B21]">
              کد تأیید ۵ رقمی
            </label>
            <input
              id="auth-otp"
              type="text"
              inputMode="numeric"
              maxLength={5}
              value={otpInput}
              onChange={(e) => setOtpInput(e.target.value)}
              className="is-ltr h-12 w-full rounded-2xl border border-[#3A4BA8] bg-white text-center text-lg font-extrabold tracking-[0.5em]"
            />
          </div>

          {error && <p className="text-xs font-semibold text-[#BA1A20]">{error}</p>}

          <div className="flex gap-2">
            <button
              type="submit"
              className="h-12 flex-1 rounded-2xl bg-[#3A4BA8] text-sm font-bold text-white hover:bg-[#2C3D9A]"
            >
              تأیید و ورود
            </button>
            <button
              type="button"
              onClick={() => setStep('phone')}
              className="h-12 rounded-2xl border border-[#E3E6F3] px-4 text-xs font-bold text-[#46464F]"
            >
              اصلاح شماره
            </button>
          </div>
        </form>
      )}
    </AdaptiveSheet>
  );
};

/* ===================== 3. ADDRESS & INTERACTIVE MAP SHEET ===================== */
export const AddressMapSheet: React.FC = () => {
  const {
    showAddressSheet,
    setShowAddressSheet,
    currentCustomer,
    selectAddress,
    addCustomerAddress,
  } = useApp();

  const [addingNew, setAddingNew] = useState(false);
  const [label, setLabel] = useState('خانه جدید');
  const [fullAddress, setFullAddress] = useState('بلوار جمهوری، خیابان شفا، کوچه ۱۳');
  const [detail, setDetail] = useState('پلاک ۱۵، واحد ۲');
  const [picked, setPicked] = useState({
    lat: 30.2892,
    lng: 57.0688,
    zone: 'منطقه ۱ (نزدیک)',
    distanceKm: 1.8,
    deliveryFee: 39000,
  });

  const handleSaveNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullAddress.trim()) return;
    addCustomerAddress({
      label: label.trim() || 'آدرس جدید',
      fullAddress: fullAddress.trim(),
      detail: detail.trim() || undefined,
      ...picked,
    });
    setAddingNew(false);
    setShowAddressSheet(false);
  };

  return (
    <AdaptiveSheet
      open={showAddressSheet}
      onClose={() => {
        setAddingNew(false);
        setShowAddressSheet(false);
      }}
      title={addingNew ? 'ثبت لوکیشن و آدرس جدید روی نقشه' : 'انتخاب آدرس'}
      zIndexClass="z-[62]"
    >
      {!addingNew ? (
        <div className="space-y-3">
          {/* Exact Zoodex 'ثبت آدرس جدید' bar */}
          <button
            type="button"
            onClick={() => setAddingNew(true)}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#F5F6FB] text-sm font-medium text-[#3A4BA8] hover:bg-[#EFF2FF]"
          >
            <ZoodexIcon name="add-square.svg" className="to-primary-filter h-5 w-5" />
            <span>ثبت آدرس جدید</span>
          </button>

          {currentCustomer.addresses.map((addr) => {
            const active = addr.id === currentCustomer.selectedAddressId;
            return (
              <button
                key={addr.id}
                type="button"
                onClick={() => {
                  selectAddress(addr.id);
                  setShowAddressSheet(false);
                }}
                className={`flex w-full items-start justify-between gap-3 rounded-2xl border p-3.5 text-right transition-all ${
                  active
                    ? 'border-[#3A4BA8] bg-[#EFF2FF]/45'
                    : 'border-[#E9EBF5] bg-white hover:bg-[#F5F6FB]'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${
                      active ? 'border-[#3A4BA8]' : 'border-[#C8C5CA]'
                    }`}
                  >
                    {active && <span className="h-3 w-3 rounded-full bg-[#3A4BA8]" />}
                  </span>
                  <div>
                    <div className="text-sm font-bold text-[#1B1B21]">
                      {addr.label}{' '}
                      <span className="text-xs font-normal text-[#767680]">({addr.zone})</span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#46464F]">{addr.fullAddress}</p>
                    <span className="mt-1 inline-block text-[11px] font-medium text-[#3A4BA8]">
                      فاصله {toPersianDigits(addr.distanceKm)} کیلومتر • هزینه پیک:{' '}
                      {formatToman(addr.deliveryFee)}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <form onSubmit={handleSaveNew} className="space-y-3.5">
          <InteractiveLocationMap
            onSelectPoint={(pt) => {
              setPicked({
                lat: pt.lat,
                lng: pt.lng,
                zone: pt.zone,
                distanceKm: pt.distanceKm,
                deliveryFee: pt.deliveryFee,
              });
              setFullAddress(pt.suggestedAddress);
            }}
          />

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#1B1B21]">عنوان آدرس</label>
              <input
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#C8C5CA] px-3 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#1B1B21]">پلاک و واحد</label>
              <input
                type="text"
                value={detail}
                onChange={(e) => setDetail(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#C8C5CA] px-3 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#1B1B21]">نشانی دقیق متنی</label>
            <input
              type="text"
              value={fullAddress}
              onChange={(e) => setFullAddress(e.target.value)}
              className="h-10 w-full rounded-xl border border-[#C8C5CA] px-3 text-xs"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              className="h-12 flex-1 rounded-2xl bg-[#3A4BA8] text-sm font-bold text-white"
            >
              تایید ({formatToman(picked.deliveryFee)})
            </button>
            <button
              type="button"
              onClick={() => setAddingNew(false)}
              className="h-12 rounded-2xl border border-[#E3E6F3] px-4 text-xs font-bold text-[#46464F]"
            >
              بازگشت
            </button>
          </div>
        </form>
      )}
    </AdaptiveSheet>
  );
};

/* ===================== 4. STORE INFO, MAP & REVIEWS SHEET (Zoodex vendor info) ===================== */
export const StoreInfoSheet: React.FC = () => {
  const { showStoreInfo, setShowStoreInfo, settings, products } = useApp();
  const [tab, setTab] = useState<'info' | 'comments' | 'about'>('info');

  const allReviews = products.flatMap((p) => p.reviews ?? []);

  return (
    <AdaptiveSheet
      open={showStoreInfo}
      onClose={() => setShowStoreInfo(false)}
      title="توضیحات"
      fullHeight
      zIndexClass="z-[60]"
    >
      <div className="mb-4 flex gap-5 border-b border-[#F3F0F4]">
        {(
          [
            { id: 'info', label: 'اطلاعات مجموعه' },
            { id: 'comments', label: `نظرات کاربران (${toPersianDigits(allReviews.length)})` },
            { id: 'about', label: 'درباره' },
          ] as { id: 'info' | 'comments' | 'about'; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`pb-2.5 text-sm transition-colors ${
              tab === t.id
                ? 'border-b-2 border-[#3A4BA8] font-medium text-[#1B1B21]'
                : 'text-[#767680] hover:text-[#1B1B21]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'info' && (
        <div className="space-y-4">
          <InteractiveLocationMap readOnly />
          <div className="space-y-3 rounded-2xl bg-[#F5F6FB] p-4 text-xs">
            <div className="flex items-start gap-2">
              <ZoodexIcon name="location-outline-primary.svg" className="h-5 w-5 shrink-0" />
              <div>
                <div className="font-bold text-[#1B1B21]">آدرس مجموعه</div>
                <p className="mt-0.5 text-[#46464F]">{settings.address}</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <ZoodexIcon name="store-status-clock.svg" className="to-primary-filter h-5 w-5 shrink-0" />
              <div>
                <div className="font-bold text-[#1B1B21]">ساعات کاری</div>
                <p className="mt-0.5 text-[#46464F]">{settings.workingHours}</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <ZoodexIcon name="support2.svg" className="to-primary-filter h-5 w-5 shrink-0" />
              <div>
                <div className="font-bold text-[#1B1B21]">تلفن مستقیم</div>
                <p className="is-ltr mt-0.5 text-right text-[#46464F]">{settings.phone}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'comments' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-2xl bg-[#F5F6FB] p-4">
            <div>
              <div className="text-2xl font-black text-[#1B1B21]">
                {toPersianDigits(settings.rating)}{' '}
                <span className="text-sm font-medium text-[#767680]">/ ۵</span>
              </div>
              <p className="mt-0.5 text-xs text-[#767680]">
                {toPersianDigits(settings.reviewCount)} نظر طبق عملکرد سه ماهه اخیر مجموعه
              </p>
            </div>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} className="h-5 w-5 fill-[#FFBB18] text-[#FFBB18]" />
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {allReviews.map((rev) => (
              <div key={rev.id} className="rounded-2xl border border-[#EFF1F8] p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[#1B1B21]">{rev.author}</span>
                  <span className="text-[11px] text-[#767680]">{rev.date}</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#46464F]">{rev.comment}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'about' && (
        <div className="space-y-3 rounded-2xl bg-[#F5F6FB] p-4 text-sm leading-relaxed text-[#46464F]">
          <h3 className="font-bold text-[#1B1B21]">{settings.name}</h3>
          <p>{settings.tagline}</p>
          <p className="text-xs">
            سفارش آنلاین مستقیم از آشپزخانه اختصاصی با تخفیف‌های هوشمند وب و اپلیکیشن اندروید، پیگیری زنده مراحل پخت و پیامک اطلاع‌رسانی خودکار.
          </p>
        </div>
      )}
    </AdaptiveSheet>
  );
};

/* ===================== 5. PREORDER TIME SLOT SHEET ===================== */
export const PreorderSheet: React.FC = () => {
  const { showPreorderSheet, setShowPreorderSheet, scheduledSlot, setScheduledSlot } = useApp();

  const slots = [
    'فوری',
    'امروز ۱۹:۳۰ - ۲۰:۰۰',
    'امروز ۲۰:۰۰ - ۲۰:۳۰',
    'امروز ۲۰:۳۰ - ۲۱:۰۰',
    'امروز ۲۱:۰۰ - ۲۱:۳۰',
    'امروز ۲۱:۳۰ - ۲۲:۰۰',
  ];

  return (
    <AdaptiveSheet
      open={showPreorderSheet}
      onClose={() => setShowPreorderSheet(false)}
      title="انتخاب زمان ارسال / پیش سفارش"
      zIndexClass="z-[64]"
    >
      <div className="space-y-2">
        {slots.map((slot) => {
          const active = scheduledSlot === slot;
          return (
            <button
              key={slot}
              type="button"
              onClick={() => {
                setScheduledSlot(slot);
                setShowPreorderSheet(false);
              }}
              className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-sm font-medium ${
                active
                  ? 'border-[#3A4BA8] bg-[#EFF2FF] font-bold text-[#00105B]'
                  : 'border-[#EFF1F8] bg-white text-[#1B1B21] hover:bg-[#F5F6FB]'
              }`}
            >
              <span>{slot === 'فوری' ? 'سریع‌ترین زمان ممکن (فوری)' : slot}</span>
              {active && <Check className="h-4 w-4 text-[#3A4BA8]" />}
            </button>
          );
        })}
      </div>
    </AdaptiveSheet>
  );
};

/* ===================== 6. SMS & PUSH NOTIFICATIONS INBOX ===================== */
export const SmsNotificationsDrawer: React.FC = () => {
  const { showSmsDrawer, setShowSmsDrawer, smsLogs, markAllSmsRead } = useApp();

  return (
    <AdaptiveSheet
      open={showSmsDrawer}
      onClose={() => {
        markAllSmsRead();
        setShowSmsDrawer(false);
      }}
      title="پیامک‌ها (SMS) و اعلان‌های سفارش"
      zIndexClass="z-[65]"
    >
      <div className="space-y-3">
        {smsLogs.map((sms) => (
          <div
            key={sms.id}
            className={`rounded-2xl border p-3.5 ${
              sms.read ? 'border-[#EFF1F8] bg-white' : 'border-[#BAC3FF] bg-[#F8F8FF]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#00105B]">
                <ZoodexIcon name="prime-ticket.svg" className="h-5 w-5" />
                <span>{sms.title}</span>
              </div>
              <span className="text-[10px] text-[#767680]">
                {formatTimePersian(sms.createdAt)} • {sms.medium === 'sms' ? 'SMS' : 'Push'}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#46464F]">{sms.message}</p>
            <div className="mt-1.5 flex items-center justify-between text-[10px] text-[#767680]">
              <span>گیرنده: {sms.recipientName}</span>
              <span className="is-ltr">{toPersianDigits(sms.recipientPhone)}</span>
            </div>
          </div>
        ))}
      </div>
    </AdaptiveSheet>
  );
};
