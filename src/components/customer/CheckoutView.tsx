import React, { useState } from 'react';
import { CheckCircle2, CreditCard, Loader2, ShieldCheck, Wallet } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { PaymentMethod } from '../../types';
import { formatToman, toPersianDigits } from '../../utils/persian';
import { ZoodexIcon } from '../ui/ZoodexIcon';

export const CheckoutView: React.FC = () => {
  const {
    settings,
    currentCustomer,
    deliveryMode,
    setDeliveryMode,
    scheduledSlot,
    discountEval,
    setShowCheckout,
    setShowAddressSheet,
    setShowPreorderSheet,
    placeOrder,
  } = useApp();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('online');
  const [gatewayModalOpen, setGatewayModalOpen] = useState(false);
  const [gatewayProcessing, setGatewayProcessing] = useState(false);

  const selectedAddress =
    currentCustomer.addresses.find((a) => a.id === currentCustomer.selectedAddressId) ??
    currentCustomer.addresses[0];

  const handleConfirmOrder = () => {
    if (paymentMethod === 'online') {
      setGatewayModalOpen(true);
    } else {
      placeOrder(paymentMethod);
    }
  };

  const handleCompleteMockPayment = () => {
    setGatewayProcessing(true);
    setTimeout(() => {
      setGatewayProcessing(false);
      setGatewayModalOpen(false);
      placeOrder('online');
    }, 800);
  };

  return (
    <div className="min-h-[100dvh] bg-white pb-28">
      {/* Exact Zoodex /checkout 64px Header */}
      <header className="sticky top-0 z-20 grid min-h-[calc(64px+env(safe-area-inset-top))] grid-cols-[2rem_1fr_2rem] items-center border-b-[0.5px] border-[#F3F0F4] bg-white px-4 pt-[env(safe-area-inset-top)]">
        <button
          type="button"
          onClick={() => setShowCheckout(false)}
          aria-label="بازگشت"
          className="flex h-8 w-8 items-center justify-center"
        >
          <ZoodexIcon name="chevron-r.svg" className="h-6 w-6" />
        </button>
        <h1 className="text-center text-base font-medium text-[#1B1B21]">تکمیل سفارش</h1>
        <div />
      </header>

      <div className="space-y-4 px-4 pt-4">
        {/* Exact Zoodex Delivery Segmented Control (h-14 rounded-2xl bg-[#F3F5F8] p-1) */}
        <section>
          <h2 className="mb-2 text-sm font-semibold text-[#1B1B21]">روش تحویل سفارش</h2>
          <div className="grid h-14 grid-cols-2 gap-1 rounded-2xl bg-[#F3F5F8] p-1">
            <button
              type="button"
              onClick={() => setDeliveryMode('delivery')}
              className={`rounded-xl text-sm font-medium transition-all ${
                deliveryMode === 'delivery'
                  ? 'bg-white text-[#00105B] shadow-2xs'
                  : 'text-[#1B1B21]/60'
              }`}
            >
              ارسال با پیک
            </button>
            <button
              type="button"
              onClick={() => setDeliveryMode('pickup')}
              className={`rounded-xl text-sm font-medium transition-all ${
                deliveryMode === 'pickup'
                  ? 'bg-white text-[#00105B] shadow-2xs'
                  : 'text-[#1B1B21]/60'
              }`}
            >
              تحویل حضوری
            </button>
          </div>
        </section>

        {/* Exact Zoodex Address Card with helmet.svg */}
        {deliveryMode === 'delivery' ? (
          <section className="rounded-2xl border border-[#E9EBF5] bg-white p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#1B1B21]">
                  <ZoodexIcon name="helmet.svg" className="h-5 w-5" />
                  <span>ارسال به {selectedAddress?.label ?? 'خانه'}:</span>
                </div>
                <p className="text-xs text-[#767680]">{selectedAddress?.fullAddress}</p>
                <div className="text-sm font-semibold text-[#1B1B21]">
                  هزینه ارسال:{' '}
                  {discountEval.freeDeliveryApplied
                    ? 'رایگان'
                    : formatToman(discountEval.deliveryFee)}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowAddressSheet(true)}
                className="inline-flex shrink-0 items-center gap-1 self-end text-xs font-medium text-[#3A4BA8]"
              >
                <span>تغییر آدرس</span>
                <ZoodexIcon name="chevron-l.svg" className="to-primary-filter h-4 w-4" />
              </button>
            </div>
          </section>
        ) : (
          <section className="rounded-2xl border border-[#E9EBF5] bg-[#F5F6FB] p-4 text-xs">
            <div className="font-bold text-[#1B1B21]">تحویل حضوری از {settings.name}</div>
            <p className="mt-1 text-[#46464F]">{settings.address}</p>
          </section>
        )}

        {/* Exact Zoodex Delivery Time Card */}
        <section>
          <h2 className="mb-2 text-sm font-semibold text-[#1B1B21]">زمان تحویل</h2>
          <div className="flex items-center justify-between rounded-2xl border border-[#E9EBF5] bg-white p-4">
            <div>
              <div className="text-sm font-medium text-[#1B1B21]">{settings.name}</div>
              <div className="mt-1 flex items-center gap-1.5 text-xs text-[#767680]">
                <ZoodexIcon name="clock.svg" className="h-4 w-4 opacity-60 brightness-0" />
                <span>
                  {scheduledSlot === 'فوری'
                    ? `سریع ترین زمان ممکن - ${toPersianDigits(settings.defaultPrepMinutes)} دقیقه`
                    : scheduledSlot}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowPreorderSheet(true)}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#3A4BA8]"
            >
              <span>تغییر زمان</span>
              <ZoodexIcon name="chevron-l.svg" className="to-primary-filter h-4 w-4" />
            </button>
          </div>
        </section>

        {/* Exact Zoodex Payment Method Card (rounded-[20px] border-surface-3) */}
        <section>
          <h2 className="mb-2 text-sm font-semibold text-[#1B1B21]">شیوه پرداخت</h2>
          <div className="divide-y divide-[#F3F0F4] rounded-[20px] border border-[#E9EBF5] bg-white px-4">
            {(
              [
                {
                  id: 'online',
                  title: 'پرداخت آنلاین (درگاه بانک)',
                  icon: <CreditCard className="h-4 w-4 text-[#3A4BA8]" />,
                },
                {
                  id: 'cash',
                  title: 'پرداخت هنگام تحویل از پیک فودکس',
                  icon: <ZoodexIcon name="outline-motor.svg" className="to-primary-filter h-5 w-5" />,
                },
                {
                  id: 'wallet',
                  title: `پرداخت از کیف پول (${formatToman(currentCustomer.walletBalance)})`,
                  icon: <Wallet className="h-4 w-4 text-[#3A4BA8]" />,
                  disabled: currentCustomer.walletBalance < discountEval.finalPayable,
                },
              ] as {
                id: PaymentMethod;
                title: string;
                icon: React.ReactNode;
                disabled?: boolean;
              }[]
            ).map((opt) => {
              const selected = paymentMethod === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={opt.disabled}
                  onClick={() => setPaymentMethod(opt.id)}
                  className={`flex w-full items-center gap-3 py-4 text-right ${
                    opt.disabled ? 'cursor-not-allowed opacity-45' : ''
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${
                      selected ? 'border-[#3A4BA8]' : 'border-[#46464F]'
                    }`}
                  >
                    {selected && <span className="h-3 w-3 rounded-full bg-[#3A4BA8]" />}
                  </span>

                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F2F3FF]">
                    {opt.icon}
                  </span>

                  <span className="text-sm font-medium text-[#1B1B21]">{opt.title}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Final Invoice */}
        <section className="rounded-2xl border border-dashed border-[#C7C5D0] p-4 text-xs">
          <div className="space-y-2">
            <div className="flex justify-between text-[#767680]">
              <span>قیمت کل محصولات</span>
              <span className="font-medium text-[#1B1B21]">
                {formatToman(discountEval.subtotalOriginal)}
              </span>
            </div>
            {discountEval.itemDiscountTotal + discountEval.ruleDiscountTotal > 0 && (
              <div className="flex justify-between font-medium text-[#BA1A20]">
                <span>تخفیف کل</span>
                <span>
                  {formatToman(discountEval.itemDiscountTotal + discountEval.ruleDiscountTotal)}
                </span>
              </div>
            )}
            <div className="flex justify-between text-[#767680]">
              <span>هزینه ارسال</span>
              <span className="font-medium text-[#1B1B21]">
                {discountEval.deliveryFee === 0 ? 'رایگان' : formatToman(discountEval.deliveryFee)}
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Exact Zoodex Bottom Pay Bar with PWA Safe-Area Inset */}
      <div className="max-w-app sh-t fixed bottom-0 left-1/2 z-30 flex w-full -translate-x-1/2 items-center justify-between gap-2 border-t border-[#EAEDEF] bg-white px-4 pt-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom))]">
        <div>
          <div className="text-xs text-[#767680]">مبلغ قابل پرداخت:</div>
          <div className="text-sm font-bold text-[#1B1B21]">
            {formatToman(discountEval.finalPayable)}
          </div>
        </div>
        <button
          type="button"
          onClick={handleConfirmOrder}
          className="h-10 w-36 rounded-2xl bg-[#3A4BA8] text-sm font-medium text-white hover:bg-[#2C3D9A]"
        >
          ثبت سفارش
        </button>
      </div>

      {/* Mock Bank Gateway Modal */}
      {gatewayModalOpen && (
        <div className="fixed inset-0 z-[75] flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-5 shadow-2xl animate-modal-in">
            <div className="flex items-center justify-between border-b border-[#F3F0F4] pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-6 w-6 text-emerald-600" />
                <div>
                  <h3 className="text-sm font-bold text-[#1B1B21]">شبیه‌ساز درگاه پرداخت بانکی</h3>
                  <p className="text-[11px] text-[#767680]">نسخه دموی آزمایشی (بدون کسر وجه واقعی)</p>
                </div>
              </div>
              <span className="rounded-lg bg-[#EFF2FF] px-2.5 py-1 text-xs font-bold text-[#3A4BA8]">
                شاپرک دمو
              </span>
            </div>

            <div className="my-4 space-y-2.5 rounded-2xl bg-[#F5F6FB] p-4 text-xs">
              <div className="flex justify-between">
                <span className="text-[#767680]">پذیرنده:</span>
                <span className="font-bold text-[#1B1B21]">{settings.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#767680]">مبلغ پرداختی:</span>
                <span className="font-bold text-[#3A4BA8]">
                  {formatToman(discountEval.finalPayable)}
                </span>
              </div>
            </div>

            <div className="flex gap-2.5">
              <button
                type="button"
                disabled={gatewayProcessing}
                onClick={handleCompleteMockPayment}
                className="flex h-11 flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-600 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-70"
              >
                {gatewayProcessing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>در حال تأیید...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    <span>پرداخت موفق (تست)</span>
                  </>
                )}
              </button>
              <button
                type="button"
                disabled={gatewayProcessing}
                onClick={() => setGatewayModalOpen(false)}
                className="h-11 rounded-2xl border border-[#E3E6F3] px-4 text-xs font-bold text-[#46464F]"
              >
                انصراف
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
