import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../store/AppContext';
import { Product } from '../../types';
import {
  calcDiscountPercent,
  formatPercent,
  formatToman,
  toPersianDigits,
} from '../../utils/persian';
import { QuantityStepper } from '../ui/QuantityStepper';
import { AdaptiveSheet } from '../ui/AdaptiveSheet';
import { ZoodexIcon, ZoodexMaskIcon } from '../ui/ZoodexIcon';

type FilterFlag = 'discount' | 'new' | 'popular';

export const StoreMenuPage: React.FC = () => {
  const {
    settings,
    activeLogoFile,
    channel,
    categories,
    products,
    discountRules,
    deliveryMode,
    setDeliveryMode,
    scheduledSlot,
    setShowStoreInfo,
    setShowPreorderSheet,
    setActiveProductModalId,
    addToCart,
    incrementCartItem,
    decrementCartItem,
    getProductQuantity,
    cart,
    cartTotalCount,
    discountEval,
    setActiveTab,
  } = useApp();

  const [activeCategoryId, setActiveCategoryId] = useState<string>(categories[0]?.id ?? 'special-deals');
  const [activeFilters, setActiveFilters] = useState<FilterFlag[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categorySheetOpen, setCategorySheetOpen] = useState(false);

  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const isManualScrollingRef = useRef(false);
  const manualScrollTimerRef = useRef<number | null>(null);

  const activeChannelRule = useMemo(
    () => discountRules.find((r) => r.enabled && r.type === 'channel' && r.channel === channel),
    [discountRules, channel]
  );

  const maxDiscountPct = useMemo(() => {
    let max = 0;
    for (const r of discountRules) {
      if (
        r.enabled &&
        r.discountType === 'percent' &&
        (r.channel === 'all' || !r.channel || r.channel === channel)
      ) {
        if (r.value > max) max = r.value;
      }
    }
    for (const p of products) {
      const pct = calcDiscountPercent(p.price, p.originalPrice);
      if (pct > max) max = pct;
    }
    return max;
  }, [discountRules, products, channel]);

  const toggleFilter = (flag: FilterFlag) => {
    setActiveFilters((prev) =>
      prev.includes(flag) ? prev.filter((f) => f !== flag) : [...prev, flag]
    );
  };

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        if (!p.name.toLowerCase().includes(q) && !p.description.toLowerCase().includes(q)) {
          return false;
        }
      }
      if (activeFilters.includes('discount')) {
        const hasDiscount =
          Boolean(p.originalPrice && p.originalPrice > p.price) ||
          Boolean(p.variants?.some((v) => v.originalPrice && v.originalPrice > v.price));
        if (!hasDiscount) return false;
      }
      if (activeFilters.includes('new') && !p.isNew) return false;
      if (activeFilters.includes('popular') && !p.isPopular) return false;
      return true;
    });
  }, [products, searchQuery, activeFilters]);

  const groupedCategories = useMemo(() => {
    return categories
      .map((cat) => ({
        category: cat,
        items: filteredProducts.filter((p) => p.categoryId === cat.id),
      }))
      .filter((g) => g.items.length > 0);
  }, [categories, filteredProducts]);

  const scrollToCategory = (categoryId: string) => {
    setActiveCategoryId(categoryId);
    setCategorySheetOpen(false);
    isManualScrollingRef.current = true;
    if (manualScrollTimerRef.current) {
      window.clearTimeout(manualScrollTimerRef.current);
    }
    manualScrollTimerRef.current = window.setTimeout(() => {
      isManualScrollingRef.current = false;
    }, 650);

    const el = sectionRefs.current[categoryId];
    if (el) {
      const headerHeight =
        document.querySelector('header')?.getBoundingClientRect().height || 64;
      const y = el.getBoundingClientRect().top + window.scrollY - (headerHeight + 64);
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  // Automatic ScrollSpy: highlights the category currently in view while scrolling down/up
  useEffect(() => {
    const handleScroll = () => {
      if (isManualScrollingRef.current) return;
      if (groupedCategories.length === 0) return;

      const headerHeight =
        document.querySelector('header')?.getBoundingClientRect().height || 64;
      const stickyThreshold = headerHeight + 90; // header (incl. iOS safe-area) + 56px category bar + buffer
      let currentId = groupedCategories[0].category.id;

      // If near bottom of page, activate last visible category
      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
      if (nearBottom) {
        currentId = groupedCategories[groupedCategories.length - 1].category.id;
      } else {
        for (const group of groupedCategories) {
          const el = sectionRefs.current[group.category.id];
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          if (rect.top <= stickyThreshold) {
            currentId = group.category.id;
          } else {
            break;
          }
        }
      }

      setActiveCategoryId((prev) => (prev === currentId ? prev : currentId));
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (manualScrollTimerRef.current) {
        window.clearTimeout(manualScrollTimerRef.current);
      }
    };
  }, [groupedCategories]);

  // Smoothly auto-center the active category pill in the horizontal nav scroller
  useEffect(() => {
    const activeBtn = tabRefs.current[activeCategoryId];
    if (activeBtn) {
      activeBtn.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [activeCategoryId]);

  const findBaseCartKey = (productId: string, variantId?: string) => {
    const match = cart.find(
      (i) =>
        i.productId === productId &&
        (variantId ? i.variantId === variantId : !i.variantId) &&
        i.extras.length === 0
    );
    return match?.key;
  };

  const renderProductCard = (product: Product) => {
    const hasVariants = Boolean(product.variants && product.variants.length > 0);
    const discountPct = calcDiscountPercent(product.price, product.originalPrice);
    const baseQty = getProductQuantity(product.id);
    const baseKey = findBaseCartKey(product.id);

    return (
      <article
        key={product.id}
        data-entry-type="product_card"
        onClick={() => setActiveProductModalId(product.id)}
        className="flex cursor-pointer flex-col border-b border-[#EAEDEF] py-4 last:border-b-0"
      >
        {/* Exact Zoodex pitzasi row: fluid text column right, responsive square photo left (96px narrow / 128px standard) */}
        <div className="flex items-start justify-between gap-3 sm:gap-4">
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-semibold leading-6 text-[#1B1B21] sm:text-base sm:font-medium">
              {product.name}
            </h3>
            <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#767680] sm:mt-1.5 sm:text-sm">
              {product.description}
            </p>
          </div>

          <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-[#F8F9FA] sm:h-32 sm:w-32">
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              className={`aspect-square h-24 w-24 rounded-2xl object-cover sm:h-32 sm:w-32 ${
                !product.available ? 'grayscale opacity-50' : ''
              }`}
            />
          </div>
        </div>

        {/* Bottom Pricing & CTA Row (graceful wrap at 320px & 200% zoom) */}
        {!hasVariants ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="text-sm font-bold text-[#1B1B21]">
                {formatToman(product.price, false)}
                <span className="mr-1 text-xs font-normal text-[#767680]">تومان</span>
              </span>
              {discountPct > 0 && product.originalPrice && (
                <>
                  <span className="rounded-2xl bg-[#BA1A20] px-2 py-0.5 text-[11px] font-bold text-white">
                    {formatPercent(discountPct)}
                  </span>
                  <span className="text-xs text-[#767680] line-through">
                    {formatToman(product.originalPrice, false)}
                  </span>
                </>
              )}
            </div>

            <QuantityStepper
              quantity={baseQty}
              disabled={!product.available}
              onAdd={() => addToCart(product)}
              onIncrement={() =>
                baseKey ? incrementCartItem(baseKey) : addToCart(product)
              }
              onDecrement={() => baseKey && decrementCartItem(baseKey)}
            />
          </div>
        ) : (
          /* Exact Zoodex pitzasi inline multi-variant rows (like نوشابه قوطی / سایز پیتزا) */
          <div className="mt-3 divide-y divide-[#F3F0F4]">
            {product.variants!.map((v) => {
              const vQty = getProductQuantity(product.id, v.id);
              const vKey = findBaseCartKey(product.id, v.id);
              const vPct = calcDiscountPercent(v.price, v.originalPrice);

              return (
                <div
                  key={v.id}
                  className="flex items-center justify-between gap-2 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[#1B1B21]">{v.label}</div>
                    <div className="mt-0.5 flex items-center gap-2">
                      <span className="text-sm font-bold text-[#1B1B21]">
                        {formatToman(v.price, false)}
                        <span className="mr-1 text-xs font-normal text-[#767680]">تومان</span>
                      </span>
                      {vPct > 0 && v.originalPrice && (
                        <>
                          <span className="rounded-2xl bg-[#BA1A20] px-1.5 py-0.5 text-[10px] font-bold text-white">
                            {formatPercent(vPct)}
                          </span>
                          <span className="text-xs text-[#767680] line-through">
                            {formatToman(v.originalPrice, false)}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <QuantityStepper
                    quantity={vQty}
                    disabled={!product.available || !v.available}
                    onAdd={() => addToCart(product, v)}
                    onIncrement={() =>
                      vKey ? incrementCartItem(vKey) : addToCart(product, v)
                    }
                    onDecrement={() => vKey && decrementCartItem(vKey)}
                  />
                </div>
              );
            })}
          </div>
        )}
      </article>
    );
  };

  return (
    <div className="pb-28">
      {/* Compact VIP / Channel Ribbon (32px height — Makineh Crimson + VIP badge) */}
      <button
        type="button"
        onClick={() => setActiveTab('offers')}
        className={`flex h-8 w-full items-center justify-between px-4 text-xs text-white ${
          channel === 'android'
            ? 'android-ribbon-gradient font-medium'
            : 'plus-ribbon-gradient font-medium'
        }`}
      >
        <div className="flex items-center gap-2">
          {channel === 'android' ? (
            <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-black text-emerald-800">
              VIP APP
            </span>
          ) : (
            <span className="rounded bg-[#FAF3D3] px-1.5 py-0.5 text-[10px] font-black tracking-wider text-[#7A0A0D]">
              VIP
            </span>
          )}
          <span className="truncate">
            {activeChannelRule
              ? `${activeChannelRule.title} و ارسال رایگان بالای ${formatToman(
                  settings.freeDeliveryThreshold
                )}`
              : `ارسال رایگان برای سفارش بالای ${formatToman(settings.freeDeliveryThreshold)}`}
          </span>
        </div>
        <ZoodexIcon name="chevron-l.svg" className="to-white-filter h-5 w-5 shrink-0" />
      </button>

      {/* Exact Zoodex pitzasi Cover Banner (h-28) & Overlapping 56x56 White Rounded Logo */}
      <div className="relative mb-10 h-28 w-full bg-[#1B1B21]">
        <img
          src={settings.coverImage}
          alt={settings.name}
          className="h-full w-full object-cover"
        />

        {/* Overlapping 56x56 Makineh SVG Logo (-bottom-7 right-4 rounded-xl shadow) */}
        <div className="absolute -bottom-7 right-4 flex h-14 w-14 items-center justify-center rounded-xl bg-white p-0.5 shadow-md ring-2 ring-[#7A0A0D]">
          <img
            src={activeLogoFile}
            alt={settings.name}
            className="h-full w-full object-contain"
          />
          <span className="absolute -bottom-2 rounded-full bg-[#7A0A0D] px-1.5 text-[9px] font-black tracking-wide text-[#FAF3D3]">
            VIP
          </span>
        </div>
      </div>

      {/* Exact Zoodex pitzasi Store Info Header Block */}
      <section className="px-4">
        {/* Title + Discount Pill */}
        <div className="flex items-center gap-2">
          <h1 className="text-lg font-semibold text-[#1B1B21]">{settings.name}</h1>
          {maxDiscountPct > 0 && (
            <span className="rounded-full bg-[#BA1A20] px-2.5 py-0.5 text-xs font-bold text-white">
              تا {formatPercent(maxDiscountPct)}
            </span>
          )}
        </div>

        {/* Rating + Divider + Open Status Pill (Right) & 'بیشتر <' Pill (Left) */}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1">
              <ZoodexIcon name="bold-star.svg" className="h-5 w-5" />
              <span className="text-sm font-semibold text-[#1B1B21]">
                {toPersianDigits(settings.rating)}
              </span>
              <span className="text-xs text-[#767680]">
                ({toPersianDigits(settings.reviewCount.toLocaleString('en-US'))} نظر)
              </span>
            </div>

            <span className="h-4 w-[1.5px] bg-[#F3F0F4]" />

            <span
              className={`inline-flex items-center gap-1 rounded-2xl px-2.5 py-1 text-xs font-medium ${
                settings.isOpen
                  ? 'bg-[#D4FFDC] text-[#1B1B21]'
                  : 'bg-[#FFDAD6] text-[#BA1A20]'
              }`}
            >
              <ZoodexIcon name="store-status-clock.svg" className="h-4 w-4" />
              <span>{settings.isOpen ? 'باز است' : 'بسته است'}</span>
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowStoreInfo(true)}
            className="inline-flex items-center gap-1 rounded-2xl bg-[#EFF2FF] px-4 py-1 text-sm font-medium text-[#3A4BA8] transition-colors hover:bg-[#DEE0FF]"
          >
            <span>بیشتر</span>
            <ZoodexIcon name="chevron-l.svg" className="to-primary-filter h-4 w-4" />
          </button>
        </div>

        {/* Address Line */}
        <div className="mt-2.5 flex items-center gap-1.5 text-sm text-[#1B1B21]">
          <ZoodexIcon name="location-line.svg" className="h-5 w-5 opacity-50 brightness-0" />
          <span>{settings.address}</span>
        </div>

        {/* Exact Zoodex pitzasi Fulfillment Card (bg-[#F5F6FB] rounded-2xl p-2) */}
        <div className="mt-3 rounded-2xl bg-[#F5F6FB] p-2 font-medium">
          {/* Top White Pill: تحویل حضوری | پیک اختصاصی */}
          <div className="grid h-9 grid-cols-[1fr_2px_1fr] items-center rounded-2xl bg-white px-2">
            <button
              type="button"
              onClick={() => setDeliveryMode('pickup')}
              className={`flex h-full items-center justify-center gap-1.5 text-sm transition-colors ${
                deliveryMode === 'pickup' ? 'font-bold text-[#3A4BA8]' : 'text-[#46464F]'
              }`}
            >
              <ZoodexIcon
                name="collection.svg"
                className={`h-5 w-5 ${
                  deliveryMode === 'pickup' ? 'to-primary-filter' : 'opacity-65'
                }`}
              />
              <span>تحویل حضوری</span>
            </button>

            <span className="h-5 w-[2px] bg-[#E4E1E6]" />

            <button
              type="button"
              onClick={() => setDeliveryMode('delivery')}
              className={`flex h-full items-center justify-center gap-1.5 text-sm transition-colors ${
                deliveryMode === 'delivery' ? 'font-bold text-[#3A4BA8]' : 'text-[#46464F]'
              }`}
            >
              <ZoodexIcon
                name="outline-motor.svg"
                className={`h-6 w-6 ${
                  deliveryMode === 'delivery' ? 'to-primary-filter' : 'opacity-65'
                }`}
              />
              <span>پیک مکینه</span>
            </button>
          </div>

          {/* Bottom Row: زمان آماده‌سازی | پیش‌سفارش */}
          <div className="mt-2.5 grid grid-cols-2 items-center px-2 pb-1 text-sm">
            <div className="text-center font-medium text-[#1B1B21]">
              زمان آماده‌سازی: {toPersianDigits(settings.defaultPrepMinutes)} دقیقه
            </div>
            <button
              type="button"
              onClick={() => setShowPreorderSheet(true)}
              className="flex items-center justify-center gap-1 font-medium text-[#3A4BA8]"
            >
              <span>{scheduledSlot === 'فوری' ? 'پیش سفارش' : scheduledSlot}</span>
              <ZoodexIcon name="chevron-left.svg" className="to-primary-filter h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Working Hours Line */}
        <div className="mt-2.5 flex items-center gap-1.5 text-xs text-[#46464F]">
          <ZoodexIcon name="info.svg" className="h-4 w-4 opacity-70" />
          <span>{settings.workingHours}</span>
        </div>
      </section>

      {/* Exact Zoodex pitzasi Sticky Menu Category Bar (safe-area aware top offset) */}
      <div className="sticky top-[calc(64px+env(safe-area-inset-top))] z-20 mt-3 border-b-2 border-[#E3E6F3] bg-white">
        <div className="flex h-14 items-center gap-2 pr-4 pl-2">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="جستجو در منو"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl hover:bg-[#F5F6FB]"
          >
            <ZoodexIcon
              name={searchOpen ? 'close.svg' : 'search-gray.svg'}
              className={searchOpen ? 'h-5 w-5 opacity-70' : 'h-6 w-6 brightness-0 opacity-75'}
            />
          </button>

          <button
            type="button"
            onClick={() => setCategorySheetOpen(true)}
            aria-label="فهرست دسته‌بندی‌ها"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFF2FF]"
          >
            <ZoodexIcon name="more-menu.svg" className="h-6 w-6" />
          </button>

          <nav
            aria-label="دسته‌بندی‌های منو"
            className="flex flex-1 items-center gap-1.5 overflow-x-auto py-1 hide-scrollbar"
          >
            {categories.map((cat) => {
              const isActive = activeCategoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  ref={(el) => {
                    tabRefs.current[cat.id] = el;
                  }}
                  type="button"
                  onClick={() => scrollToCategory(cat.id)}
                  className={`shrink-0 rounded-2xl px-4 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#00105B] text-white'
                      : 'text-[#1B1B21] hover:bg-[#F5F6FB]'
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </nav>
        </div>

        {searchOpen && (
          <div className="border-t border-[#F3F0F4] px-4 py-2.5 animate-fade-in">
            <div className="flex h-11 items-center gap-2 rounded-2xl bg-[#F8F9FA] px-3 focus-within:ring-1 focus-within:ring-[#3A4BA8]">
              <ZoodexMaskIcon name="search-gray.svg" color="#C7C5D0" size="1.3rem" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جستجو در منوی پیتزا، برگر، سوخاری..."
                className="flex-1 bg-transparent text-sm text-[#1B1B21] placeholder:text-[#767680] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="پاک کردن"
                >
                  <ZoodexIcon name="close.svg" className="h-4 w-4 opacity-60" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Exact Zoodex pitzasi Menu Filter Chips Row */}
      <div className="flex items-center gap-2 px-4 pt-3 pb-1">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F8F9FA]">
          <ZoodexIcon name="filters-outline.svg" className="h-5 w-5 opacity-70" />
        </div>

        {(
          [
            { id: 'discount', label: 'تخفیف دار' },
            { id: 'new', label: 'جدید' },
            { id: 'popular', label: 'پرفروش' },
          ] as { id: FilterFlag; label: string }[]
        ).map((chip) => {
          const active = activeFilters.includes(chip.id);
          return (
            <button
              key={chip.id}
              type="button"
              onClick={() => toggleFilter(chip.id)}
              className={`inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-sm font-medium transition-colors ${
                active
                  ? 'bg-[#DEE0FF] text-[#00105B]'
                  : 'bg-[#EFF1F8] text-[#1B1B21] hover:bg-[#E3E6F3]'
              }`}
            >
              <span>{chip.label}</span>
              {active && <ZoodexIcon name="close.svg" className="h-3.5 w-3.5" />}
            </button>
          );
        })}
      </div>

      {/* Menu Category Sections */}
      <main className="px-4 pt-2">
        {groupedCategories.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-sm text-[#767680]">آیتمی با این فیلتر یافت نشد.</p>
            <button
              type="button"
              onClick={() => {
                setActiveFilters([]);
                setSearchQuery('');
              }}
              className="mt-3 rounded-2xl border border-[#3A4BA8] px-4 py-2 text-xs font-medium text-[#3A4BA8]"
            >
              نمایش کل منو
            </button>
          </div>
        ) : (
          groupedCategories.map(({ category, items }) => (
            <section
              key={category.id}
              ref={(el) => {
                sectionRefs.current[category.id] = el;
              }}
              className="pt-5"
            >
              <h2 className="mb-1 text-base font-bold text-[#1B1B21]">{category.name}</h2>
              <div>{items.map(renderProductCard)}</div>
            </section>
          ))
        )}
      </main>

      {/* Clean Floating Cart Summary above Bottom Nav when cart has items */}
      {cartTotalCount > 0 && (
        <div className="max-w-app fixed bottom-[calc(84px+env(safe-area-inset-bottom))] left-1/2 z-30 w-full -translate-x-1/2 px-4">
          <button
            type="button"
            onClick={() => setActiveTab('cart')}
            className="sh-b flex h-12 w-full items-center justify-between rounded-2xl bg-[#3A4BA8] px-4 text-white transition-colors hover:bg-[#2C3D9A]"
          >
            <div className="flex items-center gap-2">
              <span className="flex h-6 min-w-[24px] items-center justify-center rounded-lg bg-white/20 px-1.5 text-xs font-bold">
                {toPersianDigits(cartTotalCount)}
              </span>
              <span className="text-sm font-medium">مشاهده سبد خرید</span>
            </div>
            <div className="flex items-center gap-1.5 text-sm font-bold">
              <span>{formatToman(discountEval.finalPayable)}</span>
              <ZoodexIcon name="chevron-l.svg" className="to-white-filter h-4 w-4" />
            </div>
          </button>
        </div>
      )}

      {/* Exact Zoodex pitzasi 'منو' Quick Category Jump Bottom Sheet */}
      <AdaptiveSheet
        open={categorySheetOpen}
        onClose={() => setCategorySheetOpen(false)}
        title="منو"
      >
        <div className="divide-y divide-[#F3F0F4]">
          {categories.map((cat) => {
            const count = products.filter((p) => p.categoryId === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => scrollToCategory(cat.id)}
                className="flex w-full items-center justify-between py-3.5 text-right hover:bg-[#F5F6FB]"
              >
                <span
                  className={`text-sm font-medium ${
                    activeCategoryId === cat.id ? 'font-bold text-[#3A4BA8]' : 'text-[#1B1B21]'
                  }`}
                >
                  {cat.name}
                </span>
                <span className="rounded-full bg-[#EFF1F8] px-2.5 py-0.5 text-xs font-medium text-[#46464F]">
                  {toPersianDigits(count)}
                </span>
              </button>
            );
          })}
        </div>
      </AdaptiveSheet>
    </div>
  );
};
