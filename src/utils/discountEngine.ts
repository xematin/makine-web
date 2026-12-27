import {
  AppliedDiscount,
  CartItem,
  CustomerProfile,
  DeliveryMode,
  DiscountEvaluation,
  DiscountRule,
  OrderChannel,
  StoreSettings,
} from '../types';
import { formatPercent, formatToman, normalizeIranPhone, toPersianDigits } from './persian';

interface EvaluateParams {
  items: CartItem[];
  rules: DiscountRule[];
  channel: OrderChannel;
  customer: CustomerProfile;
  deliveryMode: DeliveryMode;
  selectedDeliveryFee: number;
  settings: StoreSettings;
  couponCode: string;
  currentHour?: number;
}

function isRuleWithinTimeWindow(rule: DiscountRule, hour: number): boolean {
  if (rule.forceActiveForDemo) return true;
  const start = rule.startHour ?? 0;
  const end = rule.endHour ?? 23;
  if (start <= end) {
    return hour >= start && hour <= end;
  }
  // Overnight range e.g. 22 -> 02
  return hour >= start || hour <= end;
}

function computeRuleAmount(rule: DiscountRule, eligibleSubtotal: number): number {
  if (eligibleSubtotal <= 0) return 0;
  let amount =
    rule.discountType === 'percent'
      ? Math.round((eligibleSubtotal * rule.value) / 100)
      : rule.value;
  if (rule.maxDiscount && rule.maxDiscount > 0) {
    amount = Math.min(amount, rule.maxDiscount);
  }
  return Math.min(amount, eligibleSubtotal);
}

export function evaluateDiscounts(params: EvaluateParams): DiscountEvaluation {
  const {
    items,
    rules,
    channel,
    customer,
    deliveryMode,
    selectedDeliveryFee,
    settings,
    couponCode,
  } = params;
  const currentHour = params.currentHour ?? new Date().getHours();

  let subtotalOriginal = 0;
  let subtotalAfterItemDiscounts = 0;

  for (const item of items) {
    const extrasSum = item.extras.reduce((s, e) => s + e.price, 0);
    const origUnit = (item.unitOriginalPrice ?? item.unitPrice) + extrasSum;
    const currUnit = item.unitPrice + extrasSum;
    subtotalOriginal += origUnit * item.quantity;
    subtotalAfterItemDiscounts += currUnit * item.quantity;
  }

  const itemDiscountTotal = Math.max(0, subtotalOriginal - subtotalAfterItemDiscounts);
  const totalItemQty = items.reduce((sum, i) => sum + i.quantity, 0);

  const candidateDiscounts: { rule: DiscountRule; amount: number; badgeText: string }[] = [];
  const nearMissHints: string[] = [];

  const normalizedCoupon = couponCode.trim().toUpperCase();
  let couponStatus: 'idle' | 'applied' | 'invalid' = normalizedCoupon ? 'invalid' : 'idle';
  let couponMessage: string | undefined;

  const activeRules = [...rules]
    .filter((r) => r.enabled)
    .sort((a, b) => b.priority - a.priority);

  for (const rule of activeRules) {
    // Channel check
    if (rule.channel && rule.channel !== 'all' && rule.channel !== channel) {
      // Friendly hint if user is on web and there's an active android discount!
      if (rule.type === 'channel' && rule.channel === 'android' && channel === 'web' && subtotalAfterItemDiscounts > 0) {
        nearMissHints.push(
          `با سفارش از اپلیکیشن اندروید، «${rule.title}» (${
            rule.discountType === 'percent' ? formatPercent(rule.value) : formatToman(rule.value)
          }) روی سبد شما فعال می‌شود!`
        );
      }
      continue;
    }

    // Min cart amount check
    if (rule.minCartAmount && subtotalAfterItemDiscounts < rule.minCartAmount) {
      if (subtotalAfterItemDiscounts > 0 && rule.type !== 'coupon') {
        const remaining = rule.minCartAmount - subtotalAfterItemDiscounts;
        nearMissHints.push(
          `فقط ${formatToman(remaining)} دیگر اضافه کنید تا «${rule.title}» فعال شود.`
        );
      }
      if (rule.type === 'coupon' && normalizedCoupon && rule.couponCode?.toUpperCase() === normalizedCoupon) {
        couponStatus = 'invalid';
        couponMessage = `حداقل مبلغ سبد برای این کد ${formatToman(rule.minCartAmount)} است.`;
      }
      continue;
    }

    let eligibleSubtotal = subtotalAfterItemDiscounts;
    let eligible = false;

    switch (rule.type) {
      case 'channel': {
        eligible = subtotalAfterItemDiscounts > 0;
        break;
      }

      case 'quantity': {
        const targetCat = rule.targetCategoryId;
        const matchingItems =
          !targetCat || targetCat === 'all'
            ? items
            : items.filter((i) => i.categoryId === targetCat);
        const matchingQty = matchingItems.reduce((sum, i) => sum + i.quantity, 0);
        const minQty = rule.minQuantity ?? 2;
        eligibleSubtotal = matchingItems.reduce(
          (sum, i) => sum + (i.unitPrice + i.extras.reduce((s, e) => s + e.price, 0)) * i.quantity,
          0
        );
        if (matchingQty >= minQty && eligibleSubtotal > 0) {
          eligible = true;
        } else if (matchingQty > 0 && matchingQty < minQty) {
          nearMissHints.push(
            `${toPersianDigits(minQty - matchingQty)} عدد دیگر اضافه کنید تا «${rule.title}» فعال شود!`
          );
        }
        break;
      }

      case 'time_window': {
        if (subtotalAfterItemDiscounts > 0 && isRuleWithinTimeWindow(rule, currentHour)) {
          eligible = true;
        }
        break;
      }

      case 'customer_segment': {
        if (subtotalAfterItemDiscounts <= 0) break;
        const seg = rule.customerSegment;
        if (seg === 'first_order' && customer.orderCount === 0) {
          eligible = true;
        } else if (seg === 'second_order' && customer.orderCount === 1) {
          eligible = true;
        } else if (seg === 'vip' && (customer.isVip || customer.orderCount >= 3)) {
          eligible = true;
        } else if (
          seg === 'specific_phone' &&
          rule.targetPhone &&
          normalizeIranPhone(rule.targetPhone) === normalizeIranPhone(customer.phone)
        ) {
          eligible = true;
        }
        break;
      }

      case 'product': {
        const matched = items.filter((i) => i.productId === rule.targetProductId);
        eligibleSubtotal = matched.reduce(
          (sum, i) => sum + (i.unitPrice + i.extras.reduce((s, e) => s + e.price, 0)) * i.quantity,
          0
        );
        eligible = eligibleSubtotal > 0;
        break;
      }

      case 'coupon': {
        if (normalizedCoupon && rule.couponCode && rule.couponCode.toUpperCase() === normalizedCoupon) {
          if (subtotalAfterItemDiscounts > 0) {
            eligible = true;
            couponStatus = 'applied';
            couponMessage = `کد تخفیف «${rule.couponCode}» با موفقیت اعمال شد.`;
          }
        }
        break;
      }
    }

    if (eligible) {
      const amount = computeRuleAmount(rule, eligibleSubtotal);
      if (amount > 0) {
        const badgeText =
          rule.discountType === 'percent' ? formatPercent(rule.value) : formatToman(rule.value);
        candidateDiscounts.push({ rule, amount, badgeText });
      }
    }
  }

  if (normalizedCoupon && couponStatus === 'invalid' && !couponMessage) {
    couponMessage = 'کد تخفیف واردشده معتبر نیست یا غیرفعال شده است.';
  }

  // Combine according to store stackDiscountsMode
  const appliedRules: AppliedDiscount[] = [];
  let ruleDiscountTotal = 0;

  if (candidateDiscounts.length > 0) {
    if (settings.stackDiscountsMode === 'best_only') {
      const best = [...candidateDiscounts].sort((a, b) => b.amount - a.amount)[0];
      appliedRules.push({
        ruleId: best.rule.id,
        title: best.rule.title,
        type: best.rule.type,
        amount: best.amount,
        badgeText: best.badgeText,
      });
      ruleDiscountTotal = best.amount;
    } else {
      // Stackable rules accumulate up to 70% cap of subtotal so total never goes negative
      const maxCap = Math.round(subtotalAfterItemDiscounts * 0.7);
      let remaining = maxCap;
      for (const c of candidateDiscounts) {
        if (!c.rule.stackable && appliedRules.length > 0) continue;
        const effective = Math.min(c.amount, remaining);
        if (effective > 0) {
          appliedRules.push({
            ruleId: c.rule.id,
            title: c.rule.title,
            type: c.rule.type,
            amount: effective,
            badgeText: c.badgeText,
          });
          ruleDiscountTotal += effective;
          remaining -= effective;
        }
      }
    }
  }

  const afterRules = Math.max(0, subtotalAfterItemDiscounts - ruleDiscountTotal);
  const freeDeliveryApplied =
    deliveryMode === 'delivery' &&
    totalItemQty > 0 &&
    afterRules >= settings.freeDeliveryThreshold;
  const deliveryFee =
    deliveryMode === 'pickup' || totalItemQty === 0
      ? 0
      : freeDeliveryApplied
      ? 0
      : selectedDeliveryFee;

  if (
    deliveryMode === 'delivery' &&
    totalItemQty > 0 &&
    !freeDeliveryApplied &&
    afterRules < settings.freeDeliveryThreshold
  ) {
    const diff = settings.freeDeliveryThreshold - afterRules;
    if (diff <= 350000) {
      nearMissHints.push(`با افزودن ${formatToman(diff)} دیگر، ارسال پیک برای شما رایگان می‌شود!`);
    }
  }

  const finalPayable = afterRules + deliveryFee;
  const totalSavings =
    itemDiscountTotal + ruleDiscountTotal + (freeDeliveryApplied ? selectedDeliveryFee : 0);

  return {
    subtotalOriginal,
    subtotalAfterItemDiscounts,
    itemDiscountTotal,
    appliedRules,
    ruleDiscountTotal,
    deliveryFee,
    freeDeliveryApplied,
    finalPayable,
    totalSavings,
    nearMissHints: nearMissHints.slice(0, 2),
    couponStatus,
    couponMessage,
  };
}
