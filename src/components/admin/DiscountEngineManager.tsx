import React, { useState } from 'react';
import { useApp } from '../../store/AppContext';
import { CustomerSegment, DiscountRuleType, OrderChannel } from '../../types';
import { formatPercent, formatToman, toPersianDigits } from '../../utils/persian';
import { ZoodexIcon, ZoodexMaskIcon } from '../ui/ZoodexIcon';
import { AdaptiveSheet } from '../ui/AdaptiveSheet';
import { CustomSelect } from '../ui/CustomSelect';
import { FormattedNumberInput } from '../ui/FormattedNumberInput';

export const DiscountEngineManager: React.FC = () => {
  const {
    discountRules,
    addDiscountRule,
    updateDiscountRule,
    deleteDiscountRule,
    categories,
    settings,
    updateSettings,
  } = useApp();

  const [showBuilder, setShowBuilder] = useState(false);
  const [title, setTitle] = useState('');
  const [type, setType] = useState<DiscountRuleType>('channel');
  const [discountType, setDiscountType] = useState<'percent' | 'fixed'>('percent');
  const [value, setValue] = useState(25);
  const [maxDiscount, setMaxDiscount] = useState(200000);
  const [channel, setChannel] = useState<OrderChannel | 'all'>('android');
  const [minQuantity, setMinQuantity] = useState(2);
  const [targetCategoryId, setTargetCategoryId] = useState('all');
  const [startHour, setStartHour] = useState(19);
  const [endHour, setEndHour] = useState(22);
  const [customerSegment, setCustomerSegment] = useState<CustomerSegment>('first_order');
  const [targetPhone, setTargetPhone] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [minCartAmount, setMinCartAmount] = useState(0);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || value <= 0) return;

    addDiscountRule({
      title: title.trim(),
      description:
        type === 'channel'
          ? `تخفیف اختصاصی کانال ${
              channel === 'android'
                ? 'اپلیکیشن اندروید'
                : channel === 'web'
                ? 'وب‌سایت'
                : 'همه کانال‌ها'
            }`
          : type === 'quantity'
          ? `حداقل ${toPersianDigits(minQuantity)} عدد کالا برای فعال‌سازی تخفیف تعدادی`
          : type === 'time_window'
          ? `فعال در بازه ساعت ${toPersianDigits(startHour)} تا ${toPersianDigits(endHour)}`
          : type === 'customer_segment'
          ? `مخصوص سگمنت مشتری (${customerSegment})`
          : `کد تخفیف ${couponCode.toUpperCase()}`,
      enabled: true,
      type,
      discountType,
      value: Number(value),
      maxDiscount: discountType === 'percent' && maxDiscount > 0 ? maxDiscount : undefined,
      channel,
      minQuantity: type === 'quantity' ? Number(minQuantity) : undefined,
      targetCategoryId: type === 'quantity' ? targetCategoryId : undefined,
      startHour: type === 'time_window' ? Number(startHour) : undefined,
      endHour: type === 'time_window' ? Number(endHour) : undefined,
      forceActiveForDemo: type === 'time_window',
      customerSegment: type === 'customer_segment' ? customerSegment : undefined,
      targetPhone:
        type === 'customer_segment' && customerSegment === 'specific_phone'
          ? targetPhone
          : undefined,
      couponCode: type === 'coupon' ? couponCode.trim().toUpperCase() : undefined,
      minCartAmount: minCartAmount > 0 ? Number(minCartAmount) : undefined,
      stackable: true,
      priority: 85,
    });

    setTitle('');
    setShowBuilder(false);
  };

  return (
    <div className="space-y-4">
      {/* Simple Top Bar: Stack Mode Toggle + New Discount CTA */}
      <div className="flex flex-col gap-2.5 rounded-2xl bg-[#F5F6FB] p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid grid-cols-2 rounded-2xl bg-white p-1 text-xs">
          <button
            type="button"
            onClick={() => updateSettings({ stackDiscountsMode: 'stackable' })}
            className={`h-9 rounded-xl px-3 font-medium transition-colors ${
              settings.stackDiscountsMode === 'stackable'
                ? 'bg-[#00105B] text-white'
                : 'text-[#46464F]'
            }`}
          >
            تجمیع تخفیف‌ها
          </button>
          <button
            type="button"
            onClick={() => updateSettings({ stackDiscountsMode: 'best_only' })}
            className={`h-9 rounded-xl px-3 font-medium transition-colors ${
              settings.stackDiscountsMode === 'best_only'
                ? 'bg-[#00105B] text-white'
                : 'text-[#46464F]'
            }`}
          >
            فقط بیشترین تخفیف
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowBuilder(true)}
          className="flex h-11 items-center justify-center gap-1.5 rounded-2xl bg-[#3A4BA8] px-5 text-sm font-medium text-white hover:bg-[#2C3D9A]"
        >
          <ZoodexIcon name="plus.svg" className="to-white-filter h-3.5 w-3.5" />
          <span>ساخت قانون تخفیف جدید</span>
        </button>
      </div>

      {/* Simple, Scannable Rule Cards (1-col Mobile, 2-col Desktop) */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {discountRules.map((rule) => (
          <div
            key={rule.id}
            className={`rounded-2xl border p-3.5 transition-all ${
              rule.enabled
                ? 'border-[#E3E6F3] bg-white'
                : 'border-[#F3F0F4] bg-[#F8F9FA] opacity-65'
            }`}
          >
            <div className="flex items-start justify-between gap-2.5">
              <div className="flex min-w-0 items-start gap-2.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5F6FB]">
                  {rule.type === 'time_window' ? (
                    <ZoodexMaskIcon name="timer.svg" color="#EB8900" size="1.3rem" />
                  ) : rule.type === 'coupon' ? (
                    <ZoodexIcon name="gift-primary.svg" className="h-6 w-6" />
                  ) : (
                    <ZoodexIcon name="prime-discount.svg" className="h-6 w-6" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#1B1B21]">{rule.title}</div>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#767680]">
                    {rule.description}
                  </p>
                </div>
              </div>

              {/* Large Touch-Friendly Switch */}
              <button
                type="button"
                role="switch"
                aria-checked={rule.enabled}
                aria-label={`فعال یا غیرفعال کردن ${rule.title}`}
                onClick={() => updateDiscountRule(rule.id, { enabled: !rule.enabled })}
                className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                  rule.enabled ? 'bg-[#3A4BA8]' : 'bg-[#C8C5CA]'
                }`}
              >
                <span
                  className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
                    rule.enabled ? 'right-6' : 'right-1'
                  }`}
                />
              </button>
            </div>

            {/* Clean Bottom Value (Thousand-Separated!) & Channel Row */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#F5F6FB] px-3 py-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-[#767680]">مقدار:</span>
                <FormattedNumberInput
                  size="sm"
                  min={1}
                  max={rule.discountType === 'percent' ? 100 : undefined}
                  ariaLabel="مقدار تخفیف"
                  value={rule.value}
                  suffix={rule.discountType === 'percent' ? '٪' : 'تومان'}
                  onChange={(val) => updateDiscountRule(rule.id, { value: Math.max(1, val) })}
                  className="w-36 bg-white"
                />
                <span className="inline-flex h-6 items-center gap-1 rounded-2xl bg-[#BA1A20] px-2 text-[11px] font-bold text-white">
                  <ZoodexIcon name="discount-flame.svg" className="h-3 w-3" />
                  {rule.discountType === 'percent'
                    ? formatPercent(rule.value)
                    : formatToman(rule.value, false)}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                    rule.channel === 'android'
                      ? 'bg-[#D4FFDC] text-[#002204]'
                      : 'bg-[#EFF2FF] text-[#3A4BA8]'
                  }`}
                >
                  {rule.channel === 'android'
                    ? 'اندروید'
                    : rule.channel === 'web'
                    ? 'وب‌سایت'
                    : 'همه'}
                </span>
                <button
                  type="button"
                  onClick={() => deleteDiscountRule(rule.id)}
                  aria-label="حذف قانون"
                  className="flex h-8 w-8 items-center justify-center rounded-xl bg-white hover:bg-[#FFEDEB]"
                >
                  <ZoodexIcon name="trash.svg" className="h-4 w-4 opacity-65" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Mobile-Friendly Bottom Sheet Builder for New Discount Rule */}
      <AdaptiveSheet
        open={showBuilder}
        onClose={() => setShowBuilder(false)}
        title="ساخت قانون تخفیف جدید"
      >
        <form onSubmit={handleCreate} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-bold text-[#1B1B21]">عنوان تخفیف</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثلاً تخفیف ویژه پنج‌شنبه‌ها"
              className="h-11 w-full rounded-2xl border border-[#E3E6F3] bg-[#F8F9FA] px-3.5 text-sm focus:border-[#3A4BA8] focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#1B1B21]">نوع شرط</label>
              <CustomSelect
                ariaLabel="نوع شرط"
                value={type}
                onChange={(v) => setType(v)}
                options={[
                  {
                    value: 'channel',
                    label: 'بر اساس کانال سفارش',
                    description: 'تخفیف مجزا برای اپ اندروید یا سایت',
                  },
                  {
                    value: 'quantity',
                    label: 'تعداد خاص غذا',
                    description: 'مثلاً خرید ۳ پیتزا به بالا',
                  },
                  {
                    value: 'time_window',
                    label: 'بازه ساعتی خاص',
                    description: 'ساعت طلایی ناهار یا شام',
                  },
                  {
                    value: 'customer_segment',
                    label: 'مشتری خاص',
                    description: 'خرید اول، دوم، VIP یا شماره خاص',
                  },
                  {
                    value: 'coupon',
                    label: 'کد تخفیف (کوپن)',
                    description: 'اعمال با وارد کردن کد توسط مشتری',
                  },
                ]}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#1B1B21]">کانال مجاز</label>
              <CustomSelect
                ariaLabel="کانال مجاز"
                value={channel}
                onChange={(v) => setChannel(v)}
                options={[
                  { value: 'all', label: 'همه کانال‌ها (وب + اندروید)' },
                  { value: 'android', label: 'فقط اپلیکیشن اندروید', badge: 'تخفیف اپ' },
                  { value: 'web', label: 'فقط سایت وب' },
                ]}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#1B1B21]">نوع تخفیف</label>
              <CustomSelect
                ariaLabel="نوع تخفیف"
                value={discountType}
                onChange={(v) => setDiscountType(v)}
                options={[
                  { value: 'percent', label: 'درصدی (٪)' },
                  { value: 'fixed', label: 'مبلغ ثابت (تومان)' },
                ]}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#1B1B21]">مقدار تخفیف</label>
              <FormattedNumberInput
                ariaLabel="مقدار تخفیف"
                min={1}
                max={discountType === 'percent' ? 100 : undefined}
                value={value}
                onChange={setValue}
                suffix={discountType === 'percent' ? '٪' : 'تومان'}
              />
            </div>
          </div>

          {discountType === 'percent' && (
            <div>
              <label className="mb-1 block text-xs font-bold text-[#1B1B21]">
                سقف مبلغ تخفیف (اختیاری)
              </label>
              <FormattedNumberInput
                ariaLabel="سقف مبلغ تخفیف"
                min={0}
                value={maxDiscount}
                onChange={setMaxDiscount}
                suffix="تومان"
              />
            </div>
          )}

          {type === 'quantity' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#1B1B21]">حداقل تعداد</label>
                <FormattedNumberInput
                  ariaLabel="حداقل تعداد"
                  min={2}
                  max={50}
                  value={minQuantity}
                  onChange={setMinQuantity}
                  suffix="عدد"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#1B1B21]">دسته‌بندی هدف</label>
                <CustomSelect
                  ariaLabel="دسته‌بندی هدف"
                  value={targetCategoryId}
                  onChange={setTargetCategoryId}
                  options={[
                    { value: 'all', label: 'کل سبد خرید' },
                    ...categories.map((c) => ({ value: c.id, label: c.name })),
                  ]}
                />
              </div>
            </div>
          )}

          {type === 'time_window' && (
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#1B1B21]">از ساعت</label>
                <FormattedNumberInput
                  ariaLabel="از ساعت"
                  min={0}
                  max={23}
                  value={startHour}
                  onChange={setStartHour}
                  suffix="ساعت"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#1B1B21]">تا ساعت</label>
                <FormattedNumberInput
                  ariaLabel="تا ساعت"
                  min={0}
                  max={23}
                  value={endHour}
                  onChange={setEndHour}
                  suffix="ساعت"
                />
              </div>
            </div>
          )}

          {type === 'customer_segment' && (
            <div className="space-y-2.5">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#1B1B21]">گروه مشتری</label>
                <CustomSelect
                  ariaLabel="گروه مشتری"
                  value={customerSegment}
                  onChange={(v) => setCustomerSegment(v)}
                  options={[
                    { value: 'first_order', label: 'مشتریان خرید اول' },
                    { value: 'second_order', label: 'مشتریان خرید دوم' },
                    { value: 'vip', label: 'مشتریان VIP' },
                    { value: 'specific_phone', label: 'شماره موبایل مشخص' },
                  ]}
                />
              </div>
              {customerSegment === 'specific_phone' && (
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#1B1B21]">
                    شماره موبایل مشتری
                  </label>
                  <input
                    type="tel"
                    value={targetPhone}
                    onChange={(e) => setTargetPhone(e.target.value)}
                    placeholder="09131402211"
                    className="is-ltr h-11 w-full rounded-2xl border border-[#E3E6F3] bg-[#F8F9FA] px-3 text-left text-sm focus:border-[#3A4BA8] focus:bg-white"
                  />
                </div>
              )}
            </div>
          )}

          {type === 'coupon' && (
            <div>
              <label className="mb-1 block text-xs font-bold text-[#1B1B21]">کد کوپن</label>
              <input
                type="text"
                required
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="MAKINEH20"
                className="is-ltr h-11 w-full rounded-2xl border border-[#E3E6F3] bg-[#F8F9FA] px-3 text-left text-sm font-bold uppercase focus:border-[#3A4BA8] focus:bg-white"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-bold text-[#1B1B21]">
              حداقل مبلغ سبد خرید (اختیاری)
            </label>
            <FormattedNumberInput
              ariaLabel="حداقل سبد خرید"
              min={0}
              value={minCartAmount}
              onChange={setMinCartAmount}
              suffix="تومان"
            />
          </div>

          <button
            type="submit"
            className="h-12 w-full rounded-2xl bg-[#3A4BA8] text-sm font-bold text-white hover:bg-[#2C3D9A]"
          >
            ذخیره و فعال‌سازی فوری
          </button>
        </form>
      </AdaptiveSheet>
    </div>
  );
};
