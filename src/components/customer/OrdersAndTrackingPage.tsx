import React, { useState } from 'react';
import {
  Bike,
  CheckCircle2,
  ChefHat,
  Clock,
  LayoutDashboard,
  PackageCheck,
  Star,
} from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { Order, OrderStatus } from '../../types';
import {
  formatShortShamsiDate,
  formatTimePersian,
  formatToman,
  toPersianDigits,
} from '../../utils/persian';
import { ZoodexAssetImg, ZoodexIcon } from '../ui/ZoodexIcon';
import { AdaptiveSheet } from '../ui/AdaptiveSheet';

const STAGES: { status: OrderStatus; label: string; icon: React.FC<{ className?: string }> }[] = [
  { status: 'pending', label: 'ثبت سفارش', icon: Clock },
  { status: 'confirmed', label: 'تأیید و تایم', icon: CheckCircle2 },
  { status: 'preparing', label: 'در حال پخت', icon: ChefHat },
  { status: 'delivering', label: 'ارسال پیک', icon: Bike },
  { status: 'delivered', label: 'تحویل مشتری', icon: PackageCheck },
];

const STAGE_INDEX: Record<OrderStatus, number> = {
  pending: 0,
  confirmed: 1,
  preparing: 2,
  delivering: 3,
  delivered: 4,
  rejected: -1,
};

export const OrdersAndTrackingPage: React.FC = () => {
  const {
    settings,
    orders,
    currentCustomer,
    reorderPastOrder,
    rateOrder,
    setAppMode,
    setActiveTab,
    setShowSmsDrawer,
  } = useApp();

  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [stars, setStars] = useState(5);
  const [comment, setComment] = useState('');

  const myOrders = orders.filter((o) => o.customerPhone === currentCustomer.phone);
  const displayOrders = myOrders.length > 0 ? myOrders : orders;

  const activeOrders = displayOrders.filter((o) =>
    ['pending', 'confirmed', 'preparing', 'delivering'].includes(o.status)
  );
  const completedOrders = displayOrders.filter((o) =>
    ['delivered', 'rejected'].includes(o.status)
  );

  const selectedOrder = displayOrders.find((o) => o.id === selectedOrderId) ?? null;

  const getStatusPresentation = (order: Order) => {
    switch (order.status) {
      case 'pending':
        return { text: 'در انتظار تأیید فروشگاه', color: 'text-[#E37100]' };
      case 'confirmed':
        return {
          text: `تأیید شد • زمان آماده‌سازی ${toPersianDigits(order.estimatedPrepMinutes)} دقیقه`,
          color: 'text-[#3A4BA8]',
        };
      case 'preparing':
        return {
          text: `در حال پخت در آشپزخانه (${toPersianDigits(order.estimatedPrepMinutes)} دقیقه)`,
          color: 'text-[#E37100]',
        };
      case 'delivering':
        return {
          text:
            order.deliveryMode === 'pickup'
              ? 'آماده تحویل حضوری'
              : 'تحویل پیک شد و در مسیر ارسال است',
          color: 'text-[#2C638B]',
        };
      case 'delivered':
        return { text: 'تحویل مشتری', color: 'text-[#43A047]' };
      case 'rejected':
        return { text: 'رد شده توسط فروشگاه', color: 'text-[#BA1A20]' };
    }
  };

  /* Exact 1:1 Zoodex /user/orders Card (border-[#BAC3FF] p-3 + bg-surface-1 band + white status pill + dual h-12 buttons) */
  const renderOrderCard = (order: Order) => {
    const statusInfo = getStatusPresentation(order);
    const isActive = ['pending', 'confirmed', 'preparing', 'delivering'].includes(order.status);
    const currentStep = STAGE_INDEX[order.status];

    return (
      <article
        key={order.id}
        className="mb-4 w-full rounded-2xl border border-[#BAC3FF] bg-white p-3"
      >
        {/* Nested Surface-1 Header Band */}
        <div className="w-full rounded-2xl bg-[#F5F6FB] p-2">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setActiveTab('menu')}
              className="flex items-center gap-2"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white p-1">
                <ZoodexIcon name="collection.svg" className="h-6 w-6 opacity-40 brightness-0" />
              </span>
              <span className="text-sm font-medium text-[#1B1B21]">{settings.name}</span>
            </button>
            <span className="text-[11px] font-medium text-[#767680]">{order.orderNumber}</span>
          </div>

          {/* Exact Inner White Status Pill */}
          <div className="mt-2 flex w-full items-center justify-between rounded-2xl bg-white p-2.5">
            <div className="flex items-center gap-2">
              {order.status === 'delivered' ? (
                <ZoodexAssetImg file="received.png" className="h-4 w-4 object-contain" />
              ) : (
                <ZoodexIcon name="clock.svg" className="to-primary-filter h-4 w-4" />
              )}
              <span className={`text-sm font-medium ${statusInfo.color}`}>{statusInfo.text}</span>
            </div>
            {isActive && (
              <span className="rounded-full bg-[#EFF2FF] px-2 py-0.5 text-[10px] font-semibold text-[#3A4BA8]">
                {order.channel === 'android' ? 'اپ اندروید' : 'وب'}
              </span>
            )}
          </div>

          {/* Live 5-Stage Progress Bar inside Active Orders only */}
          {isActive && (
            <div className="mt-2.5 rounded-xl bg-white/80 px-2 py-2.5">
              <div className="grid grid-cols-5 gap-1">
                {STAGES.map((st, idx) => {
                  const Icon = st.icon;
                  const done = idx <= currentStep;
                  const isCurrent = idx === currentStep;
                  return (
                    <div key={st.status} className="flex flex-col items-center text-center">
                      <div
                        className={`flex h-7 w-7 items-center justify-center rounded-full border ${
                          isCurrent
                            ? 'border-[#3A4BA8] bg-[#3A4BA8] text-white'
                            : done
                            ? 'border-[#43A047] bg-[#D4FFDC] text-[#002204]'
                            : 'border-[#E3E6F3] bg-white text-[#ACAAAF]'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </div>
                      <span
                        className={`mt-1 text-[10px] ${
                          isCurrent ? 'font-bold text-[#3A4BA8]' : 'text-[#767680]'
                        }`}
                      >
                        {st.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Exact Zoodex Date & Time Row (calendar.svg + clock.svg) */}
        <div className="mt-3 flex items-center gap-4 text-sm text-[#767680]">
          <div className="flex items-center gap-1.5">
            <ZoodexIcon name="calendar.svg" className="h-5 w-5 opacity-40 brightness-0" />
            <span>{formatShortShamsiDate(order.createdAt)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <ZoodexIcon name="clock.svg" className="h-5 w-5 opacity-40 brightness-0" />
            <span>{formatTimePersian(order.createdAt)}</span>
          </div>
        </div>

        {/* Exact Zoodex Address Row (location.svg + تحویل به ...) */}
        <div className="mt-2.5 flex items-center gap-1.5 text-sm text-[#767680]">
          <ZoodexIcon name="location.svg" className="h-5 w-5 shrink-0 opacity-40 brightness-0" />
          <span>تحویل به</span>
          <span className="truncate font-medium text-[#1B1B21]">
            {order.deliveryMode === 'pickup' ? 'تحویل حضوری از فروشگاه' : order.address?.label ?? 'خانه'}
          </span>
        </div>

        {/* Exact 1.5px Divider */}
        <div className="my-4 h-[1.5px] w-full bg-[#F3F0F4]" />

        {/* Exact Zoodex Dual Full-Width h-12 Buttons: مشاهده سفارش (outlined) | سفارش مجدد (solid primary + leading.svg) */}
        <div className="grid w-full grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setSelectedOrderId(order.id)}
            className="flex h-12 w-full items-center justify-center rounded-2xl bg-white text-sm font-medium text-[#3A4BA8] ring-1 ring-[#3A4BA8] transition-colors hover:bg-[#EFF2FF]"
          >
            مشاهده سفارش
          </button>

          <button
            type="button"
            onClick={() => reorderPastOrder(order)}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#3A4BA8] text-sm font-medium text-white transition-colors hover:bg-[#2C3D9A]"
          >
            <ZoodexIcon name="leading.svg" className="h-5 w-5 brightness-0 grayscale invert" />
            <span>سفارش مجدد</span>
          </button>
        </div>
      </article>
    );
  };

  return (
    <div className="min-h-[100dvh] bg-white pb-24">
      {/* Exact Zoodex /user/orders Sticky 64px Header */}
      <header className="sticky top-0 z-30 flex min-h-[calc(64px+env(safe-area-inset-top))] w-full items-center justify-between border-b-[0.5px] border-[#F3F0F4] bg-white px-4 pt-[env(safe-area-inset-top)]">
        <button
          type="button"
          onClick={() => setActiveTab('menu')}
          aria-label="بازگشت"
          className="flex h-8 w-8 items-center justify-center"
        >
          <ZoodexIcon name="chevron-r.svg" className="h-6 w-6" />
        </button>
        <span className="text-base font-medium text-[#1B1B21]">سفارش ها</span>
        <div className="w-8" />
      </header>

      <section className="p-4">
        {activeOrders.length > 0 && (
          <div className="mb-6">
            <div className="mb-4 flex w-full items-center justify-between">
              <span className="text-sm font-semibold text-[#1B1B21]">سفارش‌های فعال و جاری</span>
              <span className="text-sm text-[#767680]">{toPersianDigits(activeOrders.length)} عدد</span>
            </div>
            {activeOrders.map(renderOrderCard)}
          </div>
        )}

        <div>
          <div className="mb-4 flex w-full items-center justify-between">
            <span className="text-sm font-semibold text-[#1B1B21]">سفارش‌های تکمیل شده</span>
            <span className="text-sm text-[#767680]">
              {toPersianDigits(completedOrders.length)} عدد
            </span>
          </div>

          {completedOrders.length === 0 && activeOrders.length === 0 ? (
            <div className="py-16 text-center text-sm text-[#767680]">
              هنوز سفارشی ثبت نشده است.
            </div>
          ) : (
            completedOrders.map(renderOrderCard)
          )}
        </div>
      </section>

      {/* Order Detail, Live Cooking Timeline & Rating Sheet */}
      <AdaptiveSheet
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrderId(null)}
        title={selectedOrder ? `جزئیات سفارش ${selectedOrder.orderNumber}` : 'جزئیات سفارش'}
      >
        {selectedOrder && (
          <div className="space-y-4">
            {/* Timeline Log */}
            <div className="rounded-2xl bg-[#F5F6FB] p-3.5">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="text-xs font-bold text-[#1B1B21]">مراحل پخت و ارسال (لحظه‌ای)</span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedOrderId(null);
                    setAppMode('admin');
                  }}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#FFBB18] px-2.5 py-1 text-[11px] font-bold text-[#271900]"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  <span>مدیریت این سفارش در پنل مغازه</span>
                </button>
              </div>
              <div className="space-y-2">
                {selectedOrder.timeline.map((ev, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#1B1B21]">• {ev.label}</span>
                    <span className="text-[11px] text-[#767680]">
                      {formatTimePersian(ev.timestamp)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Items & Invoice */}
            <div className="rounded-2xl border border-dashed border-[#C7C5D0] p-3.5 text-xs">
              <div className="mb-2 font-bold text-[#1B1B21]">اقلام سفارش و فاکتور</div>
              <div className="space-y-1.5">
                {selectedOrder.items.map((item) => (
                  <div key={item.key} className="flex justify-between">
                    <span>
                      {toPersianDigits(item.quantity)}× {item.name}
                      {item.variantLabel ? ` (${item.variantLabel})` : ''}
                    </span>
                    <span className="font-semibold">
                      {formatToman(
                        (item.unitPrice + item.extras.reduce((s, e) => s + e.price, 0)) *
                          item.quantity
                      )}
                    </span>
                  </div>
                ))}
              </div>

              {selectedOrder.appliedRules.length > 0 && (
                <div className="mt-2.5 space-y-1 border-t border-[#F3F0F4] pt-2 text-[#43A047]">
                  {selectedOrder.appliedRules.map((r) => (
                    <div key={r.ruleId} className="flex justify-between font-medium">
                      <span>{r.title}</span>
                      <span>− {formatToman(r.amount)}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-2.5 flex justify-between border-t border-[#F3F0F4] pt-2 text-sm font-bold text-[#1B1B21]">
                <span>مبلغ پرداختی</span>
                <span>{formatToman(selectedOrder.finalTotal)}</span>
              </div>
            </div>

            {/* SMS shortcut */}
            <button
              type="button"
              onClick={() => {
                setSelectedOrderId(null);
                setShowSmsDrawer(true);
              }}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-[#EFF2FF] text-xs font-bold text-[#3A4BA8]"
            >
              <ZoodexIcon name="prime-ticket.svg" className="h-5 w-5" />
              <span>مشاهده پیامک‌های ارسال‌شده برای این سفارش</span>
            </button>

            {/* Rate Delivered Order */}
            {selectedOrder.status === 'delivered' && !selectedOrder.rated && (
              <div className="rounded-2xl border border-[#FFDEA7] bg-[#FFFBF2] p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#1B1B21]">امتیاز به این سفارش:</span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button key={n} type="button" onClick={() => setStars(n)}>
                        <Star
                          className={`h-5 w-5 ${
                            n <= stars ? 'fill-[#FFBB18] text-[#FFBB18]' : 'text-[#C8C5CA]'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  type="text"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="نظر شما درباره کیفیت غذا..."
                  className="mt-2 h-10 w-full rounded-xl border border-[#E3E6F3] bg-white px-3 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    rateOrder(selectedOrder.id, stars, comment);
                    setComment('');
                    setSelectedOrderId(null);
                  }}
                  className="mt-2 h-10 w-full rounded-xl bg-[#3A4BA8] text-xs font-bold text-white"
                >
                  ثبت امتیاز و نظر
                </button>
              </div>
            )}
          </div>
        )}
      </AdaptiveSheet>
    </div>
  );
};
