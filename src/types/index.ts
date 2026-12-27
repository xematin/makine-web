export type OrderChannel = 'web' | 'android';

export type DeliveryMode = 'delivery' | 'pickup';

export type PaymentMethod = 'online' | 'cash' | 'wallet';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'delivering'
  | 'delivered'
  | 'rejected';

export type DiscountRuleType =
  | 'channel'
  | 'quantity'
  | 'time_window'
  | 'customer_segment'
  | 'coupon'
  | 'product';

export type CustomerSegment = 'first_order' | 'second_order' | 'vip' | 'specific_phone';

export type AdminPage =
  | 'hub'
  | 'orders'
  | 'discounts'
  | 'menu'
  | 'analytics'
  | 'customers'
  | 'settings';

export interface MenuCategory {
  id: string;
  name: string;
  slug: string;
  order: number;
}

export interface ProductVariant {
  id: string;
  label: string;
  price: number;
  originalPrice?: number;
  costPrice: number;
  available: boolean;
}

export interface ProductExtra {
  id: string;
  label: string;
  price: number;
}

export interface ProductReview {
  id: string;
  author: string;
  rating: number;
  date: string;
  comment: string;
  orderedItems: string[];
}

export interface ProductSeo {
  slug: string;
  metaTitle: string;
  metaDescription: string;
  imageAlt: string;
  keywords: string[];
}

export interface ProductImageMeta {
  width: number;
  height: number;
  format: 'webp' | 'jpg' | 'png';
  sizeKb: number;
  originalSizeKb?: number;
  savedPercent?: number;
}

export interface Product {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  image: string;
  imageMeta?: ProductImageMeta;
  seo?: ProductSeo;
  price: number;
  originalPrice?: number;
  costPrice: number;
  available: boolean;
  isNew?: boolean;
  isPopular?: boolean;
  isFlashDeal?: boolean;
  flashDealRemaining?: number;
  prepMinutes?: number;
  variants?: ProductVariant[];
  extras?: ProductExtra[];
  reviews?: ProductReview[];
}

export interface CartItem {
  key: string; // productId + variantId + extras hash
  productId: string;
  variantId?: string;
  variantLabel?: string;
  name: string;
  image: string;
  unitPrice: number;
  unitOriginalPrice?: number;
  unitCost: number;
  quantity: number;
  extras: ProductExtra[];
  categoryId: string;
}

export interface DiscountRule {
  id: string;
  title: string;
  description: string;
  enabled: boolean;
  type: DiscountRuleType;
  discountType: 'percent' | 'fixed';
  value: number; // percent (0-100) or Toman amount
  maxDiscount?: number;
  minCartAmount?: number;
  channel?: OrderChannel | 'all';
  minQuantity?: number;
  targetCategoryId?: string; // 'all' or categoryId
  targetProductId?: string;
  startHour?: number; // 0-23
  endHour?: number; // 0-23
  forceActiveForDemo?: boolean;
  customerSegment?: CustomerSegment;
  targetPhone?: string;
  couponCode?: string;
  stackable: boolean;
  priority: number;
}

export interface AppliedDiscount {
  ruleId: string;
  title: string;
  type: DiscountRuleType;
  amount: number;
  badgeText: string;
}

export interface DiscountEvaluation {
  subtotalOriginal: number;
  subtotalAfterItemDiscounts: number;
  itemDiscountTotal: number;
  appliedRules: AppliedDiscount[];
  ruleDiscountTotal: number;
  deliveryFee: number;
  freeDeliveryApplied: boolean;
  finalPayable: number;
  totalSavings: number;
  nearMissHints: string[];
  couponStatus: 'idle' | 'applied' | 'invalid';
  couponMessage?: string;
}

export interface CustomerAddress {
  id: string;
  label: string; // خانه، محل کار، ...
  fullAddress: string;
  detail?: string;
  lat: number;
  lng: number;
  zone: string;
  distanceKm: number;
  deliveryFee: number;
}

export interface CustomerProfile {
  id: string;
  name: string;
  phone: string;
  orderCount: number; // 0 = خرید اول, 1 = خرید دوم, 5+ = VIP
  totalSpent: number;
  isVip: boolean;
  walletBalance: number;
  addresses: CustomerAddress[];
  selectedAddressId: string;
  isLoggedIn: boolean;
}

export interface OrderTimelineEvent {
  status: OrderStatus;
  label: string;
  timestamp: string;
  note?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  channel: OrderChannel;
  deliveryMode: DeliveryMode;
  address?: CustomerAddress;
  scheduledSlot: string; // 'فوری' or 'امروز ۲۰:۳۰ - ۲۱:۰۰'
  items: CartItem[];
  subtotalOriginal: number;
  itemDiscountTotal: number;
  appliedRules: AppliedDiscount[];
  ruleDiscountTotal: number;
  deliveryFee: number;
  finalTotal: number;
  totalCost: number;
  estimatedProfit: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'paid' | 'cod' | 'wallet';
  status: OrderStatus;
  estimatedPrepMinutes: number;
  rejectReason?: string;
  note?: string;
  createdAt: string;
  updatedAt: string;
  timeline: OrderTimelineEvent[];
  rated?: boolean;
}

export interface SmsNotification {
  id: string;
  recipientPhone: string;
  recipientName: string;
  orderNumber?: string;
  medium: 'sms' | 'push';
  provider?: 'melipayamak' | 'local';
  patternId?: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface MelipayamakConfig {
  enabled: boolean;
  authMode: 'apiKey' | 'credentials';
  apiKey: string;
  username: string;
  password: string;
  senderNumber: string;
  creditRemaining: number;
  connectionStatus: 'connected' | 'untested' | 'error';
  lastTestedAt?: string;
  patterns: {
    orderPlaced: string;
    orderConfirmed: string;
    orderPreparing: string;
    orderDelivering: string;
    orderDelivered: string;
    orderRejected: string;
    otpCode: string;
  };
  autoSendEvents: {
    orderPlaced: boolean;
    orderConfirmed: boolean;
    orderPreparing: boolean;
    orderDelivering: boolean;
    orderDelivered: boolean;
    orderRejected: boolean;
  };
}

export interface PaymentGatewayConfig {
  provider: 'zarinpal' | 'zibal' | 'idpay' | 'sep';
  merchantId: string;
  sandboxMode: boolean;
  enableOnline: boolean;
  enableCashOnDelivery: boolean;
  enableWallet: boolean;
}

export interface DeliveryZone {
  id: string;
  name: string;
  maxKm: number;
  fee: number;
  minOrder: number;
  enabled: boolean;
}

export interface PosPrinterConfig {
  paperWidth: '80mm' | '58mm';
  autoPrintOnConfirm: boolean;
  soundAlertEnabled: boolean;
  receiptHeader: string;
  receiptFooter: string;
  showCustomerPhoneOnKitchenSlip: boolean;
}

export interface StoreSettings {
  name: string;
  englishTag: string;
  tagline: string;
  address: string;
  phone: string;
  workingHours: string;
  isOpen: boolean;
  defaultPrepMinutes: number;
  baseDeliveryFee: number;
  freeDeliveryThreshold: number;
  stackDiscountsMode: 'stackable' | 'best_only';
  rating: number;
  reviewCount: number;
  coverImage: string;
  lat: number;
  lng: number;
  melipayamak: MelipayamakConfig;
  paymentGateway: PaymentGatewayConfig;
  deliveryZones: DeliveryZone[];
  posConfig: PosPrinterConfig;
}

export type CustomerTab = 'menu' | 'offers' | 'orders' | 'cart' | 'profile';
export type AppMode = 'customer' | 'admin';
