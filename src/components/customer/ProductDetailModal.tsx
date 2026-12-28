import React, { useMemo, useState } from 'react';
import { Check, Star } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { ProductExtra } from '../../types';
import {
  calcDiscountPercent,
  formatPercent,
  formatToman,
  toPersianDigits,
} from '../../utils/persian';
import { QuantityStepper } from '../ui/QuantityStepper';
import { ZoodexIcon } from '../ui/ZoodexIcon';

export const ProductDetailModal: React.FC = () => {
  const {
    activeProductModalId,
    setActiveProductModalId,
    products,
    favorites,
    toggleFavorite,
    addToCart,
    incrementCartItem,
    decrementCartItem,
    cart,
    setActiveTab,
  } = useApp();

  const [selectedExtraIds, setSelectedExtraIds] = useState<string[]>([]);

  const product = useMemo(
    () => products.find((p) => p.id === activeProductModalId) ?? null,
    [products, activeProductModalId]
  );

  if (!product) return null;

  const isLiked = favorites.includes(product.id);
  const selectedExtras: ProductExtra[] = (product.extras ?? []).filter((e) =>
    selectedExtraIds.includes(e.id)
  );
  const extrasSum = selectedExtras.reduce((s, e) => s + e.price, 0);

  const toggleExtra = (id: string) => {
    setSelectedExtraIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const getKey = (variantId?: string) => {
    const extrasKey = selectedExtras
      .map((e) => e.id)
      .sort()
      .join(',');
    return `${product.id}__${variantId ?? 'base'}__${extrasKey}`;
  };

  const getQtyForSelection = (variantId?: string) => {
    const key = getKey(variantId);
    return cart.find((i) => i.key === key)?.quantity ?? 0;
  };

  const handleClose = () => {
    setSelectedExtraIds([]);
    setActiveProductModalId(null);
  };

  const hasVariants = Boolean(product.variants && product.variants.length > 0);
  const baseDiscountPct = calcDiscountPercent(product.price, product.originalPrice);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      className="max-w-app fixed top-0 left-1/2 z-[60] flex h-full w-full -translate-x-1/2 flex-col bg-white shadow-2xl animate-fade-in"
    >
      {/* Exact Zoodex Product Modal 56px Header (safe-area aware for iOS standalone PWA) */}
      <header className="flex min-h-[calc(56px+env(safe-area-inset-top))] shrink-0 items-center justify-between border-b border-[#F3F0F4] bg-white px-4 pt-[env(safe-area-inset-top)]">
        <button
          type="button"
          onClick={handleClose}
          aria-label="بستن"
          className="flex h-8 w-8 items-center justify-center"
        >
          <ZoodexIcon name="chevron-r.svg" className="h-6 w-6" />
        </button>
        <h2 className="max-w-[70%] truncate text-sm font-semibold text-[#1B1B21]">
          {product.name}
        </h2>
        <button
          type="button"
          onClick={() => toggleFavorite(product.id)}
          aria-label="علاقه‌مندی"
          className="flex h-8 w-8 items-center justify-center"
        >
          <ZoodexIcon
            name="heart-outline.svg"
            className={`h-6 w-6 ${isLiked ? 'to-error-filter' : ''}`}
          />
        </button>
      </header>

      {/* Scrollable Body */}
      <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
        <div className="h-64 w-full overflow-hidden rounded-2xl bg-[#F8F9FA]">
          <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
        </div>

        <p className="text-sm leading-relaxed text-[#767680]">{product.description}</p>

        {/* Interactive Extras */}
        {product.extras && product.extras.length > 0 && (
          <div className="rounded-2xl border border-[#EFF1F8] bg-white p-3.5">
            <h3 className="mb-2 text-xs font-bold text-[#1B1B21]">افزودنی‌های اختیاری</h3>
            <div className="space-y-2">
              {product.extras.map((ex) => {
                const checked = selectedExtraIds.includes(ex.id);
                return (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => toggleExtra(ex.id)}
                    className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs transition-colors ${
                      checked
                        ? 'border-[#3A4BA8] bg-[#EFF2FF] text-[#00105B]'
                        : 'border-[#EFF1F8] bg-[#F8F9FA] text-[#1B1B21]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded border ${
                          checked
                            ? 'border-[#3A4BA8] bg-[#3A4BA8] text-white'
                            : 'border-[#C8C5CA] bg-white'
                        }`}
                      >
                        {checked && <Check className="h-3 w-3" />}
                      </span>
                      <span className="font-medium">{ex.label}</span>
                    </div>
                    <span className="font-bold text-[#3A4BA8]">+ {formatToman(ex.price)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Exact Zoodex bg-surface-1 rounded-2xl divide-y divide-white Variant/Price Box */}
        <div className="divide-y divide-white rounded-2xl bg-[#F5F6FB] px-4 py-1">
          {!hasVariants ? (
            <div className="flex items-center justify-between gap-2 py-3.5">
              <div>
                <div className="text-sm font-medium text-[#1B1B21]">{product.name}</div>
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-sm font-bold text-[#1B1B21]">
                    {formatToman(product.price + extrasSum)}
                  </span>
                  {baseDiscountPct > 0 && product.originalPrice && (
                    <>
                      <span className="rounded-2xl bg-[#BA1A20] px-2 py-0.5 text-[10px] font-bold text-white">
                        {formatPercent(baseDiscountPct)}
                      </span>
                      <span className="text-xs text-[#767680] line-through">
                        {formatToman(product.originalPrice + extrasSum, false)}
                      </span>
                    </>
                  )}
                </div>
              </div>
              <QuantityStepper
                quantity={getQtyForSelection()}
                disabled={!product.available}
                onAdd={() => addToCart(product, undefined, selectedExtras)}
                onIncrement={() => incrementCartItem(getKey())}
                onDecrement={() => decrementCartItem(getKey())}
              />
            </div>
          ) : (
            product.variants!.map((v) => {
              const vQty = getQtyForSelection(v.id);
              const vPct = calcDiscountPercent(v.price, v.originalPrice);
              return (
                <div key={v.id} className="flex items-center justify-between gap-2 py-3.5">
                  <div>
                    <div className="text-sm font-medium text-[#1B1B21]">{v.label}</div>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="text-sm font-bold text-[#1B1B21]">
                        {formatToman(v.price + extrasSum)}
                      </span>
                      {vPct > 0 && v.originalPrice && (
                        <span className="text-xs text-[#767680] line-through">
                          {formatToman(v.originalPrice + extrasSum, false)}
                        </span>
                      )}
                    </div>
                  </div>
                  <QuantityStepper
                    quantity={vQty}
                    disabled={!product.available || !v.available}
                    onAdd={() => addToCart(product, v, selectedExtras)}
                    onIncrement={() => incrementCartItem(getKey(v.id))}
                    onDecrement={() => decrementCartItem(getKey(v.id))}
                  />
                </div>
              );
            })
          )}
        </div>

        {/* Exact Zoodex Product Reviews */}
        <div className="pt-2">
          <h3 className="mb-3 text-sm font-bold text-[#1B1B21]">نظرات</h3>
          {!product.reviews || product.reviews.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <ZoodexIcon name="prime-comments.svg" className="mb-2 h-12 w-12 opacity-40" />
              <p className="text-xs text-[#767680]">هنوز برای این محصول نظری ثبت نشده.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {product.reviews.map((rev) => (
                <div key={rev.id} className="rounded-2xl border border-[#EFF1F8] p-3.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#1B1B21]">{rev.author}</span>
                      <span className="text-[11px] text-[#767680]">{rev.date}</span>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FFEED7] px-2 py-0.5 text-xs font-bold text-[#7C5800]">
                      {toPersianDigits(rev.rating)}
                      <Star className="h-3 w-3 fill-[#FFBB18] text-[#FFBB18]" />
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#46464F]">{rev.comment}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {rev.orderedItems.map((it) => (
                      <span
                        key={it}
                        className="rounded-full bg-[#F5F6FB] px-2.5 py-0.5 text-[10px] text-[#767680]"
                      >
                        {it}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Exact Zoodex h-20 Sticky Footer */}
      <div className="h-20 shrink-0 border-t border-[#EAEDEF] bg-white px-4 pt-4">
        <button
          type="button"
          onClick={() => {
            if (!hasVariants && getQtyForSelection() === 0) {
              addToCart(product, undefined, selectedExtras);
            }
            handleClose();
            setActiveTab('cart');
          }}
          className="h-12 w-full rounded-2xl bg-[#3A4BA8] text-sm font-medium text-white hover:bg-[#2C3D9A]"
        >
          ادامه خرید
        </button>
      </div>
    </div>
  );
};
