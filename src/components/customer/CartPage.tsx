import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import {
  calcDiscountPercent,
  formatPercent,
  formatToman,
  toPersianDigits,
} from '../../utils/persian';
import { QuantityStepper } from '../ui/QuantityStepper';
import { ZoodexAssetImg, ZoodexIcon } from '../ui/ZoodexIcon';

export const CartPage: React.FC = () => {
  const {
    settings,
    cart,
    channel,
    setChannel,
    scheduledSlot,
    orderNote,
    setOrderNote,
    couponCode,
    setCouponCode,
    discountEval,
    incrementCartItem,
    decrementCartItem,
    clearCart,
    setActiveTab,
    setShowCheckout,
    setShowPreorderSheet,
    currentCustomer,
    setShowAuthModal,
  } = useApp();

  const [couponDraft, setCouponDraft] = useState(couponCode);

  if (cart.length === 0) {
    return (
      <div className="flex min-h-[100dvh] flex-col bg-white pb-20">
        <header className="sticky top-0 z-20 grid min-h-[calc(64px+env(safe-area-inset-top))] grid-cols-[2rem_1fr_2rem] items-center border-b-[0.5px] border-[#F3F0F4] bg-white px-4 pt-[env(safe-area-inset-top)]">
          <button
            type="button"
            onClick={() => setActiveTab('menu')}
            aria-label="بازگشت"
            className="flex h-8 w-8 items-center justify-center"
          >
            <ZoodexIcon name="chevron-r.svg" className="h-6 w-6" />
          </button>
          <h1 className="text-center text-base font-medium text-[#1B1B21]">سبد خرید</h1>
          <div />
        </header>

        <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <ZoodexAssetImg
            file="empty-cart.png"
            alt="سبد خرید خالی"
            className="mb-4 h-36 w-36 object-contain"
          />
          <p className="text-sm font-medium text-[#767680]">متاسفانه سبد خرید شما خالی است!</p>
          <button
            type="button"
            onClick={() => setActiveTab('menu')}
            className="mt-5 rounded-full border border-[#3A4BA8] px-6 py-2 text-sm font-medium text-[#3A4BA8] transition-colors hover:bg-[#EFF2FF]"
          >
            با تخفیف خرید کن!
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-white pb-32">
      {/* Exact Zoodex 3-col Cart Sticky Header */}
      <header className="sticky top-0 z-20 grid min-h-[calc(64px+env(safe-area-inset-top))] grid-cols-[2rem_1fr_2rem] items-center border-b-[0.5px] border-[#F3F0F4] bg-white px-4 pt-[env(safe-area-inset-top)]">
        <button
          type="button"
          onClick={() => setActiveTab('menu')}
          aria-label="بازگشت"
          className="flex h-8 w-8 items-center justify-center"
        >
          <ZoodexIcon name="chevron-r.svg" className="h-6 w-6" />
        </button>
        <h1 className="text-center text-base font-medium text-[#1B1B21]">سبد خرید</h1>
        <button
          type="button"
          onClick={clearCart}
          aria-label="حذف سبد خرید"
          className="flex h-8 w-8 items-center justify-center"
        >
          <ZoodexIcon name="trash.svg" className="h-5 w-5 opacity-70" />
        </button>
      </header>

      {/* Exact Zoodex Vendor Band (h-14 bg-surface-1) */}
      <div className="flex h-14 items-center justify-between bg-[#F5F6FB] px-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#DEE0FF]">
            <ZoodexIcon name="collection.svg" className="to-primary-filter h-5 w-5" />
          </span>
          <span className="text-sm font-semibold text-[#1B1B21]">{settings.name}</span>
        </div>
        <button
          type="button"
          onClick={() => setActiveTab('menu')}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#3A4BA8]"
        >
          <span>صفحه مجموعه</span>
          <ZoodexIcon name="arrow-left-up-outline.svg" className="to-primary-filter h-4 w-4" />
        </button>
      </div>

      <div className="space-y-4 px-4 pt-3">
        {/* Exact Zoodex Preorder Bar (h-10 rounded-2xl bg-primary-95) */}
        <div className="flex h-10 items-center justify-between rounded-2xl bg-[#EFF2FF] px-3.5 text-xs">
          <span className="font-medium text-[#1B1B21]">
            زمان آماده سازی : {toPersianDigits(settings.defaultPrepMinutes)} دقیقه
            {scheduledSlot !== 'فوری' ? ` (${scheduledSlot})` : ''}
          </span>
          <button
            type="button"
            onClick={() => setShowPreorderSheet(true)}
            className="inline-flex items-center gap-1 font-medium text-[#3A4BA8]"
          >
            <span>پیش سفارش</span>
            <ZoodexIcon name="arrow-l-primary.svg" className="h-4 w-4" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="divide-y divide-[#F3F0F4]">
          {cart.map((item) => {
            const extrasSum = item.extras.reduce((s, e) => s + e.price, 0);
            const unitNow = item.unitPrice + extrasSum;
            const unitOrig = (item.unitOriginalPrice ?? item.unitPrice) + extrasSum;
            const pct = calcDiscountPercent(unitNow, unitOrig);

            return (
              <div key={item.key} className="flex items-start justify-between gap-3 py-3.5">
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium text-[#1B1B21]">
                    {item.name}
                    {item.variantLabel && (
                      <span className="mr-1.5 text-xs text-[#767680]">({item.variantLabel})</span>
                    )}
                  </div>
                  {item.extras.length > 0 && (
                    <p className="mt-0.5 text-[11px] text-[#767680]">
                      افزودنی‌ها: {item.extras.map((e) => e.label).join('، ')}
                    </p>
                  )}
                  <div className="mt-1.5 flex items-center gap-2">
                    <span className="text-sm font-bold text-[#1B1B21]">
                      {formatToman(unitNow * item.quantity)}
                    </span>
                    {pct > 0 && (
                      <>
                        <span className="rounded-2xl bg-[#BA1A20] px-1.5 py-0.5 text-[10px] font-bold text-white">
                          {formatPercent(pct)}
                        </span>
                        <span className="text-xs text-[#767680] line-through">
                          {formatToman(unitOrig * item.quantity, false)}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <QuantityStepper
                  quantity={item.quantity}
                  size="sm"
                  onAdd={() => incrementCartItem(item.key)}
                  onIncrement={() => incrementCartItem(item.key)}
                  onDecrement={() => decrementCartItem(item.key)}
                />
              </div>
            );
          })}
        </div>

        {/* Exact Zoodex Order Note Textarea */}
        <textarea
          value={orderNote}
          onChange={(e) => setOrderNote(e.target.value)}
          placeholder={`توضیحات برای ${settings.name}`}
          className="h-20 w-full resize-none rounded-2xl border border-[#767680] bg-white p-3 text-sm text-[#1B1B21] placeholder:text-[#ACAAAF] focus:border-[#3A4BA8] focus:outline-none"
        />

        {/* Coupon Input */}
        <div className="flex items-center gap-2 rounded-2xl border border-[#E9EBF5] bg-white px-3 py-2">
          <input
            type="text"
            value={couponDraft}
            onChange={(e) => setCouponDraft(e.target.value)}
            placeholder="کد تخفیف (کد تستی: FOODEX20)"
            className="is-ltr h-8 flex-1 bg-transparent text-left text-xs font-medium text-[#1B1B21] placeholder:text-right placeholder:text-[#ACAAAF] focus:outline-none"
          />
          <button
            type="button"
            disabled={!couponDraft.trim()}
            onClick={() => setCouponCode(couponDraft.trim())}
            className="h-8 w-24 rounded-2xl bg-[#3A4BA8] text-xs font-medium text-white disabled:pointer-events-none disabled:opacity-50"
          >
            اعمال
          </button>
        </div>
        {discountEval.couponMessage && (
          <p
            className={`-mt-2 text-xs font-medium ${
              discountEval.couponStatus === 'applied' ? 'text-[#3B6939]' : 'text-[#BA1A20]'
            }`}
          >
            {discountEval.couponMessage}
          </p>
        )}

        {/* Smart Near-Miss Hints */}
        {discountEval.nearMissHints.length > 0 && (
          <div className="space-y-1 rounded-2xl border border-[#FFDEA7] bg-[#FFFBF2] p-3">
            {discountEval.nearMissHints.map((hint, idx) => (
              <div key={idx} className="flex items-start gap-2 text-xs text-[#5E4200]">
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E37100]" />
                <span>{hint}</span>
              </div>
            ))}
          </div>
        )}

        {/* Exact Zoodex Dashed Invoice Card (border-dashed border-outline-80 rounded-2xl p-4) */}
        <div className="rounded-2xl border border-dashed border-[#C7C5D0] bg-white p-4">
          <h2 className="mb-3 text-sm font-bold text-[#1B1B21]">فاکتور</h2>

          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between text-[#767680]">
              <span>قیمت کل محصولات</span>
              <span className="font-medium text-[#1B1B21]">
                {formatToman(discountEval.subtotalOriginal)}
              </span>
            </div>

            {discountEval.itemDiscountTotal > 0 && (
              <div className="flex items-center justify-between text-[#BA1A20]">
                <span>تخفیف منو</span>
                <span className="font-medium">{formatToman(discountEval.itemDiscountTotal)}</span>
              </div>
            )}

            {discountEval.appliedRules.map((rule) => (
              <div
                key={rule.ruleId}
                className="flex items-center justify-between text-[#BA1A20]"
              >
                <span>{rule.title}</span>
                <span className="font-medium">{formatToman(rule.amount)}</span>
              </div>
            ))}

            {/* Exact Zoodex Info Light Pill */}
            <div className="mt-2 flex items-center gap-2 rounded-full bg-[#E1F4FA] px-3 py-2 text-[11px] font-medium text-[#001D31]">
              <ZoodexIcon name="info-bold.svg" className="h-4 w-4 shrink-0" />
              <span>
                {discountEval.freeDeliveryApplied
                  ? 'ارسال پیک برای این سفارش رایگان محاسبه شده است!'
                  : 'هزینه ارسال در مرحله بعد محاسبه میشود'}
              </span>
            </div>
          </div>
        </div>

        {/* Makineh Crimson VIP / Android Switch Strip in Cart */}
        <div className="vip-crimson-card flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-white">
          <div className="flex items-center gap-2 text-xs">
            <span className="inline-flex h-5 shrink-0 items-center justify-center rounded-md bg-[#FAF3D3] px-2 text-[10px] font-black tracking-wider text-[#7A0A0D]">
              VIP
            </span>
            <span className="font-medium text-[#FFF8EC]">
              {channel === 'android'
                ? 'تخفیف ۳۰٪ اپلیکیشن اندروید فعال است!'
                : 'با فعال‌سازی حالت اپلیکیشن اندروید ۳۰٪ تخفیف بگیرید!'}
            </span>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={channel === 'android'}
            aria-label="تغییر به اپلیکیشن اندروید"
            onClick={() => setChannel(channel === 'android' ? 'web' : 'android')}
            className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
              channel === 'android' ? 'bg-emerald-500' : 'bg-white/30'
            }`}
          >
            <span
              className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
                channel === 'android' ? 'right-6' : 'right-1'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Exact Zoodex Sticky Checkout Footer with PWA Safe-Area Inset */}
      <div className="max-w-app sh-t fixed bottom-0 left-1/2 z-50 flex w-full -translate-x-1/2 items-center justify-between gap-2 border-t border-[#EAEDEF] bg-white px-4 pt-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom))]">
        <div>
          <div className="text-xs text-[#767680]">مبلغ قابل پرداخت:</div>
          <div className="text-sm font-bold text-[#1B1B21]">
            {formatToman(discountEval.finalPayable)}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            if (!currentCustomer.isLoggedIn) {
              setShowAuthModal(true);
            } else {
              setShowCheckout(true);
            }
          }}
          className="h-10 w-36 rounded-2xl bg-[#3A4BA8] text-sm font-medium text-white transition-colors hover:bg-[#2C3D9A]"
        >
          ادامه خرید
        </button>
      </div>
    </div>
  );
};
