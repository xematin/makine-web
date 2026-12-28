import React, { useState } from 'react';
import { Bell, Download, Moon, Sun, X } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { toPersianDigits } from '../../utils/persian';
import { ZoodexIcon } from '../ui/ZoodexIcon';

interface StorefrontHeaderProps {
  variant?: 'vendor' | 'explore';
}

export const StorefrontHeader: React.FC<StorefrontHeaderProps> = ({ variant = 'vendor' }) => {
  const {
    theme,
    toggleTheme,
    pwa,
    settings,
    activeLogoFile,
    currentCustomer,
    setActiveTab,
    setAppMode,
    setShowAddressSheet,
    setShowSmsDrawer,
    setShowStoreInfo,
    unreadSmsCount,
    pushToast,
  } = useApp();

  const [drawerOpen, setDrawerOpen] = useState(false);

  const selectedAddress =
    currentCustomer.addresses.find((a) => a.id === currentCustomer.selectedAddressId) ??
    currentCustomer.addresses[0];

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    pushToast({
      title: 'لینک منوی فروشگاه کپی شد',
      description: `لینک اختصاصی ${settings.name} در کلیپ‌بورد ذخیره شد.`,
      variant: 'info',
    });
  };

  /* Clean Zoodex-style Right Slide-Out Navigation Drawer */
  const renderMenuDrawer = () => {
    if (!drawerOpen) return null;
    return (
      <div
        className="fixed inset-0 z-[70] flex justify-start bg-black/45 backdrop-blur-[2px] animate-fade-in"
        onClick={() => setDrawerOpen(false)}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="flex h-full w-[300px] max-w-[85vw] flex-col bg-white p-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-2xl"
        >
          {/* Drawer Header */}
          <div className="flex items-center justify-between border-b border-[#F3F0F4] pb-3.5">
            <div className="flex items-center gap-2.5">
              <img
                src={activeLogoFile}
                alt={settings.name}
                className="h-10 w-10 object-contain"
              />
              <div>
                <div className="text-sm font-bold text-[#1B1B21]">{settings.name}</div>
                <div className="text-[11px] text-[#767680]">{settings.phone}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="بستن منو"
              className="flex h-8 w-8 items-center justify-center rounded-xl text-[#46464F] hover:bg-[#F5F6FB]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Menu Items */}
          <nav className="mt-2 flex-1 divide-y divide-[#F3F0F4]">
            {[
              {
                label: 'درباره اغذیه دهه ۶۰ مکینه',
                icon: 'info.svg',
                iconClass: 'to-primary-filter h-5 w-5',
                action: () => setShowStoreInfo(true),
              },
              {
                label: 'آدرس‌ها و انتخاب لوکیشن',
                icon: 'location-outline-primary.svg',
                iconClass: 'h-5 w-5',
                action: () => setShowAddressSheet(true),
              },
              {
                label: 'ضیافت مکینه و تخفیف‌ها',
                icon: 'prime-discount.svg',
                iconClass: 'h-5 w-5',
                action: () => setActiveTab('offers'),
              },
              {
                label: 'پیامک‌ها و اعلان‌های سفارش',
                icon: 'prime-ticket.svg',
                iconClass: 'h-5 w-5',
                badge: unreadSmsCount || undefined,
                action: () => setShowSmsDrawer(true),
              },
              {
                label: 'پنل مدیریت مغازه (ویندوز / وب)',
                icon: 'collection-active.svg',
                iconClass: 'h-5 w-5',
                action: () => setAppMode('admin'),
              },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  item.action();
                }}
                className="flex w-full items-center justify-between py-3.5 text-right text-sm font-medium text-[#1B1B21] hover:text-[#3A4BA8]"
              >
                <div className="flex items-center gap-3">
                  <ZoodexIcon name={item.icon} className={item.iconClass} />
                  <span>{item.label}</span>
                </div>
                {item.badge && item.badge > 0 ? (
                  <span className="rounded-full bg-[#BA1A20] px-2 py-0.5 text-[10px] font-bold text-white">
                    {toPersianDigits(item.badge)}
                  </span>
                ) : (
                  <ZoodexIcon name="chevron-l.svg" className="h-4 w-4 opacity-45" />
                )}
              </button>
            ))}

            {/* Light / Dark Mode Switch inside Drawer too */}
            <button
              type="button"
              onClick={toggleTheme}
              className="flex w-full items-center justify-between py-3.5 text-right text-sm font-medium text-[#1B1B21] hover:text-[#3A4BA8]"
            >
              <div className="flex items-center gap-3">
                {theme === 'dark' ? (
                  <Sun className="h-5 w-5 text-[#FBBF24]" />
                ) : (
                  <Moon className="h-5 w-5 text-[#3A4BA8]" />
                )}
                <span>{theme === 'dark' ? 'تغییر به حالت روشن (Light)' : 'تغییر به حالت تاریک (Dark)'}</span>
              </div>
              <span className="rounded-xl bg-[#F5F6FB] px-2 py-0.5 text-[11px] font-bold text-[#3A4BA8]">
                {theme === 'dark' ? 'دارک' : 'لایت'}
              </span>
            </button>

            {/* Install PWA Entry inside Drawer */}
            <button
              type="button"
              onClick={() => {
                setDrawerOpen(false);
                pwa.openInstallSheet();
              }}
              className="flex w-full items-center justify-between py-3.5 text-right text-sm font-medium text-[#1B1B21] hover:text-[#3A4BA8]"
            >
              <div className="flex items-center gap-3">
                <Download className="h-5 w-5 text-[#7A0A0D] dark:text-[#FF8E93]" />
                <span>نصب اپلیکیشن مکینه ۶۰ (PWA)</span>
              </div>
              <span
                className={`rounded-xl px-2 py-0.5 text-[10px] font-bold ${
                  pwa.isStandalone
                    ? 'bg-[#D4FFDC] text-[#002204]'
                    : 'bg-[#FFEDEB] text-[#7A0A0D]'
                }`}
              >
                {pwa.isStandalone ? 'نصب‌شده' : '۳۰٪ تخفیف'}
              </span>
            </button>
          </nav>

          <div className="border-t border-[#F3F0F4] pt-3 text-center text-xs text-[#767680]">
            {settings.workingHours}
          </div>
        </div>
      </div>
    );
  };

  /* Explore Header: Hamburger Menu right | Address pill center | Theme Toggle + Makineh Logo left */
  if (variant === 'explore') {
    return (
      <>
        <header className="sticky top-0 z-30 flex min-h-[calc(64px+env(safe-area-inset-top))] w-full items-center justify-between border-b-[0.5px] border-[#F3F0F4] bg-white px-4 pt-[env(safe-area-inset-top)]">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="منوی اصلی"
            className="flex h-9 w-9 items-center justify-center rounded-xl hover:bg-[#F5F6FB]"
          >
            <ZoodexIcon name="menu.svg" className="h-6 w-6" />
          </button>

          <button
            type="button"
            onClick={() => setShowAddressSheet(true)}
            className={`flex max-w-[220px] items-center gap-1 rounded-full px-3 py-1 text-sm font-medium transition-colors ${
              selectedAddress
                ? 'bg-[#DEE0FF] text-[#515B92]'
                : 'bg-[#FFDAD6] text-[#BA1A20]'
            }`}
          >
            <span className="truncate">
              {selectedAddress ? `${selectedAddress.label} ، ${selectedAddress.zone}` : 'انتخاب آدرس'}
            </span>
            <ZoodexIcon
              name="chevron-b.svg"
              className={`h-[18px] w-[18px] shrink-0 ${
                selectedAddress ? 'to-tint-filter' : 'to-error-filter'
              }`}
            />
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'تغییر به حالت روشن' : 'تغییر به حالت تاریک'}
              title={theme === 'dark' ? 'حالت روشن' : 'حالت تاریک'}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-[#46464F] transition-colors hover:bg-[#F5F6FB]"
            >
              {theme === 'dark' ? (
                <Sun className="h-5 w-5 text-[#FBBF24]" />
              ) : (
                <Moon className="h-5 w-5 stroke-[1.9]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowStoreInfo(true)}
              aria-label="مشخصات اغذیه دهه ۶۰ مکینه"
              className="flex h-9 w-9 items-center justify-center rounded-xl"
            >
              <img
                src={activeLogoFile}
                alt="اغذیه دهه ۶۰ مکینه"
                className="h-8 w-8 object-contain"
              />
            </button>
          </div>
        </header>
        {renderMenuDrawer()}
      </>
    );
  }

  /* Single-Storefront Vendor Header: Hamburger Menu right | Address pill center | Bell + Share + Light/Dark Toggle left */
  return (
    <>
      <header className="sticky top-0 z-30 grid min-h-[calc(64px+env(safe-area-inset-top))] w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 border-b-[0.5px] border-[#F3F0F4] bg-white px-3 pt-[env(safe-area-inset-top)] sm:px-4">
        {/* Right: Clean Hamburger Menu Icon */}
        <div className="flex items-center justify-start">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="منوی اصلی"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl hover:bg-[#F5F6FB]"
          >
            <ZoodexIcon name="menu.svg" className="h-6 w-6" />
          </button>
        </div>

        {/* Center: Clean Zoodex Address Selector Pill (fluid width — zero clash on 320px or 200% zoom) */}
        <div className="flex min-w-0 justify-center">
          <button
            type="button"
            onClick={() => setShowAddressSheet(true)}
            className={`flex max-w-full items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition-colors sm:max-w-[260px] sm:px-3 sm:text-sm ${
              selectedAddress
                ? 'bg-[#DEE0FF] text-[#515B92]'
                : 'bg-[#FFDAD6] text-[#BA1A20]'
            }`}
          >
            <span className="truncate">
              {selectedAddress ? `${selectedAddress.label} ، ${selectedAddress.zone}` : 'انتخاب آدرس'}
            </span>
            <ZoodexIcon
              name="chevron-b.svg"
              className={`h-[18px] w-[18px] shrink-0 ${
                selectedAddress ? 'to-tint-filter' : 'to-error-filter'
              }`}
            />
          </button>
        </div>

        {/* Left: Notification Bell + Share + Light/Dark Mode Toggle (replaces Heart button!) */}
        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => setShowSmsDrawer(true)}
            aria-label="اعلان‌ها و پیامک‌ها"
            className="relative flex h-8 w-8 items-center justify-center rounded-xl text-[#46464F] hover:bg-[#F5F6FB]"
          >
            <Bell className="h-5 w-5 stroke-[1.8]" />
            {unreadSmsCount > 0 && (
              <span className="absolute top-0.5 right-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#BA1A20] px-1 text-[9px] font-bold text-white">
                {toPersianDigits(unreadSmsCount)}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={handleShare}
            aria-label="اشتراک‌گذاری"
            className="flex h-8 w-8 items-center justify-center rounded-xl hover:bg-[#F5F6FB]"
          >
            <ZoodexIcon name="share.svg" className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'حالت روشن' : 'حالت تاریک'}
            title={theme === 'dark' ? 'تغییر به حالت روشن' : 'تغییر به حالت تاریک'}
            className={`flex h-8 w-8 items-center justify-center rounded-xl transition-all ${
              theme === 'dark'
                ? 'bg-[#252B3D] text-[#FBBF24] hover:bg-[#2F3750]'
                : 'text-[#46464F] hover:bg-[#F5F6FB]'
            }`}
          >
            {theme === 'dark' ? (
              <Sun className="h-[19px] w-[19px] stroke-[2]" />
            ) : (
              <Moon className="h-[19px] w-[19px] stroke-[1.9]" />
            )}
          </button>
        </div>
      </header>
      {renderMenuDrawer()}
    </>
  );
};
