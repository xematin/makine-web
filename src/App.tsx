import React from 'react';
import { AppProvider, useApp } from './store/AppContext';
import { DemoControlBar } from './components/layout/DemoControlBar';
import { StorefrontHeader } from './components/customer/StorefrontHeader';
import { StoreMenuPage } from './components/customer/StoreMenuPage';
import { CartPage } from './components/customer/CartPage';
import { CheckoutView } from './components/customer/CheckoutView';
import { OrdersAndTrackingPage } from './components/customer/OrdersAndTrackingPage';
import { OffersPage } from './components/customer/OffersPage';
import {
  AddressMapSheet,
  MobileOtpAuthModal,
  PreorderSheet,
  ProfilePage,
  SmsNotificationsDrawer,
  StoreInfoSheet,
} from './components/customer/ProfileAndModals';
import { ProductDetailModal } from './components/customer/ProductDetailModal';
import { BottomTabBar } from './components/customer/BottomTabBar';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { ToastFeed } from './components/ui/ToastFeed';
import { LogoShowcaseModal } from './components/ui/LogoShowcaseModal';
import { PwaExperience } from './components/pwa/PwaExperience';

const AppShell: React.FC = () => {
  const {
    appMode,
    showLogoShowcase,
    setShowLogoShowcase,
    activeLogoFile,
    setActiveLogoFile,
    activeTab,
    showCheckout,
    pushToast,
  } = useApp();

  if (showLogoShowcase) {
    return (
      <>
        <ToastFeed />
        <LogoShowcaseModal
          activeLogoFile={activeLogoFile}
          onSelectLogo={(file) => {
            setActiveLogoFile(file);
            pushToast({
              title: 'لوگوی انتخابی روی کل سایت اعمال شد',
              description: file,
              variant: 'success',
            });
          }}
          onClose={() => setShowLogoShowcase(false)}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen overflow-x-clip bg-[#F3F4F6]">
      <div aria-hidden="true" className="ios-status-shield" />
      {import.meta.env.DEV && <DemoControlBar />}
      <ToastFeed />
      <PwaExperience />

      {appMode === 'admin' ? (
        <AdminDashboard />
      ) : (
        /* Pure 1:1 Zoodex 720px .max-w-app centered shell from y=0 */
        <div className="max-w-app relative mx-auto min-h-screen bg-white">
          {showCheckout ? (
            <CheckoutView />
          ) : (
            <>
              {activeTab === 'menu' && <StorefrontHeader variant="vendor" />}
              {activeTab === 'offers' && <StorefrontHeader variant="explore" />}

              {activeTab === 'menu' && <StoreMenuPage />}
              {activeTab === 'offers' && <OffersPage />}
              {activeTab === 'orders' && <OrdersAndTrackingPage />}
              {activeTab === 'cart' && <CartPage />}
              {activeTab === 'profile' && <ProfilePage />}

              {/* Exact Zoodex layout: hide bottom nav on focused /cart page */}
              {activeTab !== 'cart' && <BottomTabBar />}
            </>
          )}

          {/* Global Customer Modals & Bottom Sheets */}
          <ProductDetailModal />
          <StoreInfoSheet />
          <AddressMapSheet />
          <MobileOtpAuthModal />
          <PreorderSheet />
          <SmsNotificationsDrawer />
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
