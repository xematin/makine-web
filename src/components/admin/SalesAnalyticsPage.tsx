import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Award,
  Download,
  FileSpreadsheet,
  FileText,
  Flame,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { useApp } from '../../store/AppContext';
import {
  DAILY_SALES_HISTORY,
  HOURLY_PEAK_HISTORY,
  MONTHLY_SALES_HISTORY,
} from '../../data/seedData';
import { formatToman, toPersianDigits } from '../../utils/persian';
import {
  exportFinancialCsv,
  exportFinancialExcel,
  exportFinancialPdfReport,
} from '../../utils/reportExports';
import { ZoodexIcon } from '../ui/ZoodexIcon';

type DateRange = 'today' | '7d' | '30d';
type ChannelFilter = 'all' | 'android' | 'web';

const CHANNEL_COLORS = ['#059669', '#3A4BA8'];

export const SalesAnalyticsPage: React.FC = () => {
  const { settings, orders, products, categories, discountRules, pushToast } = useApp();
  const [range, setRange] = useState<DateRange>('7d');
  const [channelFilter, setChannelFilter] = useState<ChannelFilter>('all');

  const filteredLiveOrders = useMemo(() => {
    return orders.filter((o) => {
      if (channelFilter !== 'all' && o.channel !== channelFilter) return false;
      return true;
    });
  }, [orders, channelFilter]);

  // Combine live orders with realistic range multiplier so switching Today / 7d / 30d updates EVERY chart & KPI meaningfully!
  const summary = useMemo(() => {
    const valid = filteredLiveOrders.filter((o) => o.status !== 'rejected');
    const rejectedCount = filteredLiveOrders.filter((o) => o.status === 'rejected').length;
    const liveSales = valid.reduce((s, o) => s + o.finalTotal, 0);
    const liveProfit = valid.reduce((s, o) => s + o.estimatedProfit, 0);
    const liveCost = valid.reduce((s, o) => s + o.totalCost, 0);
    const liveDiscounts = valid.reduce(
      (s, o) => s + o.ruleDiscountTotal + o.itemDiscountTotal,
      0
    );
    const liveDeliveryFees = valid.reduce((s, o) => s + o.deliveryFee, 0);
    const androidLive = valid.filter((o) => o.channel === 'android').length;
    const webLive = valid.filter((o) => o.channel === 'web').length;

    if (range === 'today') {
      const marginPct = liveSales > 0 ? Math.round((liveProfit / liveSales) * 100) : 0;
      const avgBasket = valid.length > 0 ? Math.round(liveSales / valid.length) : 0;
      const completionRate =
        filteredLiveOrders.length > 0
          ? Math.round((valid.length / filteredLiveOrders.length) * 100)
          : 100;
      return {
        sales: liveSales,
        profit: liveProfit,
        cost: liveCost,
        discounts: liveDiscounts,
        deliveryFees: liveDeliveryFees,
        orderCount: valid.length,
        rejectedCount,
        avgBasket,
        marginPct,
        completionRate,
        androidCount: androidLive,
        webCount: webLive,
        growthSales: '+۱۴٪',
        growthProfit: '+۱۱٪',
      };
    }

    const hist = range === '7d' ? DAILY_SALES_HISTORY.slice(0, -1) : MONTHLY_SALES_HISTORY;
    const chFactor = channelFilter === 'android' ? 0.68 : channelFilter === 'web' ? 0.32 : 1;
    const histSales = Math.round(hist.reduce((s, d) => s + d.sales, 0) * chFactor) + liveSales;
    const histProfit = Math.round(hist.reduce((s, d) => s + d.profit, 0) * chFactor) + liveProfit;
    const histCost = Math.round(hist.reduce((s, d) => s + d.cost, 0) * chFactor) + liveCost;
    const histDiscounts =
      Math.round(hist.reduce((s, d) => s + d.discounts, 0) * chFactor) + liveDiscounts;
    const histOrders = Math.round(hist.reduce((s, d) => s + d.orders, 0) * chFactor) + valid.length;
    const marginPct = histSales > 0 ? Math.round((histProfit / histSales) * 100) : 0;
    const avgBasket = histOrders > 0 ? Math.round(histSales / histOrders) : 0;
    const androidCount =
      channelFilter === 'web'
        ? 0
        : channelFilter === 'android'
        ? histOrders
        : Math.round(histOrders * 0.68);
    const webCount = Math.max(0, histOrders - androidCount);

    return {
      sales: histSales,
      profit: histProfit,
      cost: histCost,
      discounts: histDiscounts,
      deliveryFees: Math.round(histOrders * 36000) + liveDeliveryFees,
      orderCount: histOrders,
      rejectedCount: rejectedCount + (range === '7d' ? 2 : 7),
      avgBasket,
      marginPct,
      completionRate: range === '7d' ? 98 : 97,
      androidCount,
      webCount,
      growthSales: range === '7d' ? '+۲۲٪' : '+۳۱٪',
      growthProfit: range === '7d' ? '+۱۹٪' : '+۲۷٪',
    };
  }, [filteredLiveOrders, range, channelFilter]);

  const trendChartData = useMemo(() => {
    const chFactor = channelFilter === 'android' ? 0.68 : channelFilter === 'web' ? 0.32 : 1;
    if (range === '30d') {
      return MONTHLY_SALES_HISTORY.map((row) => ({
        label: row.day,
        sales: Math.round((row.sales * chFactor) / 1000),
        cost: Math.round((row.cost * chFactor) / 1000),
        profit: Math.round((row.profit * chFactor) / 1000),
      }));
    }
    const valid = filteredLiveOrders.filter((o) => o.status !== 'rejected');
    const todaySales = valid.reduce((s, o) => s + o.finalTotal, 0);
    const todayProfit = valid.reduce((s, o) => s + o.estimatedProfit, 0);
    const todayCost = valid.reduce((s, o) => s + o.totalCost, 0);

    return DAILY_SALES_HISTORY.map((row, idx) =>
      idx === DAILY_SALES_HISTORY.length - 1
        ? {
            label: row.day,
            sales: Math.round(todaySales / 1000),
            cost: Math.round(todayCost / 1000),
            profit: Math.round(todayProfit / 1000),
          }
        : {
            label: row.day,
            sales: Math.round((row.sales * chFactor) / 1000),
            cost: Math.round((row.cost * chFactor) / 1000),
            profit: Math.round((row.profit * chFactor) / 1000),
          }
    );
  }, [range, channelFilter, filteredLiveOrders]);

  const channelPieData = useMemo(() => {
    const total = summary.androidCount + summary.webCount || 1;
    return [
      {
        name: 'اپلیکیشن اندروید',
        value: summary.androidCount,
        pct: Math.round((summary.androidCount / total) * 100),
      },
      {
        name: 'وب‌سایت آنلاین',
        value: summary.webCount,
        pct: Math.round((summary.webCount / total) * 100),
      },
    ];
  }, [summary.androidCount, summary.webCount]);

  // Category revenue share combining live orders + historical baseline
  const categoryBreakdown = useMemo(() => {
    const mult = range === 'today' ? 1 : range === '7d' ? 8 : 30;
    const raw = categories.map((c, idx) => {
      const liveCatSales = filteredLiveOrders
        .filter((o) => o.status !== 'rejected')
        .reduce(
          (sum, o) =>
            sum +
            o.items
              .filter((i) => i.categoryId === c.id)
              .reduce((s, i) => s + i.unitPrice * i.quantity, 0),
          0
        );
      const baseline = [620000, 1450000, 410000, 980000, 480000, 220000][idx % 6] * (mult === 1 ? 0 : mult * 0.45);
      const revenue = Math.round(liveCatSales + baseline);
      return { id: c.id, name: c.name, revenue };
    });
    const total = raw.reduce((s, r) => s + r.revenue, 0) || 1;
    return raw
      .map((r) => ({ ...r, pct: Math.round((r.revenue / total) * 100) }))
      .sort((a, b) => b.revenue - a.revenue);
  }, [categories, filteredLiveOrders, range]);

  // Top-selling products leaderboard
  const topFoods = useMemo(() => {
    const mult = range === 'today' ? 1 : range === '7d' ? 12 : 44;
    return products
      .map((p, idx) => {
        const liveQty = filteredLiveOrders
          .filter((o) => o.status !== 'rejected')
          .reduce(
            (s, o) => s + o.items.filter((i) => i.productId === p.id).reduce((q, i) => q + i.quantity, 0),
            0
          );
        const qty = liveQty + (range === 'today' ? 0 : Math.max(2, Math.round((12 - idx) * (mult / 10))));
        const revenue = qty * p.price;
        const profit = qty * Math.max(0, p.price - p.costPrice);
        const margin = p.price > 0 ? Math.round(((p.price - p.costPrice) / p.price) * 100) : 0;
        return { ...p, qty, revenue, profit, margin };
      })
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 6);
  }, [products, filteredLiveOrders, range]);

  // Payment methods breakdown
  const paymentBreakdown = useMemo(() => {
    const valid = filteredLiveOrders.filter((o) => o.status !== 'rejected');
    const onlineLive = valid.filter((o) => o.paymentMethod === 'online').length;
    const walletLive = valid.filter((o) => o.paymentMethod === 'wallet').length;
    const codLive = valid.filter((o) => o.paymentMethod === 'cash').length;
    const online = onlineLive + (range === 'today' ? 0 : range === '7d' ? 88 : 340);
    const wallet = walletLive + (range === 'today' ? 0 : range === '7d' ? 19 : 74);
    const cod = codLive + (range === 'today' ? 0 : range === '7d' ? 13 : 51);
    const total = online + wallet + cod || 1;
    return [
      { label: 'پرداخت آنلاین (درگاه بانکی)', count: online, pct: Math.round((online / total) * 100), color: '#3A4BA8' },
      { label: 'کیف پول باشگاه مشتریان', count: wallet, pct: Math.round((wallet / total) * 100), color: '#7A0A0D' },
      { label: 'پرداخت در محل (کارت‌خوان پیک)', count: cod, pct: Math.round((cod / total) * 100), color: '#059669' },
    ];
  }, [filteredLiveOrders, range]);

  const buildReportPayload = () => ({
    store: settings,
    rangeLabel: range === 'today' ? 'امروز' : range === '7d' ? '۷ روز اخیر' : '۳۰ روز اخیر',
    channelLabel:
      channelFilter === 'android'
        ? 'اپلیکیشن اندروید'
        : channelFilter === 'web'
        ? 'وب‌سایت آنلاین'
        : 'همه کانال‌ها',
    summary: {
      sales: summary.sales,
      cost: summary.cost,
      profit: summary.profit,
      discounts: summary.discounts,
      deliveryFees: summary.deliveryFees,
      orderCount: summary.orderCount,
      rejectedCount: summary.rejectedCount,
      avgBasket: summary.avgBasket,
      marginPct: summary.marginPct,
      completionRate: summary.completionRate,
      androidPct: channelPieData[0]?.pct ?? 0,
    },
    categories: categoryBreakdown.map((c) => ({
      name: c.name,
      revenue: c.revenue,
      pct: c.pct,
    })),
    topFoods: topFoods.map((f) => ({
      name: f.name,
      qty: f.qty,
      revenue: f.revenue,
      profit: f.profit,
      margin: f.margin,
    })),
    orders: filteredLiveOrders,
  });

  const handleExportExcel = () => {
    exportFinancialExcel(buildReportPayload());
    pushToast({
      title: 'فایل اکسل کامل (.xls) دانلود شد',
      description: 'شامل خلاصه مالی، جدول پرفروش‌ترین غذاها و ریز سفارش‌ها با فرمت فارسی',
      variant: 'success',
    });
  };

  const handleExportCsv = () => {
    exportFinancialCsv(filteredLiveOrders, range);
    pushToast({ title: 'فایل CSV استاندارد (UTF-8) دانلود شد', variant: 'success' });
  };

  const handleExportPdf = () => {
    const ok = exportFinancialPdfReport(buildReportPayload());
    pushToast({
      title: ok ? 'گزارش مالی A4 آماده چاپ / ذخیره PDF شد' : 'امکان باز کردن پنجره PDF نبود',
      description: ok ? 'در پنجره بازشده گزینه Save as PDF یا پرینتر را انتخاب کنید.' : undefined,
      variant: ok ? 'info' : 'warning',
    });
  };

  return (
    <div className="space-y-5">
      {/* Executive Luxurious Header Card with Range & Channel Filters */}
      <section className="vip-crimson-card relative overflow-hidden rounded-3xl p-4 text-white sm:p-5">
        <ZoodexIcon
          name="faded-ovals.svg"
          className="to-white-filter pointer-events-none absolute right-0 bottom-0 w-80 opacity-20 sm:w-[420px]"
        />

        <div className="relative z-10 space-y-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-lg bg-[#FAF3D3] px-2.5 py-0.5 text-[10px] font-black text-[#7A0A0D]">
                  <Award className="h-3 w-3" />
                  گزارش مالی هوشمند
                </span>
                <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium text-[#FAF3D3]">
                  حاشیه سود خالص: {toPersianDigits(summary.marginPct)}٪
                </span>
              </div>
              <h2 className="mt-2 text-lg font-extrabold sm:text-xl">
                تحلیل جامع فروش، سودآوری و رفتار مشتریان
              </h2>
              <p className="mt-0.5 text-xs text-white/80">
                داده لحظه‌ای صندوق + مقایسه سودآوری کانال اندروید، وب‌سایت، ساعات اوج و پرفروش‌ترین
                غذاها
              </p>
            </div>

            {/* Action Buttons: Excel (.xls), CSV, and Clean A4 PDF Statement */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportExcel}
                className="inline-flex h-10 items-center gap-1.5 rounded-2xl bg-white px-3.5 text-xs font-bold text-[#7A0A0D] transition-colors hover:bg-[#FAF3D3]"
              >
                <FileSpreadsheet className="h-4 w-4" />
                <span>خروجی اکسل (Excel)</span>
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex h-10 items-center gap-1.5 rounded-2xl bg-white/15 px-3 text-xs font-bold text-white backdrop-blur-xs hover:bg-white/25"
              >
                <Download className="h-4 w-4" />
                <span>CSV</span>
              </button>
              <button
                type="button"
                onClick={handleExportPdf}
                className="inline-flex h-10 items-center gap-1.5 rounded-2xl bg-[#FAF3D3] px-3.5 text-xs font-bold text-[#7A0A0D] transition-colors hover:bg-white"
              >
                <FileText className="h-4 w-4" />
                <span>خروجی PDF / چاپ A4</span>
              </button>
            </div>
          </div>

          {/* Interactive Filters Row */}
          <div className="flex flex-col gap-2.5 rounded-2xl bg-white/15 p-2 backdrop-blur-xs sm:flex-row sm:items-center sm:justify-between">
            <div className="grid grid-cols-3 gap-1 sm:flex">
              {(
                [
                  { id: 'today', label: 'امروز' },
                  { id: '7d', label: '۷ روز اخیر' },
                  { id: '30d', label: '۳۰ روز اخیر' },
                ] as const
              ).map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRange(r.id)}
                  className={`h-9 rounded-xl px-3.5 text-xs font-bold transition-colors ${
                    range === r.id
                      ? 'bg-white text-[#7A0A0D] shadow-xs'
                      : 'text-white/90 hover:bg-white/15'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-1 sm:flex">
              {(
                [
                  { id: 'all', label: 'همه کانال‌ها' },
                  { id: 'android', label: 'اپ اندروید' },
                  { id: 'web', label: 'وب‌سایت' },
                ] as const
              ).map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setChannelFilter(ch.id)}
                  className={`h-9 rounded-xl px-3 text-[11px] font-semibold transition-colors ${
                    channelFilter === ch.id
                      ? 'bg-[#00105B] text-white'
                      : 'bg-white/10 text-white/90 hover:bg-white/20'
                  }`}
                >
                  {ch.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6 Rich Executive KPI Cards */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <div className="rounded-2xl border border-[#E3E6F3] bg-white p-4 shadow-[0_2px_10px_rgba(0,16,91,0.03)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#767680]">فروش ناخالص</span>
            <span className="inline-flex items-center gap-0.5 rounded-full bg-[#D4FFDC] px-2 py-0.5 text-[10px] font-bold text-[#002204]">
              <TrendingUp className="h-3 w-3" />
              {summary.growthSales}
            </span>
          </div>
          <div className="mt-2.5 text-base font-extrabold text-[#1B1B21] sm:text-lg">
            {formatToman(summary.sales)}
          </div>
          <div className="mt-1 text-[11px] text-[#767680]">
            بهای مواد اولیه: {formatToman(summary.cost)}
          </div>
        </div>

        <div className="rounded-2xl border border-[#A6F4C5] bg-gradient-to-br from-[#F4FFF7] to-white p-4 shadow-[0_2px_10px_rgba(6,118,71,0.05)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#067647]">سود خالص تخمینی</span>
            <span className="rounded-full bg-[#067647] px-2 py-0.5 text-[10px] font-bold text-white">
              {summary.growthProfit}
            </span>
          </div>
          <div className="mt-2.5 text-base font-extrabold text-[#067647] sm:text-lg">
            {formatToman(summary.profit)}
          </div>
          <div className="mt-1 text-[11px] font-medium text-[#027A48]">
            حاشیه سود: {toPersianDigits(summary.marginPct)}٪ پس از کسر تخفیف و مواد
          </div>
        </div>

        <div className="rounded-2xl border border-[#E3E6F3] bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#767680]">تعداد سفارش و تکمیل</span>
            <ZoodexIcon name="p-list.svg" className="to-primary-filter h-4 w-4" />
          </div>
          <div className="mt-2.5 text-base font-extrabold text-[#1B1B21] sm:text-lg">
            {toPersianDigits(summary.orderCount)} سفارش
          </div>
          <div className="mt-1 text-[11px] text-[#767680]">
            نرخ تکمیل: <strong className="text-[#067647]">{toPersianDigits(summary.completionRate)}٪</strong> • لغو:{' '}
            {toPersianDigits(summary.rejectedCount)}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E3E6F3] bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#767680]">میانگین ارزش هر سبد</span>
            <ZoodexIcon name="p-cart.svg" className="to-primary-filter h-4 w-4" />
          </div>
          <div className="mt-2.5 text-base font-extrabold text-[#00105B] sm:text-lg">
            {formatToman(summary.avgBasket)}
          </div>
          <div className="mt-1 text-[11px] text-[#767680]">به ازای هر فاکتور موفق</div>
        </div>

        <div className="rounded-2xl border border-[#FFDAD6] bg-gradient-to-br from-[#FFF7F6] to-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#7A0A0D]">جمع تخفیف‌های اعطاشده</span>
            <ZoodexIcon name="prime-discount.svg" className="h-5 w-5" />
          </div>
          <div className="mt-2.5 text-base font-extrabold text-[#BA1A20] sm:text-lg">
            {formatToman(summary.discounts)}
          </div>
          <div className="mt-1 text-[11px] text-[#7A0A0D]/80">
            سهم از فروش:{' '}
            {toPersianDigits(
              summary.sales > 0 ? Math.round((summary.discounts / (summary.sales + summary.discounts)) * 100) : 0
            )}
            ٪ (افزایش وفاداری)
          </div>
        </div>

        <div className="rounded-2xl border border-[#E3E6F3] bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#767680]">درآمد ارسال و پیک</span>
            <Wallet className="h-4 w-4 text-[#3A4BA8]" />
          </div>
          <div className="mt-2.5 text-base font-extrabold text-[#1B1B21] sm:text-lg">
            {formatToman(summary.deliveryFees)}
          </div>
          <div className="mt-1 text-[11px] text-[#767680]">
            سهم اپ اندروید: <strong className="text-[#059669]">{toPersianDigits(channelPieData[0].pct)}٪</strong>
          </div>
        </div>
      </section>

      {/* Chart Row 1: Sales vs Cost vs Profit Area Chart + Channel & Payment Breakdown */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E3E6F3] bg-white p-4 lg:col-span-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#1B1B21]">
                نمودار روند فروش ناخالص، بهای تمام‌شده و سود خالص
              </h3>
              <p className="text-[11px] text-[#767680]">
                مقادیر به هزار تومان — مقایسه دقیق سودآوری در بازه انتخابی
              </p>
            </div>
            <span className="rounded-full bg-[#EFF2FF] px-2.5 py-1 text-[11px] font-bold text-[#3A4BA8]">
              {range === 'today' ? 'نمای روزانه' : range === '7d' ? 'روند هفتگی' : 'روند ماهانه'}
            </span>
          </div>

          <div className="h-64 w-full sm:h-72" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendChartData} margin={{ top: 10, right: 8, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3A4BA8" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#3A4BA8" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="gradProfit" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7A0A0D" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#7A0A0D" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFF1F8" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#46464F' }} />
                <YAxis tick={{ fontSize: 10, fill: '#767680' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 16,
                    border: '1px solid #DCE1F6',
                    fontFamily: 'IRANSansXFaNum',
                    fontSize: 12,
                  }}
                  formatter={(val: number, name: string) => [
                    `${toPersianDigits(val.toLocaleString('en-US'))} هزار تومان`,
                    name === 'sales'
                      ? 'فروش کل'
                      : name === 'profit'
                      ? 'سود خالص'
                      : 'بهای مواد',
                  ]}
                />
                <Legend
                  formatter={(v) =>
                    v === 'sales' ? 'فروش کل' : v === 'profit' ? 'سود خالص' : 'بهای مواد'
                  }
                />
                <Area
                  type="monotone"
                  dataKey="sales"
                  stroke="#3A4BA8"
                  strokeWidth={2.5}
                  fill="url(#gradSales)"
                />
                <Area
                  type="monotone"
                  dataKey="cost"
                  stroke="#94A3B8"
                  strokeWidth={1.8}
                  strokeDasharray="4 4"
                  fill="none"
                />
                <Area
                  type="monotone"
                  dataKey="profit"
                  stroke="#7A0A0D"
                  strokeWidth={2.5}
                  fill="url(#gradProfit)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Channel Donut + Payment Methods */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E3E6F3] bg-white p-4 lg:col-span-4">
          <div>
            <h3 className="text-sm font-bold text-[#1B1B21]">تفکیک کانال سفارش (اندروید vs وب)</h3>
            <div className="mt-2 h-44 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={channelPieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={44}
                    outerRadius={68}
                    paddingAngle={4}
                  >
                    {channelPieData.map((_, i) => (
                      <Cell key={i} fill={CHANNEL_COLORS[i % CHANNEL_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: number, name: string) => [
                      `${toPersianDigits(val)} سفارش`,
                      name,
                    ]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2 text-center text-xs">
              <div className="rounded-xl bg-[#ECFDF3] p-2">
                <div className="text-[10px] font-semibold text-[#027A48]">اپ اندروید (۳۰٪)</div>
                <div className="mt-0.5 font-extrabold text-[#027A48]">
                  {toPersianDigits(channelPieData[0].pct)}٪ ({toPersianDigits(channelPieData[0].value)})
                </div>
              </div>
              <div className="rounded-xl bg-[#EFF2FF] p-2">
                <div className="text-[10px] font-semibold text-[#3A4BA8]">وب‌سایت (۱۰٪)</div>
                <div className="mt-0.5 font-extrabold text-[#00105B]">
                  {toPersianDigits(channelPieData[1].pct)}٪ ({toPersianDigits(channelPieData[1].value)})
                </div>
              </div>
            </div>
          </div>

          {/* Payment Breakdown */}
          <div className="space-y-2 border-t border-[#F3F0F4] pt-3">
            <div className="text-xs font-bold text-[#1B1B21]">تفکیک روش‌های پرداخت</div>
            {paymentBreakdown.map((pm) => (
              <div key={pm.label} className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-[#46464F]">{pm.label}</span>
                  <span className="font-bold text-[#1B1B21]">{toPersianDigits(pm.pct)}٪</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[#F5F6FB]">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${pm.pct}%`, backgroundColor: pm.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Chart Row 2: Hourly Rush Peak Chart + Category Revenue Breakdown */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E3E6F3] bg-white p-4 lg:col-span-6">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#1B1B21]">ساعات اوج سفارش (مدیریت شیفت)</h3>
              <p className="text-[11px] text-[#767680]">
                پیک سفارش‌ها بین ساعت ۲۰ تا ۲۲ شب — مناسب برنامه‌ریزی پیک و آشپزخانه
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FFEDEB] px-2.5 py-1 text-[10px] font-bold text-[#BA1A20]">
              <Flame className="h-3.5 w-3.5" />
              اوج: ۲۰ تا ۲۱
            </span>
          </div>

          <div className="h-56 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={HOURLY_PEAK_HISTORY} margin={{ top: 8, right: 6, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFF1F8" />
                <XAxis dataKey="hour" tick={{ fontSize: 10, fill: '#46464F' }} />
                <YAxis tick={{ fontSize: 10, fill: '#767680' }} />
                <Tooltip
                  formatter={(val: number) => [`${toPersianDigits(val)} سفارش`, 'تعداد سفارش']}
                />
                <Bar dataKey="orders" radius={[8, 8, 0, 0]}>
                  {HOURLY_PEAK_HISTORY.map((entry, idx) => (
                    <Cell
                      key={idx}
                      fill={entry.orders >= 24 ? '#7A0A0D' : '#3A4BA8'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E3E6F3] bg-white p-4 lg:col-span-6">
          <h3 className="text-sm font-bold text-[#1B1B21]">سهم فروش بر اساس دسته‌بندی منو</h3>
          <p className="mb-3 text-[11px] text-[#767680]">
            مقایسه میزان فروش هر دسته برای بهینه‌سازی منو و تخفیف‌ها
          </p>
          <div className="space-y-3">
            {categoryBreakdown.map((cat, idx) => (
              <div key={cat.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#1B1B21]">
                    {toPersianDigits(idx + 1)}. {cat.name}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#00105B]">{formatToman(cat.revenue)}</span>
                    <span className="rounded-md bg-[#EFF2FF] px-1.5 py-0.5 text-[10px] font-bold text-[#3A4BA8]">
                      {toPersianDigits(cat.pct)}٪
                    </span>
                  </div>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-[#F5F6FB]">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.max(4, cat.pct)}%`,
                      background:
                        idx === 0
                          ? 'linear-gradient(90deg,#7A0A0D,#BA1A20)'
                          : idx === 1
                          ? '#3A4BA8'
                          : '#6E7BC8',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Row 3: Top-Selling Foods Leaderboard + Discount Engine ROI */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E3E6F3] bg-white p-4 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#1B1B21]">پرفروش‌ترین و سودآورترین غذاها</h3>
            <span className="text-[11px] text-[#767680]">رتبه‌بندی بر اساس درآمد کل</span>
          </div>

          <div className="divide-y divide-[#F3F0F4]">
            {topFoods.map((item, idx) => (
              <div key={item.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[11px] font-extrabold ${
                      idx === 0
                        ? 'bg-[#7A0A0D] text-[#FAF3D3]'
                        : idx === 1
                        ? 'bg-[#00105B] text-white'
                        : 'bg-[#F5F6FB] text-[#46464F]'
                    }`}
                  >
                    {toPersianDigits(idx + 1)}
                  </span>
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-11 w-11 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold text-[#1B1B21]">{item.name}</div>
                    <div className="mt-0.5 text-[11px] text-[#767680]">
                      {toPersianDigits(item.qty)} عدد فروش • حاشیه سود{' '}
                      <strong className="text-[#067647]">{toPersianDigits(item.margin)}٪</strong>
                    </div>
                  </div>
                </div>

                <div className="shrink-0 text-left">
                  <div className="text-xs font-extrabold text-[#1B1B21]">
                    {formatToman(item.revenue)}
                  </div>
                  <div className="text-[10px] font-semibold text-[#067647]">
                    سود: {formatToman(item.profit)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Discount Rules Impact */}
        <div className="rounded-2xl border border-[#E3E6F3] bg-white p-4 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#1B1B21]">عملکرد قوانین تخفیف</h3>
            <span className="rounded-full bg-[#D4FFDC] px-2 py-0.5 text-[10px] font-bold text-[#002204]">
              {toPersianDigits(discountRules.filter((r) => r.enabled).length)} قانون فعال
            </span>
          </div>

          <div className="space-y-2.5">
            {discountRules.slice(0, 5).map((rule, idx) => {
              const uses = Math.max(1, (range === 'today' ? 1 : range === '7d' ? 14 : 52) - idx * 2);
              const totalGiven =
                rule.discountType === 'fixed' ? uses * rule.value : uses * Math.round(rule.value * 4500);
              return (
                <div
                  key={rule.id}
                  className="flex items-center justify-between gap-2 rounded-2xl bg-[#F5F6FB] p-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="truncate font-bold text-[#1B1B21]">{rule.title}</div>
                    <div className="mt-0.5 text-[10px] text-[#767680]">
                      {toPersianDigits(uses)} بار استفاده • وضعیت:{' '}
                      <strong className={rule.enabled ? 'text-[#067647]' : 'text-[#BA1A20]'}>
                        {rule.enabled ? 'فعال' : 'متوقف'}
                      </strong>
                    </div>
                  </div>
                  <div className="shrink-0 text-left">
                    <div className="text-xs font-extrabold text-[#BA1A20]">
                      {formatToman(totalGiven)}
                    </div>
                    <div className="text-[10px] text-[#767680]">جمع تخفیف</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
