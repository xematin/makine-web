import React from 'react';
import { useApp } from '../../store/AppContext';
import { CustomerTab } from '../../types';
import { toPersianDigits } from '../../utils/persian';
import { ZoodexIcon } from '../ui/ZoodexIcon';

export const BottomTabBar: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    cartTotalCount,
    orders,
    currentCustomer,
    setShowAuthModal,
  } = useApp();

  const activeOrderCount = orders.filter(
    (o) =>
      o.customerPhone === currentCustomer.phone &&
      ['pending', 'confirmed', 'preparing', 'delivering'].includes(o.status)
  ).length;

  const tabs: {
    id: CustomerTab;
    label: string;
    iconName: string;
    badge?: number;
  }[] = [
    { id: 'orders', label: 'سفارشات', iconName: 'p-list.svg', badge: activeOrderCount || undefined },
    { id: 'offers', label: 'تخفیف‌ها', iconName: 'p-percent.svg' },
    { id: 'menu', label: 'خانه', iconName: 'p-home.svg' },
    { id: 'cart', label: 'سبد خرید', iconName: 'p-cart.svg', badge: cartTotalCount || undefined },
    {
      id: 'profile',
      label: currentCustomer.isLoggedIn ? 'پروفایل' : 'ورود',
      iconName: 'p-user.svg',
    },
  ];

  return (
    <nav
      aria-label="ناوبری پایین"
      className="max-w-app sh-t fixed bottom-0 left-1/2 z-[45] grid min-h-[76px] w-full -translate-x-1/2 grid-cols-5 bg-white pt-2 pb-[calc(1rem+env(safe-area-inset-bottom))]"
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              if (tab.id === 'profile' && !currentCustomer.isLoggedIn) {
                setShowAuthModal(true);
              } else {
                setActiveTab(tab.id);
              }
            }}
            className="flex flex-col items-center justify-center gap-1 focus:outline-none"
          >
            <div className="relative flex h-7 w-7 items-center justify-center">
              <ZoodexIcon
                name={tab.iconName}
                className={`h-7 w-7 transition-all ${
                  isActive ? 'to-primary-filter' : 'opacity-70'
                }`}
              />
              {tab.badge && tab.badge > 0 && (
                <span className="absolute -top-1 -left-2 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#BA1A20] px-1 text-[10px] font-bold text-white">
                  {toPersianDigits(tab.badge)}
                </span>
              )}
            </div>
            <span
              className={`text-xs sm:text-sm ${
                isActive ? 'font-medium text-[#3A4BA8]' : 'font-normal text-[#ACAAAF]'
              }`}
            >
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};
