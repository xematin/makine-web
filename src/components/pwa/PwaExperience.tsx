import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  PlusSquare,
  RefreshCw,
  Share,
  Smartphone,
  Sparkles,
  WifiOff,
  X,
  Zap,
} from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { AdaptiveSheet } from '../ui/AdaptiveSheet';

export const PwaExperience: React.FC = () => {
  const { pwa, appMode, activeTab, cartTotalCount, pushToast } = useApp();
  const [delayedVisible, setDelayedVisible] = useState(false);

  // Show the subtle install pill after a calm 3s delay so initial storefront load stays pristine
  useEffect(() => {
    const t = window.setTimeout(() => setDelayedVisible(true), 2800);
    return () => window.clearTimeout(t);
  }, []);

  const showFloatingInstallBanner =
    delayedVisible &&
    !pwa.isStandalone &&
    !pwa.bannerDismissed &&
    appMode === 'customer' &&
    activeTab === 'menu' &&
    cartTotalCount === 0;

  const handleInstallClick = async () => {
    const res = await pwa.triggerInstall();
    if (res === 'accepted') {
      pushToast({
        title: 'اپلیکیشن مکینه ۶۰ در حال نصب است!',
        description: 'از این پس با ۳۰٪ تخفیف ویژه اپلیکیشن و اجرای تمام‌صفحه سفارش دهید.',
        variant: 'success',
      });
    }
  };

  return (
    <>
      {/* 1. Calm Offline Status Strip */}
      {!pwa.isOnline && (
        <div
          role="status"
          className="fixed top-0 right-0 left-0 z-[100] flex items-center justify-center gap-2 bg-[#7A0A0D] px-4 pt-[calc(0.5rem+env(safe-area-inset-top))] pb-2 text-xs font-bold text-[#FAF3D3] shadow-md"
        >
          <WifiOff className="h-4 w-4 shrink-0" />
          <span>حالت آفلاین فعال است — منو در دسترس است؛ برای ثبت سفارش اتصال اینترنت را وصل کنید</span>
        </div>
      )}

      {/* 2. Service Worker Update Ready Banner */}
      {pwa.updateAvailable && (
        <div className="fixed bottom-24 left-1/2 z-[90] w-[calc(100%-24px)] max-w-[440px] -translate-x-1/2 rounded-2xl border border-[#3A4BA8]/30 bg-[#00105B] p-3 text-white shadow-2xl animate-modal-in">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15">
                <RefreshCw className="h-4 w-4 text-[#FAF3D3]" />
              </div>
              <div>
                <div className="text-xs font-extrabold">نسخه جدید مکینه ۶۰ آماده است</div>
                <div className="text-[11px] text-white/75">برای دریافت بهبودها یک‌بار بروزرسانی کنید</div>
              </div>
            </div>
            <button
              type="button"
              onClick={pwa.applyUpdate}
              className="h-9 shrink-0 rounded-xl bg-[#FAF3D3] px-3.5 text-xs font-extrabold text-[#7A0A0D] hover:bg-white"
            >
              بروزرسانی
            </button>
          </div>
        </div>
      )}

      {/* 3. Tasteful, Non-Intrusive Floating Install Strip (Only on Customer Menu when cart is empty) */}
      {showFloatingInstallBanner && (
        <div className="max-w-app pointer-events-none fixed bottom-[84px] left-1/2 z-[42] w-full -translate-x-1/2 px-3 pb-[env(safe-area-inset-bottom)]">
          <div className="pointer-events-auto flex items-center justify-between gap-2.5 rounded-2xl border border-[#7A0A0D]/20 bg-white/95 p-2.5 shadow-[0_10px_30px_rgba(15,18,40,0.16)] backdrop-blur-md animate-sheet-up">
            <div
              role="button"
              tabIndex={0}
              onClick={pwa.openInstallSheet}
              onKeyDown={(e) => e.key === 'Enter' && pwa.openInstallSheet()}
              className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5"
            >
              <img
                src="/icons/icon-192.png"
                alt="اپلیکیشن مکینه ۶۰"
                className="h-11 w-11 shrink-0 rounded-xl object-cover shadow-xs"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-xs font-extrabold text-[#1B1B21] sm:text-sm">
                    نصب وب‌اپلیکیشن مکینه ۶۰
                  </span>
                  <span className="shrink-0 rounded-md bg-[#7A0A0D] px-1.5 py-0.5 text-[9px] font-black text-[#FAF3D3]">
                    ۳۰٪ تخفیف
                  </span>
                </div>
                <p className="truncate text-[11px] text-[#767680]">
                  اجرای تمام‌صفحه و سریع روی گوشی و ویندوز بدون نیاز به استور
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={handleInstallClick}
                className="inline-flex h-9 items-center gap-1 rounded-xl bg-[#7A0A0D] px-3 text-xs font-bold text-white transition-colors hover:bg-[#590507]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>نصب</span>
              </button>
              <button
                type="button"
                onClick={pwa.dismissBanner}
                aria-label="بستن پیشنهاد نصب"
                className="flex h-8 w-8 items-center justify-center rounded-xl text-[#767680] hover:bg-[#F5F6FB]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Tasteful Dedicated Install & iOS/Android/Desktop Guide Sheet */}
      <AdaptiveSheet
        open={pwa.installSheetOpen}
        onClose={pwa.closeInstallSheet}
        title="نصب اپلیکیشن اغذیه دهه ۶۰ مکینه"
      >
        <div className="space-y-4">
          {/* Branded App Card Hero */}
          <div className="vip-crimson-card relative overflow-hidden rounded-3xl p-4 text-white">
            <div className="relative z-10 flex items-center gap-3.5">
              <img
                src="/icons/icon-192.png"
                alt="مکینه ۶۰"
                className="h-16 w-16 shrink-0 rounded-2xl shadow-lg ring-2 ring-[#FAF3D3]/60"
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <h3 className="text-base font-extrabold text-white">اغذیه دهه ۶۰ مکینه</h3>
                  <span className="rounded-md bg-[#FAF3D3] px-2 py-0.5 text-[10px] font-black text-[#7A0A0D]">
                    PWA
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-white/85">
                  نصب مستقیم و امن روی اندروید، آیفون (iOS) و ویندوز بدون اشغال حافظه و با ۳۰٪
                  تخفیف دائمی اپلیکیشن
                </p>
              </div>
            </div>
          </div>

          {/* 3 Native PWA Perks */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="matte-widget-surface-warm rounded-2xl p-2.5">
              <Sparkles className="mx-auto h-5 w-5 text-[#7A0A0D] dark:text-[#FF8E93]" />
              <div className="mt-1.5 text-[11px] font-extrabold text-[#1B1B21]">۳۰٪ تخفیف اپ</div>
              <div className="mt-0.5 text-[10px] text-[#767680]">فعال خودکار</div>
            </div>
            <div className="matte-widget-surface-slate rounded-2xl p-2.5">
              <Zap className="mx-auto h-5 w-5 text-[#3A4BA8] dark:text-[#9DB0FF]" />
              <div className="mt-1.5 text-[11px] font-extrabold text-[#1B1B21]">اجرای سریع</div>
              <div className="mt-0.5 text-[10px] text-[#767680]">تمام‌صفحه واقعی</div>
            </div>
            <div className="matte-widget-surface rounded-2xl p-2.5">
              <Smartphone className="mx-auto h-5 w-5 text-[#1E6F43] dark:text-[#7CE8A5]" />
              <div className="mt-1.5 text-[11px] font-extrabold text-[#1B1B21]">حالت آفلاین</div>
              <div className="mt-0.5 text-[10px] text-[#767680]">حجم زیر ۱ مگ</div>
            </div>
          </div>

          {/* Smart Platform-Specific Action */}
          {pwa.isStandalone ? (
            <div className="flex items-center gap-2.5 rounded-2xl bg-[#D4FFDC] p-3.5 text-xs font-bold text-[#002204]">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span>اپلیکیشن مکینه ۶۰ هم‌اکنون روی دستگاه شما نصب و در حال اجرا است!</span>
            </div>
          ) : pwa.canNativeInstall ? (
            <button
              type="button"
              onClick={handleInstallClick}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#3A4BA8] text-sm font-extrabold text-white shadow-md hover:bg-[#2C3D9A]"
            >
              <Download className="h-4 w-4" />
              <span>نصب مستقیم اپلیکیشن روی دستگاه</span>
            </button>
          ) : pwa.isIos ? (
            <div className="space-y-2.5 rounded-2xl border border-[#DCE1F6] bg-[#F5F7FF] p-4 text-xs">
              <div className="font-extrabold text-[#00105B]">
                راهنمای نصب ۳ مرحله‌ای روی آیفون و آیپد (Safari):
              </div>
              <ol className="space-y-2.5 text-[#46464F]">
                <li className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-white font-bold text-[#3A4BA8] shadow-2xs">
                    ۱
                  </span>
                  <span>
                    دکمه <strong className="inline-flex items-center gap-1 text-[#1B1B21]">اشتراک‌گذاری <Share className="h-3.5 w-3.5 text-[#3A4BA8]" /></strong> در نوار پایین مرورگر سافاری را لمس کنید.
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-white font-bold text-[#3A4BA8] shadow-2xs">
                    ۲
                  </span>
                  <span>
                    به پایین اسکرول کرده و <strong className="inline-flex items-center gap-1 text-[#1B1B21]">Add to Home Screen <PlusSquare className="h-3.5 w-3.5 text-[#3A4BA8]" /></strong> را بزنید.
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-white font-bold text-[#3A4BA8] shadow-2xs">
                    ۳
                  </span>
                  <span>
                    در بالا سمت راست روی <strong className="text-[#1B1B21]">Add</strong> بزنید تا آیکن مکینه ۶۰ به صفحه اصلی اضافه شود.
                  </span>
                </li>
              </ol>
            </div>
          ) : (
            <div className="space-y-2.5 rounded-2xl border border-[#DCE1F6] bg-[#F5F7FF] p-4 text-xs">
              <div className="font-extrabold text-[#00105B]">
                نصب روی اندروید (Chrome) یا دسکتاپ ویندوز / مک:
              </div>
              <ol className="space-y-2 leading-relaxed text-[#46464F]">
                <li>
                  <strong>۱. در گوشی اندروید:</strong> منوی سه‌نقطه بالا سمت راست مرورگر Chrome را
                  بزنید و گزینه <strong>«نصب برنامه / Install app»</strong> یا{' '}
                  <strong>«Add to Home screen»</strong> را انتخاب کنید.
                </li>
                <li>
                  <strong>۲. در ویندوز و مک:</strong> روی آیکن <strong>نصب (Install)</strong> در
                  سمت چپ/راست نوار آدرس مرورگر Chrome یا Edge کلیک کنید تا به‌صورت نرم‌افزار مستقل
                  ویندوز نصب شود.
                </li>
              </ol>
            </div>
          )}
        </div>
      </AdaptiveSheet>
    </>
  );
};
