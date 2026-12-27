import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Globe,
  LayoutDashboard,
  RotateCcw,
  Sliders,
  Smartphone,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { toPersianDigits } from '../../utils/persian';
import { CustomSelect } from '../ui/CustomSelect';

/**
 * Sleek floating Demo Control Panel positioned OUTSIDE the 720px Zoodex app column on desktop
 * (in the left grey margin) and collapsible into a tiny unobtrusive pill so the 720px Zoodex UI
 * remains 100% pure from y=0 to bottom nav.
 */
export const DemoControlBar: React.FC = () => {
  const {
    appMode,
    setAppMode,
    setShowLogoShowcase,
    channel,
    setChannel,
    orders,
    customers,
    currentCustomer,
    selectDemoCustomer,
    resetDemoData,
  } = useApp();

  const [collapsed, setCollapsed] = useState(true);
  const pendingCount = orders.filter((o) => o.status === 'pending').length;

  if (appMode === 'admin') {
    return null;
  }

  return (
    <aside aria-label="کنترل‌های دمو" className="fixed top-3 left-3 z-[55]">
      {collapsed ? (
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          className="flex items-center gap-2 rounded-full border border-[#DEE0FF] bg-white/95 px-3.5 py-2 text-xs font-bold text-[#3A4BA8] shadow-md backdrop-blur-xs transition-transform hover:scale-105"
        >
          <Sliders className="h-3.5 w-3.5" />
          <span>ابزار دمو</span>
          {pendingCount > 0 && (
            <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#BA1A20] px-1 text-[10px] text-white">
              {toPersianDigits(pendingCount)}
            </span>
          )}
          <ChevronDown className="h-3.5 w-3.5" />
        </button>
      ) : (
        <div className="w-[250px] rounded-2xl border border-[#E3E6F3] bg-white/95 p-3 text-xs shadow-xl backdrop-blur-xs">
          <div className="mb-2.5 flex items-center justify-between border-b border-[#F3F0F4] pb-2">
            <div className="flex items-center gap-1.5 font-bold text-[#00105B]">
              <Sliders className="h-3.5 w-3.5 text-[#3A4BA8]" />
              <span>کنترل نمایش دمو</span>
            </div>
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              aria-label="کوچک کردن پنل دمو"
              className="rounded-lg p-1 text-[#767680] hover:bg-[#F5F6FB]"
            >
              <ChevronUp className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => setChannel('web')}
              className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 font-medium transition-colors ${
                channel === 'web'
                  ? 'bg-[#EFF2FF] font-bold text-[#3A4BA8] ring-1 ring-[#BAC3FF]'
                  : 'bg-[#F8F9FA] text-[#46464F] hover:bg-[#F5F6FB]'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5" />
                <span>سایت وب</span>
              </span>
              <span className="text-[10px] font-bold">تخفیف ۱۰٪</span>
            </button>

            <button
              type="button"
              onClick={() => setChannel('android')}
              className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 font-medium transition-colors ${
                channel === 'android'
                  ? 'bg-emerald-50 font-bold text-emerald-700 ring-1 ring-emerald-300'
                  : 'bg-[#F8F9FA] text-[#46464F] hover:bg-[#F5F6FB]'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <Smartphone className="h-3.5 w-3.5" />
                <span>اپلیکیشن اندروید</span>
              </span>
              <span className="text-[10px] font-bold">تخفیف ۳۰٪</span>
            </button>

            <button
              type="button"
              onClick={() => setAppMode('admin')}
              className="flex w-full items-center justify-between rounded-xl bg-[#FFF4D1] px-2.5 py-2 font-bold text-[#5E4200] transition-colors hover:bg-[#FFDEA7]"
            >
              <span className="flex items-center gap-1.5">
                <LayoutDashboard className="h-3.5 w-3.5" />
                <span>پنل مدیریت مغازه</span>
              </span>
              {pendingCount > 0 && (
                <span className="rounded-full bg-[#BA1A20] px-1.5 py-0.5 text-[10px] text-white">
                  {toPersianDigits(pendingCount)}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setCollapsed(true);
                setShowLogoShowcase(true);
              }}
              className="flex w-full items-center justify-between rounded-xl border border-[#E3E6F3] bg-white px-2.5 py-2 font-bold text-[#7A0A0D] transition-colors hover:bg-[#FFF5F5]"
            >
              <span>۶ مدل لوگوی SVG (لایت و دارک)</span>
            </button>
          </div>

          <div className="mt-2.5 border-t border-[#F3F0F4] pt-2.5">
            <label className="mb-1.5 flex items-center gap-1 text-[11px] font-semibold text-[#767680]">
              <UserCheck className="h-3.5 w-3.5 text-[#3A4BA8]" />
              <span>پروفایل مشتری تستی:</span>
            </label>
            <CustomSelect
              ariaLabel="پروفایل مشتری تستی"
              size="sm"
              value={currentCustomer.id}
              onChange={(val) => selectDemoCustomer(val)}
              options={customers.map((c) => ({
                value: c.id,
                label: c.name,
                badge: `${toPersianDigits(c.orderCount)} سفارش`,
              }))}
            />
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-1.5 border-t border-[#F3F0F4] pt-2">
            <a
              href="/?view=admin&page=hub"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#3A4BA8] hover:underline"
            >
              <ExternalLink className="h-3 w-3" />
              <span>پنل در تب جدید</span>
            </a>
            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] text-[#767680] hover:bg-[#F5F6FB] hover:text-[#1B1B21]"
            >
              <RotateCcw className="h-3 w-3" />
              <span>ریست</span>
            </button>
          </div>
        </div>
      )}
    </aside>
  );
};
