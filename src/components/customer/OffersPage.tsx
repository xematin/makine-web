import React, { useMemo, useState } from 'react';
import { useApp } from '../../store/AppContext';
import {
  calcDiscountPercent,
  formatPercent,
  formatToman,
  toPersianDigits,
} from '../../utils/persian';
import { CountdownOdometer } from '../ui/CountdownOdometer';
import { ZoodexAssetImg, ZoodexIcon, ZoodexMaskIcon } from '../ui/ZoodexIcon';

type ExploreFilterId =
  | 'all'
  | 'coupon'
  | 'party'
  | 'android'
  | 'first'
  | 'free_delivery'
  | 'quantity'
  | 'time';

const EXPLORE_FILTERS: { id: ExploreFilterId; label: string; img: string }[] = [
  { id: 'all', label: 'همه', img: 'off-icon.webp' },
  { id: 'coupon', label: 'دارای کوپن', img: 'coupon-icon.webp' },
  { id: 'party', label: 'ضیافت مکینه', img: 'party-icon.webp' },
  { id: 'android', label: 'اپ اندروید', img: 'star-icon.webp' },
  { id: 'first', label: 'هدیه خرید اول', img: 'gift-icon.webp' },
  { id: 'free_delivery', label: 'ارسال رایگان', img: 'bike-icon.webp' },
  { id: 'quantity', label: 'تخفیف تعدادی', img: 'cash-icon.webp' },
  { id: 'time', label: 'ساعت طلایی', img: 'off-icon-2.webp' },
];

export const OffersPage: React.FC = () => {
  const {
    settings,
    products,
    discountRules,
    channel,
    setChannel,
    setCouponCode,
    setActiveTab,
    setActiveProductModalId,
    addToCart,
    pushToast,
  } = useApp();

  const [selectedFilter, setSelectedFilter] = useState<ExploreFilterId>('all');

  const activeRules = useMemo(() => discountRules.filter((r) => r.enabled), [discountRules]);

  const discountedProducts = useMemo(() => {
    return products.filter(
      (p) =>
        p.available &&
        ((p.originalPrice && p.originalPrice > p.price) ||
          p.isFlashDeal ||
          p.variants?.some((v) => v.originalPrice && v.originalPrice > v.price))
    );
  }, [products]);

  const ticketItems = useMemo(() => {
    const list = activeRules.map((r) => ({
      id: r.id,
      title:
        r.discountType === 'percent'
          ? `${formatPercent(r.value)} تخفیف ${
              r.channel === 'android'
                ? 'اپ اندروید'
                : r.channel === 'web'
                ? 'وب‌سایت'
                : r.couponCode ?? ''
            }`
          : `${formatToman(r.value)} تخفیف`,
      subtitle: r.title,
      minText: r.minCartAmount
        ? `با حداقل ${formatToman(r.minCartAmount)}`
        : r.minQuantity
        ? `خرید حداقل ${toPersianDigits(r.minQuantity)} عدد`
        : 'قابل اعمال خودکار روی سبد خرید',
      img:
        r.type === 'coupon'
          ? 'tag.png'
          : r.type === 'customer_segment'
          ? 'gift.png'
          : r.channel === 'android'
          ? 'scooter.png'
          : 'tag.png',
      rule: r,
    }));

    // Also include free delivery ticket
    list.push({
      id: 'ticket-free-delivery',
      title: 'ارسال رایگان',
      subtitle: settings.name,
      minText: `با حداقل ${formatToman(settings.freeDeliveryThreshold)}`,
      img: 'scooter.png',
      rule: activeRules[0],
    });

    if (selectedFilter === 'coupon') return list.filter((t) => t.rule?.type === 'coupon');
    if (selectedFilter === 'android') return list.filter((t) => t.rule?.channel === 'android');
    if (selectedFilter === 'first') return list.filter((t) => t.rule?.type === 'customer_segment');
    if (selectedFilter === 'quantity') return list.filter((t) => t.rule?.type === 'quantity');
    if (selectedFilter === 'time') return list.filter((t) => t.rule?.type === 'time_window');
    if (selectedFilter === 'free_delivery')
      return list.filter((t) => t.id === 'ticket-free-delivery');
    return list;
  }, [activeRules, selectedFilter, settings.freeDeliveryThreshold, settings.name]);

  const handleTicketClick = (ticket: (typeof ticketItems)[number]) => {
    if (ticket.id === 'ticket-free-delivery') {
      pushToast({
        title: 'ارسال رایگان خودکار فعال است',
        description: `برای سبدهای بالای ${formatToman(settings.freeDeliveryThreshold)} هزینه پیک ۰ می‌شود.`,
        variant: 'info',
      });
      setActiveTab('menu');
      return;
    }

    const r = ticket.rule;
    if (r?.type === 'coupon' && r.couponCode) {
      setCouponCode(r.couponCode);
      pushToast({
        title: `کد تخفیف ${r.couponCode} اعمال شد`,
        description: 'با رفتن به سبد خرید تخفیف روی فاکتور شما نمایش داده می‌شود.',
        variant: 'success',
      });
      setActiveTab('menu');
      return;
    }

    if (r?.channel === 'android' && channel !== 'android') {
      setChannel('android');
      pushToast({
        title: 'نمای اپلیکیشن اندروید (تخفیف ۳۰٪) فعال شد!',
        variant: 'success',
      });
      setActiveTab('menu');
      return;
    }

    pushToast({
      title: r.title,
      description: r.description,
      variant: 'info',
    });
    setActiveTab('menu');
  };

  return (
    <div className="min-h-[100dvh] bg-white pb-24">
      {/* Exact Zoodex /explore Winter-Style Sky-Blue Hero Banner (146px height) */}
      <div className="winter-explore-hero flex h-[146px] flex-col items-center justify-center px-4 text-center">
        <div className="relative z-10 flex flex-col items-center">
          <div className="mb-1.5 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7BAEE8] to-[#3A7BD5] text-xl font-black text-white shadow-md ring-4 ring-white/70">
            ٪
          </div>
          <h1 className="font-display text-lg font-extrabold text-[#1D5E96]">
            تخفیف‌های جذاب اغذیه مکینه
          </h1>
          <p className="mt-0.5 text-xs text-[#4C7397]">
            سفارش آنلاین با بهترین تخفیف‌های وب و اپلیکیشن اندروید
          </p>
        </div>
      </div>

      {/* Exact Zoodex /explore 8 Circular 3D Filter Buttons (h-[58px] w-[58px] rounded-full bg-[#f0f3ff]) */}
      <div className="mb-4 flex w-full gap-5 overflow-x-auto bg-white px-4 py-4 hide-scrollbar">
        {EXPLORE_FILTERS.map((f) => {
          const active = selectedFilter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setSelectedFilter(f.id)}
              className="flex shrink-0 flex-col items-center"
            >
              <div
                className={`flex h-[58px] w-[58px] items-center justify-center rounded-full border-2 p-2 transition-all duration-200 ${
                  active
                    ? 'border-[#3A4BA8] bg-[#F0F3FF]'
                    : 'border-transparent bg-[#F0F3FF] hover:bg-[#E8EBFB]'
                }`}
              >
                <ZoodexAssetImg
                  file={f.img}
                  alt={f.label}
                  className="h-[38px] w-[38px] object-contain"
                />
              </div>
              <span
                className={`mt-2 whitespace-nowrap text-center text-xs ${
                  active ? 'font-medium text-[#3A4BA8]' : 'font-normal text-[#78767A]'
                }`}
              >
                {f.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Exact Zoodex /explore Orange-Bordered 'ویژه‌های تخفیف‌دار' Box (border-[#FF9C67] shadow-lg) */}
      <section className="px-4">
        <div className="rounded-2xl border border-[#FF9C67] bg-white p-4 shadow-md">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 text-sm font-bold text-[#1B1B21]">
              <span>ویژه‌های تخفیف‌دار</span>
            </h2>
            <button
              type="button"
              onClick={() => setActiveTab('menu')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#3A4BA8]"
            >
              <span>مشاهده همه</span>
              <ZoodexMaskIcon name="chevron-l.svg" color="#3A4BA8" size="1.1rem" />
            </button>
          </div>

          <div className="flex gap-3 overflow-x-auto pb-1 hide-scrollbar">
            {discountedProducts.map((item) => {
              const pct = calcDiscountPercent(item.price, item.originalPrice) || 20;
              return (
                <div
                  key={item.id}
                  onClick={() => setActiveProductModalId(item.id)}
                  className="relative flex w-[255px] shrink-0 cursor-pointer flex-col justify-between rounded-2xl border border-[#EAEDEF] bg-white p-2.5"
                >
                  {/* Top-Left Red Ad / Promo Icon matching Zoodex */}
                  <span className="absolute top-2 left-2 flex h-6 w-6 items-center justify-center rounded-lg bg-white p-0.5 shadow-xs">
                    <ZoodexIcon name="advertisement-red.svg" className="h-5 w-5" />
                  </span>

                  <div className="flex items-center gap-2.5">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-[64px] w-[66px] shrink-0 rounded-xl border border-[#F3F0F4] object-cover"
                    />
                    <div className="min-w-0 flex-1 pl-6">
                      <div className="truncate text-xs font-bold text-[#1B1B21]">{item.name}</div>
                      <div className="mt-1 flex items-center gap-1">
                        <ZoodexIcon name="bold-star.svg" className="h-4 w-4" />
                        <span className="text-xs font-semibold text-[#303034]">
                          {toPersianDigits(settings.rating)}
                        </span>
                        <span className="text-[10px] text-[#5F5E62]">
                          ({toPersianDigits(settings.reviewCount)} امتیاز)
                        </span>
                      </div>
                      <div className="mt-0.5 truncate text-[11px] text-[#767680]">
                        {formatToman(item.price)}
                      </div>
                    </div>
                  </div>

                  {/* Compact Offer Pills Row (timer.svg + fire-filled.svg exact Zoodex style) */}
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex h-[18px] items-center gap-1 rounded-[30px] bg-[#FFEED7] px-1.5 text-[10px] font-medium text-[#BC5D00]">
                      <ZoodexMaskIcon name="timer.svg" color="rgb(235, 137, 0)" size="0.8rem" />
                      <span>ساعت طلایی</span>
                    </span>
                    <span className="inline-flex h-[18px] items-center gap-1 rounded-[30px] bg-[#FFEDEB] px-1.5 text-[10px] font-medium text-[#BA1A20]">
                      <ZoodexMaskIcon name="fire-filled.svg" color="rgb(239, 68, 68)" size="0.8rem" />
                      <span>{formatPercent(pct)} تخفیف</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Exact Zoodex /explore 'کوپن‌ها' Perforated Ticket Cards (244x72px + right-[59px] dashed line + semicircle notches!) */}
      <section className="mt-6 px-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-bold text-[#1B1B21]">کوپن‌ها و قوانین تخفیف</h2>
          <button
            type="button"
            onClick={() => setSelectedFilter('all')}
            aria-label="نمایش همه کوپن‌ها"
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EFF2FF]"
          >
            <ZoodexMaskIcon name="chevron-l.svg" color="#3A4BA8" size="1rem" />
          </button>
        </div>

        <div className="flex gap-3 overflow-x-auto py-2 hide-scrollbar">
          {ticketItems.map((ticket) => (
            <button
              key={ticket.id}
              type="button"
              onClick={() => handleTicketClick(ticket)}
              className="relative flex h-[76px] w-[262px] shrink-0 cursor-pointer items-center rounded-xl border border-[#E4E1E6] bg-white text-right transition-colors hover:border-[#BAC3FF]"
            >
              {/* Right Icon Slot (59px) */}
              <div className="flex h-full w-[59px] shrink-0 items-center justify-center p-2">
                <ZoodexAssetImg
                  file={ticket.img}
                  alt=""
                  className="h-[44px] w-[46px] object-contain"
                />
              </div>

              {/* Exact Ticket Dashed Perforation Line + Top & Bottom 14px Semicircle Notches */}
              <div className="pointer-events-none absolute top-0 right-[59px] bottom-0 border-l border-dashed border-[#C7C5D0]" />
              <div className="pointer-events-none absolute -top-[7px] right-[59px] -mr-[7px] h-[14px] w-[14px] rounded-full border-b border-[#E4E1E6] bg-white" />
              <div className="pointer-events-none absolute right-[59px] -bottom-[7px] -mr-[7px] h-[14px] w-[14px] rounded-full border-t border-[#E4E1E6] bg-white" />

              {/* Ticket Text */}
              <div className="min-w-0 flex-1 pr-3 pl-1">
                <div className="truncate text-sm font-semibold leading-[18px] text-[#1B1B21]">
                  {ticket.title}
                </div>
                <div className="mt-0.5 truncate text-xs leading-4 text-[#5F5E62]">
                  {ticket.subtitle}
                </div>
                <div className="mt-0.5 truncate text-[11px] text-[#767680]">{ticket.minText}</div>
              </div>

              <ZoodexMaskIcon
                name="chevron-l.svg"
                color="#3A4BA8"
                size="1rem"
                className="ml-2 shrink-0"
              />
            </button>
          ))}
        </div>
      </section>

      {/* Exact Zoodex 'فود پارتی' Pink Sunburst Section with Odometer + Flame Discount Cards */}
      <section className="food-party-gradient mt-6 rounded-t-[24px] px-4 pt-4 pb-6">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-1.5">
              <ZoodexAssetImg file="party-icon.webp" className="h-6 w-6 object-contain" />
              <h2 className="campaign-title-stroke text-base font-black text-[#F0356A]">
                ضیافت مکینه
              </h2>
            </div>
            <div className="mt-1 flex items-center gap-1 text-xs text-[#757575]">
              <span>تا</span>
              <span className="rounded bg-[#F03469] px-1.5 py-0.5 text-[11px] font-bold text-white">
                {formatPercent(channel === 'android' ? 30 : 25)}
              </span>
              <span>تخفیف هیجان‌انگیز</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <CountdownOdometer initialSeconds={4 * 3600 + 52 * 60 + 11} className="text-base" />
            <button
              type="button"
              onClick={() => setActiveTab('menu')}
              aria-label="مشاهده منو"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F0356A]/20"
            >
              <ZoodexMaskIcon name="chevron-l.svg" color="#F0356A" size="1rem" />
            </button>
          </div>
        </div>

        {/* Food Party Horizontal Cards matching 310x144px exact anatomy */}
        <div className="mt-4 flex gap-3 overflow-x-auto pb-1 hide-scrollbar">
          {discountedProducts.map((deal) => {
            const pct = calcDiscountPercent(deal.price, deal.originalPrice) || 15;
            const orig = deal.originalPrice ?? Math.round(deal.price * 1.2);
            const saved = Math.max(0, orig - deal.price);
            return (
              <div
                key={deal.id}
                onClick={() => {
                  addToCart(deal);
                  pushToast({
                    title: `${deal.name} به سبد اضافه شد`,
                    variant: 'success',
                  });
                }}
                className="w-[310px] shrink-0 cursor-pointer rounded-2xl border border-[#EFF1F8] bg-white p-2.5 transition-shadow hover:shadow-sm"
              >
                <div className="grid grid-cols-[84px_minmax(0,1fr)] gap-2.5">
                  <img
                    src={deal.image}
                    alt={deal.name}
                    className="h-[84px] w-[84px] rounded-xl object-cover"
                  />
                  <div className="flex min-w-0 flex-col justify-between">
                    <div>
                      <div className="truncate text-sm font-semibold text-[#1B1B21]">
                        {deal.name}
                      </div>
                      <div className="mt-0.5 truncate text-xs text-[#767680]">{settings.name}</div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-[#1B1B21]">
                        {formatToman(deal.price)}
                      </span>
                      <span className="text-xs text-[#767680] line-through">
                        {formatToman(orig, false)}
                      </span>
                      <span className="rounded-2xl bg-[#BA1A20] px-1.5 py-0.5 text-[11px] font-bold text-white">
                        {formatPercent(pct)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="my-2 h-[1.5px] w-full bg-[#F3F0F4]" />

                <div className="flex justify-end">
                  <span className="inline-flex h-6 items-center gap-1 rounded-2xl bg-[#D32F2F] px-3 text-[11px] font-bold text-white">
                    <ZoodexIcon name="discount-flame.svg" className="h-3.5 w-3.5" />
                    <span>{formatToman(saved, false)} تخفیف</span>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
