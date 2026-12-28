import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  AppMode,
  CartItem,
  CustomerAddress,
  CustomerProfile,
  CustomerTab,
  DeliveryMode,
  DiscountEvaluation,
  DiscountRule,
  MenuCategory,
  Order,
  OrderChannel,
  OrderStatus,
  PaymentMethod,
  Product,
  ProductExtra,
  ProductVariant,
  SmsNotification,
  StoreSettings,
} from '../types';
import {
  DEMO_CUSTOMER_PRESETS,
  INITIAL_CATEGORIES,
  INITIAL_DISCOUNT_RULES,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_SMS_LOGS,
  INITIAL_STORE_SETTINGS,
} from '../data/seedData';
import { evaluateDiscounts } from '../utils/discountEngine';
import { formatToman, slugifyPersian, toPersianDigits } from '../utils/persian';
import { PwaState, usePwa } from '../hooks/usePwa';

const STORAGE_KEY = 'makineh_demo_state_v3';
const CHANNEL_NAME = 'makineh_demo_sync_v3';

interface PersistedState {
  settings: StoreSettings;
  categories: MenuCategory[];
  products: Product[];
  discountRules: DiscountRule[];
  orders: Order[];
  customers: CustomerProfile[];
  smsLogs: SmsNotification[];
}

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant?: 'info' | 'success' | 'warning' | 'sms';
}

export interface ManualOrderInput {
  customerName: string;
  customerPhone: string;
  deliveryMode: DeliveryMode;
  addressText?: string;
  paymentMethod: PaymentMethod;
  note?: string;
  items: { productId: string; quantity: number }[];
}

export type ThemeMode = 'light' | 'dark';

interface AppContextValue {
  // Theme (Light / Dark) & PWA
  theme: ThemeMode;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  pwa: PwaState;

  // Navigation & Demo Modes
  appMode: AppMode;
  setAppMode: (mode: AppMode) => void;
  showLogoShowcase: boolean;
  setShowLogoShowcase: (v: boolean) => void;
  activeLogoFile: string;
  setActiveLogoFile: (file: string) => void;
  channel: OrderChannel;
  setChannel: (ch: OrderChannel) => void;
  activeTab: CustomerTab;
  setActiveTab: (tab: CustomerTab) => void;
  showCheckout: boolean;
  setShowCheckout: (v: boolean) => void;
  activeProductModalId: string | null;
  setActiveProductModalId: (id: string | null) => void;
  showStoreInfo: boolean;
  setShowStoreInfo: (v: boolean) => void;
  showAddressSheet: boolean;
  setShowAddressSheet: (v: boolean) => void;
  showAuthModal: boolean;
  setShowAuthModal: (v: boolean) => void;
  showSmsDrawer: boolean;
  setShowSmsDrawer: (v: boolean) => void;
  showPreorderSheet: boolean;
  setShowPreorderSheet: (v: boolean) => void;

  // Store & Catalog
  settings: StoreSettings;
  updateSettings: (patch: Partial<StoreSettings>) => void;
  categories: MenuCategory[];
  addCategory: (name: string) => MenuCategory;
  updateCategory: (id: string, name: string) => void;
  deleteCategory: (id: string, fallbackCategoryId?: string) => void;
  moveCategory: (id: string, direction: 'up' | 'down') => void;
  products: Product[];
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  deleteProduct: (id: string) => void;

  // Discount Engine
  discountRules: DiscountRule[];
  addDiscountRule: (rule: Omit<DiscountRule, 'id'>) => void;
  updateDiscountRule: (id: string, patch: Partial<DiscountRule>) => void;
  deleteDiscountRule: (id: string) => void;

  // Customer & Auth
  customers: CustomerProfile[];
  currentCustomer: CustomerProfile;
  selectDemoCustomer: (customerId: string) => void;
  loginWithMobile: (phone: string, name?: string) => void;
  logoutCustomer: () => void;
  addCustomerAddress: (address: Omit<CustomerAddress, 'id'>) => void;
  selectAddress: (addressId: string) => void;
  updateCustomerAdmin: (customerId: string, patch: Partial<CustomerProfile>) => void;

  // Cart & Fulfillment
  cart: CartItem[];
  deliveryMode: DeliveryMode;
  setDeliveryMode: (mode: DeliveryMode) => void;
  scheduledSlot: string;
  setScheduledSlot: (slot: string) => void;
  orderNote: string;
  setOrderNote: (note: string) => void;
  couponCode: string;
  setCouponCode: (code: string) => void;
  favorites: string[];
  toggleFavorite: (id: string) => void;
  addToCart: (product: Product, variant?: ProductVariant, extras?: ProductExtra[]) => void;
  incrementCartItem: (key: string) => void;
  decrementCartItem: (key: string) => void;
  clearCart: () => void;
  getProductQuantity: (productId: string, variantId?: string) => number;
  cartTotalCount: number;
  discountEval: DiscountEvaluation;

  // Orders & Real-time Kitchen Sync
  orders: Order[];
  placeOrder: (paymentMethod: PaymentMethod) => Order;
  createManualOrder: (input: ManualOrderInput) => Order | null;
  updateOrderStatus: (orderId: string, status: OrderStatus, opts?: { prepMinutes?: number; rejectReason?: string }) => void;
  reorderPastOrder: (order: Order) => void;
  rateOrder: (orderId: string, rating: number, comment: string) => void;

  // SMS & Push Notifications
  smsLogs: SmsNotification[];
  unreadSmsCount: number;
  markAllSmsRead: () => void;
  sendCustomSms: (
    recipientPhone: string,
    recipientName: string,
    title: string,
    message: string,
    medium?: 'sms' | 'push',
    orderNumber?: string,
    patternId?: string
  ) => void;

  // Toasts & Reset
  toasts: ToastItem[];
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
  playOrderChime: () => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function playChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.setValueAtTime(1174.66, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.36);
  } catch {
    // AudioContext may be blocked before user gesture
  }
}

function mergeSettingsWithDefaults(saved?: Partial<StoreSettings>): StoreSettings {
  if (!saved) return INITIAL_STORE_SETTINGS;
  return {
    ...INITIAL_STORE_SETTINGS,
    ...saved,
    melipayamak: {
      ...INITIAL_STORE_SETTINGS.melipayamak,
      ...(saved.melipayamak ?? {}),
      patterns: {
        ...INITIAL_STORE_SETTINGS.melipayamak.patterns,
        ...(saved.melipayamak?.patterns ?? {}),
      },
      autoSendEvents: {
        ...INITIAL_STORE_SETTINGS.melipayamak.autoSendEvents,
        ...(saved.melipayamak?.autoSendEvents ?? {}),
      },
    },
    paymentGateway: {
      ...INITIAL_STORE_SETTINGS.paymentGateway,
      ...(saved.paymentGateway ?? {}),
    },
    deliveryZones:
      Array.isArray(saved.deliveryZones) && saved.deliveryZones.length > 0
        ? saved.deliveryZones
        : INITIAL_STORE_SETTINGS.deliveryZones,
    posConfig: {
      ...INITIAL_STORE_SETTINGS.posConfig,
      ...(saved.posConfig ?? {}),
    },
  };
}

function loadInitialPersisted(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (parsed?.settings && Array.isArray(parsed.products) && Array.isArray(parsed.discountRules)) {
        return {
          ...parsed,
          settings: mergeSettingsWithDefaults(parsed.settings),
          categories:
            Array.isArray(parsed.categories) && parsed.categories.length > 0
              ? parsed.categories
              : INITIAL_CATEGORIES,
        };
      }
    }
  } catch {
    // ignore corrupted storage
  }
  return {
    settings: INITIAL_STORE_SETTINGS,
    categories: INITIAL_CATEGORIES,
    products: INITIAL_PRODUCTS,
    discountRules: INITIAL_DISCOUNT_RULES,
    orders: INITIAL_ORDERS,
    customers: DEMO_CUSTOMER_PRESETS,
    smsLogs: INITIAL_SMS_LOGS,
  };
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = useMemo(() => loadInitialPersisted(), []);

  const initialModeFromUrl: AppMode = useMemo(() => {
    const path = window.location.pathname;
    if (path === '/admin' || path.startsWith('/admin/')) return 'admin';
    const params = new URLSearchParams(window.location.search);
    return params.get('view') === 'admin' ? 'admin' : 'customer';
  }, []);

  const initialChannelFromUrl: OrderChannel = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('channel') === 'android' || params.get('source') === 'pwa') return 'android';
    if (
      window.matchMedia?.('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true
    ) {
      return 'android';
    }
    return 'web';
  }, []);

  const initialTabFromUrl: CustomerTab = useMemo(() => {
    const tab = new URLSearchParams(window.location.search).get('tab');
    if (tab === 'offers' || tab === 'orders' || tab === 'cart' || tab === 'profile') return tab;
    return 'menu';
  }, []);

  const initialLogoShowcaseFromUrl = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('view') === 'logos';
  }, []);

  const [theme, setThemeState] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem('makineh_theme_v1');
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // ignore
    }
    return 'light';
  });

  const [appMode, setAppModeState] = useState<AppMode>(initialModeFromUrl);
  const [showLogoShowcase, setShowLogoShowcase] = useState<boolean>(initialLogoShowcaseFromUrl);
  const [activeLogoFile, setActiveLogoFile] = useState<string>(() => {
    try {
      return localStorage.getItem('makineh_theme_v1') === 'dark'
        ? '/logos/makineh-gold-luxury-dark.svg'
        : '/logos/makineh-classic-light.svg';
    } catch {
      return '/logos/makineh-classic-light.svg';
    }
  });

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
    try {
      localStorage.setItem('makineh_theme_v1', next);
    } catch {
      // ignore
    }
    setActiveLogoFile((prev) => {
      if (next === 'dark') {
        if (prev.includes('minimal-crimson-light')) return '/logos/makineh-crimson-bright-dark.svg';
        if (prev.includes('badge-gold-light')) return '/logos/makineh-ivory-transparent-dark.svg';
        if (prev.includes('-light.svg')) return '/logos/makineh-gold-luxury-dark.svg';
        return prev;
      }
      if (prev.includes('crimson-bright-dark')) return '/logos/makineh-minimal-crimson-light.svg';
      if (prev.includes('ivory-transparent-dark')) return '/logos/makineh-badge-gold-light.svg';
      if (prev.includes('-dark.svg')) return '/logos/makineh-classic-light.svg';
      return prev;
    });
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [theme, setTheme]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'dark' ? '#15171F' : '#7A0A0D');
    }
  }, [theme]);
  const [channel, setChannel] = useState<OrderChannel>(initialChannelFromUrl);
  const [activeTab, setActiveTab] = useState<CustomerTab>(initialTabFromUrl);
  const [showCheckout, setShowCheckout] = useState(false);
  const [activeProductModalId, setActiveProductModalId] = useState<string | null>(null);
  const [showStoreInfo, setShowStoreInfo] = useState(false);
  const [showAddressSheet, setShowAddressSheet] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showSmsDrawer, setShowSmsDrawer] = useState(false);
  const [showPreorderSheet, setShowPreorderSheet] = useState(false);

  const [settings, setSettings] = useState<StoreSettings>(initial.settings);
  const [categories, setCategories] = useState<MenuCategory[]>(initial.categories);
  const [products, setProducts] = useState<Product[]>(initial.products);
  const [discountRules, setDiscountRules] = useState<DiscountRule[]>(initial.discountRules);
  const [orders, setOrders] = useState<Order[]>(initial.orders);
  const [customers, setCustomers] = useState<CustomerProfile[]>(initial.customers);
  const [currentCustomerId, setCurrentCustomerId] = useState<string>(initial.customers[0]?.id ?? 'cust-first');
  const [smsLogs, setSmsLogs] = useState<SmsNotification[]>(initial.smsLogs);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>('delivery');
  const [scheduledSlot, setScheduledSlot] = useState<string>('فوری');
  const [orderNote, setOrderNote] = useState<string>('');
  const [couponCode, setCouponCode] = useState<string>('');
  const [favorites, setFavorites] = useState<string[]>(['store', 'p-filetto']);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const bcRef = useRef<BroadcastChannel | null>(null);
  const isRemoteSyncRef = useRef(false);

  const setAppMode = useCallback((mode: AppMode) => {
    setAppModeState(mode);
    try {
      if (mode === 'admin') {
        const path = window.location.pathname;
        const targetPath = path.startsWith('/admin') ? path : '/admin';
        window.history.pushState({}, '', targetPath);
      } else {
        window.history.pushState({}, '', '/');
      }
    } catch {
      // ignore history errors
    }
  }, []);

  useEffect(() => {
    const onPop = () => {
      const path = window.location.pathname;
      const params = new URLSearchParams(window.location.search);
      const isAdmin = path === '/admin' || path.startsWith('/admin/') || params.get('view') === 'admin';
      setAppModeState(isAdmin ? 'admin' : 'customer');
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const pushToast = useCallback((toast: Omit<ToastItem, 'id'>) => {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [{ ...toast, id }, ...prev].slice(0, 4));
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Persist & cross-tab real-time sync
  useEffect(() => {
    if (isRemoteSyncRef.current) {
      isRemoteSyncRef.current = false;
      return;
    }
    const payload: PersistedState = {
      settings,
      categories,
      products,
      discountRules,
      orders,
      customers,
      smsLogs,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      bcRef.current?.postMessage(payload);
    } catch {
      // storage quota ignore
    }
  }, [settings, categories, products, discountRules, orders, customers, smsLogs]);

  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    const bc = new BroadcastChannel(CHANNEL_NAME);
    bcRef.current = bc;
    bc.onmessage = (event: MessageEvent<PersistedState>) => {
      const data = event.data;
      if (!data?.settings) return;
      isRemoteSyncRef.current = true;
      setSettings(mergeSettingsWithDefaults(data.settings));
      if (Array.isArray(data.categories)) setCategories(data.categories);
      setProducts(data.products);
      setDiscountRules(data.discountRules);
      setOrders((prev) => {
        if (data.orders.length > prev.length && data.settings.posConfig?.soundAlertEnabled !== false) {
          playChime();
        }
        return data.orders;
      });
      setCustomers(data.customers);
      setSmsLogs(data.smsLogs);
    };
    return () => {
      bc.close();
      bcRef.current = null;
    };
  }, []);

  const currentCustomer = useMemo(() => {
    return customers.find((c) => c.id === currentCustomerId) ?? customers[0];
  }, [customers, currentCustomerId]);

  const selectedAddress = useMemo(() => {
    return (
      currentCustomer.addresses.find((a) => a.id === currentCustomer.selectedAddressId) ??
      currentCustomer.addresses[0]
    );
  }, [currentCustomer]);

  const discountEval = useMemo(() => {
    return evaluateDiscounts({
      items: cart,
      rules: discountRules,
      channel,
      customer: currentCustomer,
      deliveryMode,
      selectedDeliveryFee: selectedAddress?.deliveryFee ?? settings.baseDeliveryFee,
      settings,
      couponCode,
    });
  }, [cart, discountRules, channel, currentCustomer, deliveryMode, selectedAddress, settings, couponCode]);

  const cartTotalCount = useMemo(() => cart.reduce((sum, i) => sum + i.quantity, 0), [cart]);
  const pendingOrdersCount = useMemo(
    () => orders.filter((o) => o.status === 'pending').length,
    [orders]
  );

  const pwa = usePwa({
    badgeCount: appMode === 'admin' ? pendingOrdersCount : cartTotalCount,
    onInstalled: () => {
      setChannel('android');
    },
  });

  const updateSettings = useCallback((patch: Partial<StoreSettings>) => {
    setSettings((prev) => mergeSettingsWithDefaults({ ...prev, ...patch }));
  }, []);

  // Category CRUD
  const addCategory = useCallback(
    (rawName: string): MenuCategory => {
      const name = rawName.trim();
      const slug = slugifyPersian(name) || `cat-${Date.now()}`;
      const newCat: MenuCategory = {
        id: `cat-${Date.now()}`,
        name,
        slug,
        order: categories.length + 1,
      };
      setCategories((prev) => [...prev, newCat]);
      pushToast({ title: `دسته‌بندی «${name}» اضافه شد`, variant: 'success' });
      return newCat;
    },
    [categories.length, pushToast]
  );

  const updateCategory = useCallback(
    (id: string, rawName: string) => {
      const name = rawName.trim();
      if (!name) return;
      setCategories((prev) =>
        prev.map((c) => (c.id === id ? { ...c, name, slug: slugifyPersian(name) || c.slug } : c))
      );
      pushToast({ title: `نام دسته‌بندی به «${name}» تغییر یافت`, variant: 'success' });
    },
    [pushToast]
  );

  const deleteCategory = useCallback(
    (id: string, fallbackCategoryId?: string) => {
      const remaining = categories.filter((c) => c.id !== id);
      if (remaining.length === 0) {
        pushToast({ title: 'حداقل یک دسته‌بندی باید در منو باقی بماند', variant: 'warning' });
        return;
      }
      const targetFallback = fallbackCategoryId || remaining[0].id;
      setCategories(remaining.map((c, idx) => ({ ...c, order: idx + 1 })));
      setProducts((prev) =>
        prev.map((p) => (p.categoryId === id ? { ...p, categoryId: targetFallback } : p))
      );
      pushToast({
        title: 'دسته‌بندی حذف شد',
        description: 'غذاهای این دسته به دسته‌بندی جایگزین منتقل شدند.',
        variant: 'info',
      });
    },
    [categories, pushToast]
  );

  const moveCategory = useCallback((id: string, direction: 'up' | 'down') => {
    setCategories((prev) => {
      const idx = prev.findIndex((c) => c.id === id);
      if (idx < 0) return prev;
      const nextIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (nextIdx < 0 || nextIdx >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(idx, 1);
      copy.splice(nextIdx, 0, moved);
      return copy.map((c, i) => ({ ...c, order: i + 1 }));
    });
  }, []);

  const addProduct = useCallback(
    (product: Omit<Product, 'id'>) => {
      const id = `p-${Date.now()}`;
      setProducts((prev) => [{ ...product, id }, ...prev]);
      pushToast({ title: 'محصول سئوشده جدید به منو اضافه شد', description: product.name, variant: 'success' });
    },
    [pushToast]
  );

  const updateProduct = useCallback((id: string, patch: Partial<Product>) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }, []);

  const deleteProduct = useCallback((id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setCart((prev) => prev.filter((c) => c.productId !== id));
  }, []);

  const addDiscountRule = useCallback(
    (rule: Omit<DiscountRule, 'id'>) => {
      const id = `rule-${Date.now()}`;
      setDiscountRules((prev) => [{ ...rule, id }, ...prev]);
      pushToast({ title: 'قانون تخفیف جدید فعال شد', description: rule.title, variant: 'success' });
    },
    [pushToast]
  );

  const updateDiscountRule = useCallback((id: string, patch: Partial<DiscountRule>) => {
    setDiscountRules((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }, []);

  const deleteDiscountRule = useCallback((id: string) => {
    setDiscountRules((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const selectDemoCustomer = useCallback(
    (customerId: string) => {
      setCurrentCustomerId(customerId);
      const found = customers.find((c) => c.id === customerId);
      if (found) {
        pushToast({
          title: `تغییر پروفایل مشتری به ${found.name}`,
          description: `تعداد سفارش قبلی: ${toPersianDigits(found.orderCount)} — تخفیف‌های متناسب با این مشتری فوراً اعمال می‌شوند.`,
          variant: 'info',
        });
      }
    },
    [customers, pushToast]
  );

  const loginWithMobile = useCallback(
    (phone: string, name?: string) => {
      const existing = customers.find((c) => c.phone === phone);
      if (existing) {
        setCustomers((prev) => prev.map((c) => (c.id === existing.id ? { ...c, isLoggedIn: true } : c)));
        setCurrentCustomerId(existing.id);
        pushToast({
          title: `خوش برگشتید، ${existing.name}`,
          description: `ورود با شماره ${toPersianDigits(phone)} انجام شد.`,
          variant: 'success',
        });
      } else {
        const newCust: CustomerProfile = {
          id: `cust-${Date.now()}`,
          name: name?.trim() || 'مشتری جدید مکینه',
          phone,
          orderCount: 0,
          totalSpent: 0,
          isVip: false,
          walletBalance: 50000,
          addresses: currentCustomer.addresses,
          selectedAddressId: currentCustomer.addresses[0]?.id ?? 'addr-1',
          isLoggedIn: true,
        };
        setCustomers((prev) => [newCust, ...prev]);
        setCurrentCustomerId(newCust.id);
        pushToast({
          title: 'حساب کاربری ایجاد و هدیه خرید اول فعال شد!',
          description: `شماره ${toPersianDigits(phone)} ثبت شد.`,
          variant: 'success',
        });
      }
      setShowAuthModal(false);
    },
    [customers, currentCustomer.addresses, pushToast]
  );

  const logoutCustomer = useCallback(() => {
    setCustomers((prev) =>
      prev.map((c) => (c.id === currentCustomer.id ? { ...c, isLoggedIn: false } : c))
    );
    pushToast({ title: 'از حساب کاربری خارج شدید', variant: 'info' });
  }, [currentCustomer.id, pushToast]);

  const addCustomerAddress = useCallback(
    (address: Omit<CustomerAddress, 'id'>) => {
      const id = `addr-${Date.now()}`;
      const created: CustomerAddress = { ...address, id };
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === currentCustomer.id
            ? { ...c, addresses: [created, ...c.addresses], selectedAddressId: id }
            : c
        )
      );
      pushToast({
        title: `آدرس «${address.label}» ذخیره شد`,
        description: `هزینه ارسال محاسبه‌شده: ${formatToman(address.deliveryFee)}`,
        variant: 'success',
      });
    },
    [currentCustomer.id, pushToast]
  );

  const selectAddress = useCallback(
    (addressId: string) => {
      setCustomers((prev) =>
        prev.map((c) => (c.id === currentCustomer.id ? { ...c, selectedAddressId: addressId } : c))
      );
    },
    [currentCustomer.id]
  );

  const updateCustomerAdmin = useCallback((customerId: string, patch: Partial<CustomerProfile>) => {
    setCustomers((prev) => prev.map((c) => (c.id === customerId ? { ...c, ...patch } : c)));
  }, []);

  const addToCart = useCallback(
    (product: Product, variant?: ProductVariant, extras: ProductExtra[] = []) => {
      const extrasKey = extras
        .map((e) => e.id)
        .sort()
        .join(',');
      const key = `${product.id}__${variant?.id ?? 'base'}__${extrasKey}`;

      setCart((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) => (i.key === key ? { ...i, quantity: i.quantity + 1 } : i));
        }
        const newItem: CartItem = {
          key,
          productId: product.id,
          variantId: variant?.id,
          variantLabel: variant?.label,
          name: product.name,
          image: product.image,
          unitPrice: variant ? variant.price : product.price,
          unitOriginalPrice: variant ? variant.originalPrice : product.originalPrice,
          unitCost: variant ? variant.costPrice : product.costPrice,
          quantity: 1,
          extras,
          categoryId: product.categoryId,
        };
        return [...prev, newItem];
      });
    },
    []
  );

  const incrementCartItem = useCallback((key: string) => {
    setCart((prev) => prev.map((i) => (i.key === key ? { ...i, quantity: i.quantity + 1 } : i)));
  }, []);

  const decrementCartItem = useCallback((key: string) => {
    setCart((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, quantity: i.quantity - 1 } : i))
        .filter((i) => i.quantity > 0)
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setCouponCode('');
    setOrderNote('');
  }, []);

  const getProductQuantity = useCallback(
    (productId: string, variantId?: string) => {
      return cart
        .filter((i) => i.productId === productId && (variantId ? i.variantId === variantId : !i.variantId))
        .reduce((sum, i) => sum + i.quantity, 0);
    },
    [cart]
  );

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);

  const sendCustomSms = useCallback(
    (
      recipientPhone: string,
      recipientName: string,
      title: string,
      message: string,
      medium: 'sms' | 'push' = 'sms',
      orderNumber?: string,
      patternId?: string
    ) => {
      const useMelipayamak = medium === 'sms' && settings.melipayamak.enabled;
      const log: SmsNotification = {
        id: `sms-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        recipientPhone,
        recipientName,
        orderNumber,
        medium,
        provider: useMelipayamak ? 'melipayamak' : 'local',
        patternId: useMelipayamak ? patternId : undefined,
        title,
        message,
        createdAt: new Date().toISOString(),
        read: false,
      };
      setSmsLogs((prev) => [log, ...prev]);
      if (useMelipayamak) {
        setSettings((prev) => ({
          ...prev,
          melipayamak: {
            ...prev.melipayamak,
            creditRemaining: Math.max(0, prev.melipayamak.creditRemaining - 1),
          },
        }));
      }
      pushToast({
        title: useMelipayamak
          ? `پیامک ملی‌پیامک: ${title}`
          : medium === 'sms'
          ? `پیامک ارسالی: ${title}`
          : `اعلان اپلیکیشن: ${title}`,
        description: message,
        variant: 'sms',
      });
    },
    [pushToast, settings.melipayamak.enabled]
  );

  const placeOrder = useCallback(
    (paymentMethod: PaymentMethod): Order => {
      const nowIso = new Date().toISOString();
      const nextNum = 1042 + orders.length - INITIAL_ORDERS.length;
      const orderNumber = `FDX-${nextNum}`;

      const totalCost = cart.reduce((sum, item) => {
        const extraCost = Math.round(item.extras.reduce((s, e) => s + e.price, 0) * 0.45);
        return sum + (item.unitCost + extraCost) * item.quantity;
      }, 0);

      const estimatedProfit = Math.max(
        0,
        discountEval.finalPayable - discountEval.deliveryFee - totalCost
      );

      const newOrder: Order = {
        id: `ord-${Date.now()}`,
        orderNumber,
        customerId: currentCustomer.id,
        customerName: currentCustomer.name.replace(/\s*\(.*\)/, ''),
        customerPhone: currentCustomer.phone,
        channel,
        deliveryMode,
        address: deliveryMode === 'delivery' ? selectedAddress : undefined,
        scheduledSlot,
        items: [...cart],
        subtotalOriginal: discountEval.subtotalOriginal,
        itemDiscountTotal: discountEval.itemDiscountTotal,
        appliedRules: discountEval.appliedRules,
        ruleDiscountTotal: discountEval.ruleDiscountTotal,
        deliveryFee: discountEval.deliveryFee,
        finalTotal: discountEval.finalPayable,
        totalCost,
        estimatedProfit,
        paymentMethod,
        paymentStatus: paymentMethod === 'cash' ? 'cod' : paymentMethod === 'wallet' ? 'wallet' : 'paid',
        status: 'pending',
        estimatedPrepMinutes: settings.defaultPrepMinutes,
        note: orderNote.trim() || undefined,
        createdAt: nowIso,
        updatedAt: nowIso,
        timeline: [
          {
            status: 'pending',
            label:
              paymentMethod === 'online'
                ? 'ثبت سفارش و پرداخت آنلاین موفق'
                : paymentMethod === 'wallet'
                ? 'ثبت سفارش و کسر از کیف پول'
                : 'ثبت سفارش (پرداخت در محل)',
            timestamp: nowIso,
          },
        ],
      };

      setOrders((prev) => [newOrder, ...prev]);

      setCustomers((prev) =>
        prev.map((c) => {
          if (c.id !== currentCustomer.id) return c;
          const nextCount = c.orderCount + 1;
          const nextWallet =
            paymentMethod === 'wallet'
              ? Math.max(0, c.walletBalance - discountEval.finalPayable)
              : c.walletBalance;
          return {
            ...c,
            orderCount: nextCount,
            totalSpent: c.totalSpent + discountEval.finalPayable,
            isVip: c.isVip || nextCount >= 3,
            walletBalance: nextWallet,
          };
        })
      );

      if (settings.posConfig.soundAlertEnabled) {
        playChime();
      }
      if (settings.melipayamak.autoSendEvents.orderPlaced) {
        sendCustomSms(
          currentCustomer.phone,
          newOrder.customerName,
          'ثبت سفارش موفق',
          `${newOrder.customerName} عزیز، سفارش ${orderNumber} به مبلغ ${formatToman(
            newOrder.finalTotal
          )} در ${settings.name} ثبت شد و در انتظار تأیید آشپزخانه است.`,
          'sms',
          orderNumber,
          settings.melipayamak.patterns.orderPlaced
        );
      }

      clearCart();
      setShowCheckout(false);
      setActiveTab('orders');
      return newOrder;
    },
    [
      orders.length,
      cart,
      discountEval,
      currentCustomer,
      channel,
      deliveryMode,
      selectedAddress,
      scheduledSlot,
      settings.defaultPrepMinutes,
      settings.name,
      settings.posConfig.soundAlertEnabled,
      settings.melipayamak.autoSendEvents.orderPlaced,
      settings.melipayamak.patterns.orderPlaced,
      orderNote,
      sendCustomSms,
      clearCart,
    ]
  );

  const createManualOrder = useCallback(
    (input: ManualOrderInput): Order | null => {
      const cartItems: CartItem[] = [];
      for (const req of input.items) {
        const prod = products.find((p) => p.id === req.productId);
        if (!prod || req.quantity <= 0) continue;
        cartItems.push({
          key: `${prod.id}__pos`,
          productId: prod.id,
          name: prod.name,
          image: prod.image,
          unitPrice: prod.price,
          unitOriginalPrice: prod.originalPrice,
          unitCost: prod.costPrice,
          quantity: req.quantity,
          extras: [],
          categoryId: prod.categoryId,
        });
      }
      if (cartItems.length === 0) return null;

      const nowIso = new Date().toISOString();
      const nextNum = 1042 + orders.length - INITIAL_ORDERS.length;
      const orderNumber = `POS-${nextNum}`;
      const subtotal = cartItems.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
      const totalCost = cartItems.reduce((s, i) => s + i.unitCost * i.quantity, 0);
      const deliveryFee = input.deliveryMode === 'delivery' ? settings.baseDeliveryFee : 0;
      const finalTotal = subtotal + deliveryFee;

      const manualOrder: Order = {
        id: `ord-${Date.now()}`,
        orderNumber,
        customerId: 'pos-walkin',
        customerName: input.customerName.trim() || 'مشتری تلفنی / حضوری',
        customerPhone: input.customerPhone.trim() || '09130000000',
        channel: 'web',
        deliveryMode: input.deliveryMode,
        address:
          input.deliveryMode === 'delivery'
            ? {
                id: `addr-pos-${Date.now()}`,
                label: 'ثبت تلفنی',
                fullAddress: input.addressText?.trim() || 'آدرس ثبت‌شده توسط صندوقدار',
                lat: settings.lat,
                lng: settings.lng,
                zone: 'سفارش تلفنی',
                distanceKm: 2,
                deliveryFee,
              }
            : undefined,
        scheduledSlot: 'فوری (صندوق)',
        items: cartItems,
        subtotalOriginal: subtotal,
        itemDiscountTotal: 0,
        appliedRules: [],
        ruleDiscountTotal: 0,
        deliveryFee,
        finalTotal,
        totalCost,
        estimatedProfit: Math.max(0, subtotal - totalCost),
        paymentMethod: input.paymentMethod,
        paymentStatus: input.paymentMethod === 'cash' ? 'cod' : 'paid',
        status: 'confirmed',
        estimatedPrepMinutes: settings.defaultPrepMinutes,
        note: input.note?.trim() || 'سفارش ثبت‌شده از صندوق مدیریت',
        createdAt: nowIso,
        updatedAt: nowIso,
        timeline: [
          {
            status: 'confirmed',
            label: 'ثبت و تأیید مستقیم در صندوق مدیریت',
            timestamp: nowIso,
          },
        ],
      };

      setOrders((prev) => [manualOrder, ...prev]);
      if (settings.posConfig.soundAlertEnabled) playChime();
      pushToast({
        title: `سفارش تلفنی/حضوری ${orderNumber} ثبت شد`,
        description: `مبلغ کل: ${formatToman(finalTotal)}`,
        variant: 'success',
      });
      return manualOrder;
    },
    [orders.length, products, pushToast, settings]
  );

  const updateOrderStatus = useCallback(
    (
      orderId: string,
      status: OrderStatus,
      opts?: { prepMinutes?: number; rejectReason?: string }
    ) => {
      const nowIso = new Date().toISOString();
      let targetOrder: Order | undefined;

      setOrders((prev) =>
        prev.map((o) => {
          if (o.id !== orderId) return o;
          const prepMinutes = opts?.prepMinutes ?? o.estimatedPrepMinutes;
          const statusLabels: Record<OrderStatus, string> = {
            pending: 'در انتظار تأیید فروشگاه',
            confirmed: `تأیید شد توسط فروشگاه (زمان اعلام‌شده: ${toPersianDigits(prepMinutes)} دقیقه)`,
            preparing: 'در حال آماده‌سازی و پخت در آشپزخانه',
            delivering:
              o.deliveryMode === 'pickup'
                ? 'سفارش آماده تحویل حضوری است'
                : 'سفارش تحویل پیک اختصاصی شد و در مسیر است',
            delivered: 'سفارش با موفقیت تحویل داده شد',
            rejected: `سفارش رد شد${opts?.rejectReason ? `: ${opts.rejectReason}` : ''}`,
          };

          const updated: Order = {
            ...o,
            status,
            estimatedPrepMinutes: prepMinutes,
            rejectReason: opts?.rejectReason ?? o.rejectReason,
            updatedAt: nowIso,
            timeline: [
              ...o.timeline,
              { status, label: statusLabels[status], timestamp: nowIso, note: opts?.rejectReason },
            ],
          };
          targetOrder = updated;
          return updated;
        })
      );

      if (targetOrder) {
        const o = targetOrder;
        const auto = settings.melipayamak.autoSendEvents;
        const pat = settings.melipayamak.patterns;
        const smsTemplates: Partial<
          Record<OrderStatus, { enabled: boolean; pattern: string; title: string; body: string }>
        > = {
          confirmed: {
            enabled: auto.orderConfirmed,
            pattern: pat.orderConfirmed,
            title: 'تأیید سفارش و زمان آماده‌سازی',
            body: `${o.customerName} عزیز، سفارش ${o.orderNumber} تأیید شد! زمان تخمینی آماده‌سازی: ${toPersianDigits(
              o.estimatedPrepMinutes
            )} دقیقه.`,
          },
          preparing: {
            enabled: auto.orderPreparing,
            pattern: pat.orderPreparing,
            title: 'شروع پخت سفارش',
            body: `سرآشپز مشغول پخت سفارش ${o.orderNumber} شما در ${settings.name} است.`,
          },
          delivering: {
            enabled: auto.orderDelivering,
            pattern: pat.orderDelivering,
            title: o.deliveryMode === 'pickup' ? 'آماده تحویل حضوری' : 'ارسال با پیک اختصاصی',
            body:
              o.deliveryMode === 'pickup'
                ? `سفارش ${o.orderNumber} آماده است؛ می‌توانید حضوری تحویل بگیرید.`
                : `پیک مکینه با سفارش ${o.orderNumber} به سمت آدرس شما حرکت کرد.`,
          },
          delivered: {
            enabled: auto.orderDelivered,
            pattern: pat.orderDelivered,
            title: 'تحویل موفق سفارش',
            body: `سفارش ${o.orderNumber} تحویل داده شد. نوش جان! نظرتان را در اپ ثبت کنید.`,
          },
          rejected: {
            enabled: auto.orderRejected,
            pattern: pat.orderRejected,
            title: 'لغو سفارش توسط فروشگاه',
            body: `متأسفانه سفارش ${o.orderNumber} به علت «${
              o.rejectReason || 'تکمیل ظرفیت'
            }» رد شد و مبلغ به کیف پول شما بازگشت.`,
          },
        };

        const tpl = smsTemplates[status];
        if (tpl && tpl.enabled) {
          sendCustomSms(
            o.customerPhone,
            o.customerName,
            tpl.title,
            tpl.body,
            'sms',
            o.orderNumber,
            tpl.pattern
          );
        }
      }
    },
    [sendCustomSms, settings.melipayamak.autoSendEvents, settings.melipayamak.patterns, settings.name]
  );

  const reorderPastOrder = useCallback(
    (order: Order) => {
      setCart(order.items.map((item) => ({ ...item })));
      setDeliveryMode(order.deliveryMode);
      setActiveTab('cart');
      pushToast({
        title: `اقلام سفارش ${order.orderNumber} به سبد خرید اضافه شد`,
        variant: 'success',
      });
    },
    [pushToast]
  );

  const rateOrder = useCallback(
    (orderId: string, rating: number, comment: string) => {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, rated: true } : o)));
      setSettings((prev) => ({
        ...prev,
        reviewCount: prev.reviewCount + 1,
        rating: Number(((prev.rating * prev.reviewCount + rating) / (prev.reviewCount + 1)).toFixed(1)),
      }));
      pushToast({
        title: 'امتیاز و نظر شما ثبت شد',
        description: comment ? `«${comment}»` : `امتیاز ${toPersianDigits(rating)} از ۵ ثبت شد.`,
        variant: 'success',
      });
    },
    [pushToast]
  );

  const unreadSmsCount = useMemo(() => smsLogs.filter((s) => !s.read).length, [smsLogs]);

  const markAllSmsRead = useCallback(() => {
    setSmsLogs((prev) => prev.map((s) => ({ ...s, read: true })));
  }, []);

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setSettings(INITIAL_STORE_SETTINGS);
    setCategories(INITIAL_CATEGORIES);
    setProducts(INITIAL_PRODUCTS);
    setDiscountRules(INITIAL_DISCOUNT_RULES);
    setOrders(INITIAL_ORDERS);
    setCustomers(DEMO_CUSTOMER_PRESETS);
    setCurrentCustomerId(DEMO_CUSTOMER_PRESETS[0].id);
    setSmsLogs(INITIAL_SMS_LOGS);
    clearCart();
    pushToast({ title: 'داده‌های دمو به حالت اولیه بازنشانی شد', variant: 'info' });
  }, [clearCart, pushToast]);

  return (
    <AppContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        pwa,
        appMode,
        setAppMode,
        showLogoShowcase,
        setShowLogoShowcase,
        activeLogoFile,
        setActiveLogoFile,
        channel,
        setChannel,
        activeTab,
        setActiveTab,
        showCheckout,
        setShowCheckout,
        activeProductModalId,
        setActiveProductModalId,
        showStoreInfo,
        setShowStoreInfo,
        showAddressSheet,
        setShowAddressSheet,
        showAuthModal,
        setShowAuthModal,
        showSmsDrawer,
        setShowSmsDrawer,
        showPreorderSheet,
        setShowPreorderSheet,
        settings,
        updateSettings,
        categories,
        addCategory,
        updateCategory,
        deleteCategory,
        moveCategory,
        products,
        addProduct,
        updateProduct,
        deleteProduct,
        discountRules,
        addDiscountRule,
        updateDiscountRule,
        deleteDiscountRule,
        customers,
        currentCustomer,
        selectDemoCustomer,
        loginWithMobile,
        logoutCustomer,
        addCustomerAddress,
        selectAddress,
        updateCustomerAdmin,
        cart,
        deliveryMode,
        setDeliveryMode,
        scheduledSlot,
        setScheduledSlot,
        orderNote,
        setOrderNote,
        couponCode,
        setCouponCode,
        favorites,
        toggleFavorite,
        addToCart,
        incrementCartItem,
        decrementCartItem,
        clearCart,
        getProductQuantity,
        cartTotalCount,
        discountEval,
        orders,
        placeOrder,
        createManualOrder,
        updateOrderStatus,
        reorderPastOrder,
        rateOrder,
        smsLogs,
        unreadSmsCount,
        markAllSmsRead,
        sendCustomSms,
        toasts,
        pushToast,
        dismissToast,
        playOrderChime: playChime,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
