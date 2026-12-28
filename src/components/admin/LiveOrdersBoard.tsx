import React, { useState } from 'react';
import { Phone, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { DeliveryMode, Order, PaymentMethod } from '../../types';
import {
  formatShortShamsiDate,
  formatTimePersian,
  formatToman,
  toPersianDigits,
} from '../../utils/persian';
import { ZoodexAssetImg, ZoodexIcon } from '../ui/ZoodexIcon';
import { AdaptiveSheet } from '../ui/AdaptiveSheet';
import { CustomSelect } from '../ui/CustomSelect';
import { printThermalReceipt } from '../../utils/posHardware';

export const LiveOrdersBoard: React.FC = () => {
  const { settings, orders, products, updateOrderStatus, createManualOrder, pushToast } = useApp();
  const [prepSelection, setPrepSelection] = useState<Record<string, number>>({});
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('تکمیل ظرفیت آشپزخانه');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'done'>('all');

  // Quick Manual POS Order Modal State
  const [showManualOrder, setShowManualOrder] = useState(false);
  const [manualName, setManualName] = useState('');
  const [manualPhone, setManualPhone] = useState('');
  const [manualDelivery, setManualDelivery] = useState<DeliveryMode>('pickup');
  const [manualAddress, setManualAddress] = useState('');
  const [manualPayment, setManualPayment] = useState<PaymentMethod>('cash');
  const [manualNote, setManualNote] = useState('');
  const [manualItems, setManualItems] = useState<{ productId: string; quantity: number }[]>([
    { productId: products[0]?.id ?? '', quantity: 1 },
  ]);

  const pendingOrders = orders.filter((o) => o.status === 'pending');
  const activeOrders = orders.filter((o) =>
    ['confirmed', 'preparing', 'delivering'].includes(o.status)
  );
  const completedOrders = orders.filter((o) => ['delivered', 'rejected'].includes(o.status));

  const visibleOrders =
    filterStatus === 'active'
      ? [...pendingOrders, ...activeOrders]
      : filterStatus === 'done'
      ? completedOrders
      : orders;

  const getPrepFor = (o: Order) => prepSelection[o.id] ?? o.estimatedPrepMinutes ?? 25;

  const handlePrintReceipt = (order: Order) => {
    const ok = printThermalReceipt(order, settings);
    pushToast({
      title: ok
        ? `فیش حرارتی ${order.orderNumber} (${settings.posConfig.paperWidth}) آماده چاپ شد`
        : `خطا در باز کردن پنجره چاپ ${order.orderNumber}`,
      description: ok ? 'پنجره پرینتر حرارتی صندوق باز شد.' : undefined,
      variant: ok ? 'info' : 'warning',
    });
  };

  const handleSubmitManualOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const validItems = manualItems.filter((i) => i.productId && i.quantity > 0);
    if (validItems.length === 0) return;
    const created = createManualOrder({
      customerName: manualName || 'مشتری حضوری / تلفنی',
      customerPhone: manualPhone || '09130000000',
      deliveryMode: manualDelivery,
      addressText: manualAddress,
      paymentMethod: manualPayment,
      note: manualNote,
      items: validItems,
    });
    if (created && settings.posConfig.autoPrintOnConfirm) {
      printThermalReceipt(created, settings);
    }
    setManualName('');
    setManualPhone('');
    setManualAddress('');
    setManualNote('');
    setManualItems([{ productId: products[0]?.id ?? '', quantity: 1 }]);
    setShowManualOrder(false);
  };

  const manualSubtotal = manualItems.reduce((sum, item) => {
    const p = products.find((x) => x.id === item.productId);
    return sum + (p ? p.price * item.quantity : 0);
  }, 0);

  return (
    <div className="space-y-4">
      {/* Top Filter Chips + Manual Phone/Walk-in POS Order CTA */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-2 overflow-x-auto py-0.5 hide-scrollbar">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F8F9FA]">
            <ZoodexIcon name="filters-outline.svg" className="h-5 w-5 opacity-70" />
          </div>

          {(
            [
              { id: 'all', label: `همه (${toPersianDigits(orders.length)})` },
              {
                id: 'active',
                label: `جاری (${toPersianDigits(pendingOrders.length + activeOrders.length)})`,
              },
              { id: 'done', label: `تحویل‌شده (${toPersianDigits(completedOrders.length)})` },
            ] as const
          ).map((f) => {
            const active = filterStatus === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilterStatus(f.id)}
                className={`h-9 shrink-0 rounded-xl px-3.5 text-xs font-medium transition-colors sm:text-sm ${
                  active
                    ? 'bg-[#DEE0FF] font-semibold text-[#00105B]'
                    : 'bg-[#EFF1F8] text-[#1B1B21] hover:bg-[#E3E6F3]'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setShowManualOrder(true)}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-2xl bg-[#3A4BA8] px-4 text-xs font-bold text-white transition-colors hover:bg-[#2C3D9A] sm:text-sm"
        >
          <Plus className="h-4 w-4" />
          <span>ثبت سفارش تلفنی / حضوری</span>
        </button>
      </div>

      {/* Orders List — Single Column on Mobile, Clean 2-Col Grid on Desktop */}
      {visibleOrders.length === 0 ? (
        <div className="rounded-2xl border border-[#E3E6F3] bg-[#F8F9FA] py-14 text-center text-sm text-[#767680]">
          سفارشی در این بخش وجود ندارد.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
          {visibleOrders.map((order) => {
            const isPending = order.status === 'pending';
            const prepMins = getPrepFor(order);

            return (
              <article
                key={order.id}
                className={`flex flex-col justify-between rounded-2xl border bg-white p-3 transition-all sm:p-3.5 ${
                  isPending
                    ? 'border-2 border-[#7A0A0D] ring-4 ring-[#FFDAD6]/45'
                    : order.status === 'rejected'
                    ? 'border-[#FFDAD6] opacity-80'
                    : 'border-[#BAC3FF]'
                }`}
              >
                <div>
                  <div className="w-full rounded-2xl bg-[#F5F6FB] p-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white p-1">
                          <ZoodexIcon
                            name="collection.svg"
                            className="h-5 w-5 opacity-45 brightness-0"
                          />
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-sm font-bold text-[#1B1B21]">
                              {order.customerName}
                            </span>
                            <span className="shrink-0 rounded-lg bg-white px-1.5 py-0.5 text-[10px] font-bold text-[#3A4BA8]">
                              {order.orderNumber}
                            </span>
                          </div>
                          <div className="mt-0.5 flex items-center gap-2 text-[11px] text-[#767680]">
                            <span>{formatTimePersian(order.createdAt)}</span>
                            <span>•</span>
                            <span
                              className={
                                order.channel === 'android'
                                  ? 'font-semibold text-[#067647]'
                                  : 'font-semibold text-[#3A4BA8]'
                              }
                            >
                              {order.channel === 'android' ? 'اپ اندروید' : 'سایت وب'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <a
                          href={`tel:${order.customerPhone}`}
                          title={`تماس با ${order.customerPhone}`}
                          aria-label="تماس با مشتری"
                          className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#3A4BA8] hover:bg-[#EFF2FF]"
                        >
                          <Phone className="h-4 w-4" />
                        </a>
                        <button
                          type="button"
                          onClick={() => handlePrintReceipt(order)}
                          title="چاپ فیش آشپزخانه"
                          aria-label="چاپ فیش"
                          className="flex h-9 w-9 items-center justify-center rounded-xl bg-white hover:bg-[#EFF2FF]"
                        >
                          <ZoodexIcon name="prime-ticket.svg" className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2 rounded-2xl bg-white px-3 py-2">
                      <div className="flex min-w-0 items-center gap-1.5">
                        {order.status === 'delivered' ? (
                          <ZoodexAssetImg
                            file="received.png"
                            className="h-4 w-4 shrink-0 object-contain"
                          />
                        ) : (
                          <ZoodexIcon
                            name="store-status-clock.svg"
                            className={`h-4 w-4 shrink-0 ${
                              isPending ? 'to-error-filter' : 'to-primary-filter'
                            }`}
                          />
                        )}
                        <span
                          className={`truncate text-xs font-semibold sm:text-sm ${
                            order.status === 'pending'
                              ? 'text-[#BA1A20]'
                              : order.status === 'confirmed'
                              ? 'text-[#3A4BA8]'
                              : order.status === 'preparing'
                              ? 'text-[#E37100]'
                              : order.status === 'delivering'
                              ? 'text-[#2C638B]'
                              : order.status === 'delivered'
                              ? 'text-[#43A047]'
                              : 'text-[#BA1A20]'
                          }`}
                        >
                          {order.status === 'pending'
                            ? 'سفارش جدید • منتظر تأیید'
                            : order.status === 'confirmed'
                            ? `تأیید شد (${toPersianDigits(order.estimatedPrepMinutes)} دقیقه)`
                            : order.status === 'preparing'
                            ? 'در حال پخت'
                            : order.status === 'delivering'
                            ? 'تحویل به پیک'
                            : order.status === 'delivered'
                            ? 'تحویل مشتری'
                            : 'رد شده'}
                        </span>
                      </div>

                      <span className="shrink-0 text-xs font-extrabold text-[#1B1B21] sm:text-sm">
                        {formatToman(order.finalTotal)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 rounded-2xl border border-dashed border-[#C7C5D0] p-3 text-xs">
                    <div className="space-y-2">
                      {order.items.map((item) => (
                        <div key={item.key} className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <span className="ml-1.5 inline-flex h-5 min-w-[22px] items-center justify-center rounded-md bg-[#00105B] px-1 text-[11px] font-bold text-white">
                              {toPersianDigits(item.quantity)}×
                            </span>
                            <span className="font-semibold text-[#1B1B21]">{item.name}</span>
                            {item.variantLabel && (
                              <span className="mr-1 text-[#767680]">({item.variantLabel})</span>
                            )}
                            {item.extras.length > 0 && (
                              <div className="mt-0.5 mr-7 text-[11px] text-[#3A4BA8]">
                                + {item.extras.map((e) => e.label).join('، ')}
                              </div>
                            )}
                          </div>
                          <span className="shrink-0 font-medium text-[#46464F]">
                            {formatToman(
                              (item.unitPrice + item.extras.reduce((s, e) => s + e.price, 0)) *
                                item.quantity,
                              false
                            )}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#F3F0F4] pt-2 text-[11px]">
                      <span className="font-semibold text-[#43A047]">
                        سود خالص: {formatToman(order.estimatedProfit)}
                      </span>
                      {order.ruleDiscountTotal > 0 && (
                        <span className="rounded-full bg-[#FFEDEB] px-2 py-0.5 font-medium text-[#BA1A20]">
                          تخفیف: {formatToman(order.ruleDiscountTotal)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-2.5 flex items-start gap-1.5 text-xs text-[#767680]">
                    <ZoodexIcon
                      name={order.deliveryMode === 'pickup' ? 'collection.svg' : 'location.svg'}
                      className="mt-0.5 h-4 w-4 shrink-0 opacity-45 brightness-0"
                    />
                    <span className="leading-relaxed">
                      {order.deliveryMode === 'pickup' ? (
                        <strong className="text-[#1B1B21]">تحویل حضوری در مغازه</strong>
                      ) : (
                        <>
                          <strong className="text-[#1B1B21]">{order.address?.zone}:</strong>{' '}
                          {order.address?.fullAddress}
                        </>
                      )}
                    </span>
                  </div>

                  {order.note && (
                    <div className="mt-2 flex items-center gap-2 rounded-2xl bg-[#E1F4FA] px-3 py-2 text-xs text-[#001D31]">
                      <ZoodexIcon name="info-bold.svg" className="h-4 w-4 shrink-0" />
                      <span>{order.note}</span>
                    </div>
                  )}
                </div>

                <div className="mt-3">
                  <div className="my-3 h-[1.5px] w-full bg-[#F3F0F4]" />

                  {isPending && (
                    <div className="space-y-3">
                      <div>
                        <div className="mb-1.5 text-xs font-medium text-[#767680]">
                          انتخاب زمان آماده‌سازی برای مشتری:
                        </div>
                        <div className="grid grid-cols-4 gap-1.5">
                          {[15, 25, 35, 45].map((m) => (
                            <button
                              key={m}
                              type="button"
                              onClick={() =>
                                setPrepSelection((prev) => ({ ...prev, [order.id]: m }))
                              }
                              className={`h-10 rounded-xl text-xs font-bold transition-colors ${
                                prepMins === m
                                  ? 'bg-[#00105B] text-white'
                                  : 'bg-[#EFF1F8] text-[#1B1B21] hover:bg-[#DEE0FF]'
                              }`}
                            >
                              {toPersianDigits(m)} دقیقه
                            </button>
                          ))}
                        </div>
                      </div>

                      {rejectingId === order.id ? (
                        <div className="space-y-2 rounded-2xl bg-[#FFEDEB] p-3">
                          <input
                            type="text"
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            className="h-11 w-full rounded-xl border border-[#FFB3AC] bg-white px-3 text-xs"
                            placeholder="دلیل رد سفارش..."
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                updateOrderStatus(order.id, 'rejected', { rejectReason });
                                setRejectingId(null);
                              }}
                              className="h-11 rounded-2xl bg-[#BA1A20] text-xs font-bold text-white"
                            >
                              تأیید رد سفارش
                            </button>
                            <button
                              type="button"
                              onClick={() => setRejectingId(null)}
                              className="h-11 rounded-2xl bg-white text-xs font-bold text-[#46464F] ring-1 ring-[#E3E6F3]"
                            >
                              انصراف
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="grid grid-cols-[1fr_auto] gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              updateOrderStatus(order.id, 'confirmed', { prepMinutes: prepMins });
                              if (settings.posConfig.autoPrintOnConfirm) {
                                printThermalReceipt(
                                  { ...order, status: 'confirmed', estimatedPrepMinutes: prepMins },
                                  settings
                                );
                              }
                            }}
                            className="h-12 rounded-2xl bg-[#3A4BA8] px-3 text-sm font-bold text-white transition-colors hover:bg-[#2C3D9A]"
                          >
                            تأیید ({toPersianDigits(prepMins)} دقیقه) + پیامک
                          </button>
                          <button
                            type="button"
                            onClick={() => setRejectingId(order.id)}
                            className="h-12 rounded-2xl bg-white px-4 text-sm font-semibold text-[#BA1A20] ring-1 ring-[#BA1A20] hover:bg-[#FFEDEB]"
                          >
                            رد
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {order.status === 'confirmed' && (
                    <button
                      type="button"
                      onClick={() => updateOrderStatus(order.id, 'preparing')}
                      className="h-12 w-full rounded-2xl bg-[#3A4BA8] text-sm font-bold text-white hover:bg-[#2C3D9A]"
                    >
                      شروع پخت در آشپزخانه + پیامک
                    </button>
                  )}

                  {order.status === 'preparing' && (
                    <button
                      type="button"
                      onClick={() => updateOrderStatus(order.id, 'delivering')}
                      className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#3A4BA8] text-sm font-bold text-white hover:bg-[#2C3D9A]"
                    >
                      <ZoodexIcon name="outline-motor.svg" className="to-white-filter h-5 w-5" />
                      <span>
                        {order.deliveryMode === 'pickup'
                          ? 'آماده تحویل حضوری + پیامک'
                          : 'تحویل به پیک + پیامک ارسال'}
                      </span>
                    </button>
                  )}

                  {order.status === 'delivering' && (
                    <button
                      type="button"
                      onClick={() => updateOrderStatus(order.id, 'delivered')}
                      className="h-12 w-full rounded-2xl bg-[#43A047] text-sm font-bold text-white hover:bg-[#3B6939]"
                    >
                      ثبت تحویل به مشتری + پیامک
                    </button>
                  )}

                  {(order.status === 'delivered' || order.status === 'rejected') && (
                    <div className="flex items-center justify-between text-xs text-[#767680]">
                      <span>{formatShortShamsiDate(order.createdAt)}</span>
                      <span className="font-medium text-[#3A4BA8]">
                        {order.status === 'delivered' ? 'تکمیل‌شده' : 'لغوشده'}
                      </span>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Quick Phone / Walk-in POS Order Entry Sheet */}
      <AdaptiveSheet
        open={showManualOrder}
        onClose={() => setShowManualOrder(false)}
        title="ثبت سریع سفارش تلفنی / حضوری"
      >
        <form onSubmit={handleSubmitManualOrder} className="space-y-3.5">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#1B1B21]">نام مشتری</label>
              <input
                type="text"
                value={manualName}
                onChange={(e) => setManualName(e.target.value)}
                placeholder="مثلاً آقای محمدی"
                className="h-11 w-full rounded-2xl border border-[#E3E6F3] bg-[#F8F9FA] px-3 text-xs focus:border-[#3A4BA8] focus:bg-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#1B1B21]">شماره تماس</label>
              <input
                type="tel"
                value={manualPhone}
                onChange={(e) => setManualPhone(e.target.value)}
                placeholder="09131234567"
                className="is-ltr h-11 w-full rounded-2xl border border-[#E3E6F3] bg-[#F8F9FA] px-3 text-left text-xs focus:border-[#3A4BA8] focus:bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#1B1B21]">نوع تحویل</label>
              <CustomSelect
                value={manualDelivery}
                onChange={(v) => setManualDelivery(v)}
                options={[
                  { value: 'pickup', label: 'تحویل حضوری در مغازه' },
                  { value: 'delivery', label: 'ارسال با پیک اختصاصی' },
                ]}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#1B1B21]">روش پرداخت</label>
              <CustomSelect
                value={manualPayment}
                onChange={(v) => setManualPayment(v)}
                options={[
                  { value: 'cash', label: 'کارت‌خوان / نقدی' },
                  { value: 'online', label: 'واریز / لینک پرداخت' },
                ]}
              />
            </div>
          </div>

          {manualDelivery === 'delivery' && (
            <div>
              <label className="mb-1 block text-xs font-bold text-[#1B1B21]">آدرس ارسال</label>
              <input
                type="text"
                value={manualAddress}
                onChange={(e) => setManualAddress(e.target.value)}
                placeholder="خیابان، کوچه، پلاک..."
                className="h-11 w-full rounded-2xl border border-[#E3E6F3] bg-[#F8F9FA] px-3 text-xs focus:border-[#3A4BA8] focus:bg-white"
              />
            </div>
          )}

          {/* Items Picker */}
          <div className="space-y-2 rounded-2xl bg-[#F5F6FB] p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#1B1B21]">اقلام سفارش</span>
              <button
                type="button"
                onClick={() =>
                  setManualItems((prev) => [
                    ...prev,
                    { productId: products[0]?.id ?? '', quantity: 1 },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-xl bg-white px-2.5 py-1 text-[11px] font-bold text-[#3A4BA8] ring-1 ring-[#DEE0FF]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>افزودن ردیف</span>
              </button>
            </div>

            {manualItems.map((row, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <div className="min-w-0 flex-1">
                  <CustomSelect
                    size="sm"
                    value={row.productId}
                    onChange={(val) =>
                      setManualItems((prev) =>
                        prev.map((r, i) => (i === idx ? { ...r, productId: val } : r))
                      )
                    }
                    options={products
                      .filter((p) => p.available)
                      .map((p) => ({
                        value: p.id,
                        label: p.name,
                        badge: formatToman(p.price, false),
                        image: p.image,
                      }))}
                  />
                </div>
                <div className="flex h-9 shrink-0 items-center rounded-xl border border-[#E3E6F3] bg-white px-1">
                  <button
                    type="button"
                    onClick={() =>
                      setManualItems((prev) =>
                        prev.map((r, i) =>
                          i === idx ? { ...r, quantity: Math.max(1, r.quantity - 1) } : r
                        )
                      )
                    }
                    className="h-7 w-7 rounded-lg text-sm font-bold text-[#3A4BA8] hover:bg-[#EFF2FF]"
                  >
                    −
                  </button>
                  <span className="w-6 text-center text-xs font-bold">
                    {toPersianDigits(row.quantity)}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setManualItems((prev) =>
                        prev.map((r, i) => (i === idx ? { ...r, quantity: r.quantity + 1 } : r))
                      )
                    }
                    className="h-7 w-7 rounded-lg text-sm font-bold text-[#3A4BA8] hover:bg-[#EFF2FF]"
                  >
                    +
                  </button>
                </div>
                {manualItems.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setManualItems((prev) => prev.filter((_, i) => i !== idx))}
                    aria-label="حذف ردیف"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#BA1A20] hover:bg-[#FFEDEB]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}

            <div className="flex items-center justify-between border-t border-[#E3E6F3] pt-2 text-xs font-bold">
              <span className="text-[#767680]">جمع اقلام:</span>
              <span className="text-[#00105B]">{formatToman(manualSubtotal)}</span>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#1B1B21]">توضیحات آشپزخانه</label>
            <input
              type="text"
              value={manualNote}
              onChange={(e) => setManualNote(e.target.value)}
              placeholder="مثلاً بدون پیاز، تند باشد..."
              className="h-11 w-full rounded-2xl border border-[#E3E6F3] bg-[#F8F9FA] px-3 text-xs focus:border-[#3A4BA8] focus:bg-white"
            />
          </div>

          <button
            type="submit"
            className="h-12 w-full rounded-2xl bg-[#3A4BA8] text-sm font-bold text-white hover:bg-[#2C3D9A]"
          >
            ثبت سفارش در آشپزخانه و چاپ فیش
          </button>
        </form>
      </AdaptiveSheet>
    </div>
  );
};
