import { Order, StoreSettings } from '../types';
import {
  formatShortShamsiDate,
  formatTimePersian,
  formatToman,
  toPersianDigits,
} from './persian';
import { printHtmlViaIframe } from './posHardware';

export interface FinancialReportPayload {
  store: StoreSettings;
  rangeLabel: string;
  channelLabel: string;
  summary: {
    sales: number;
    cost: number;
    profit: number;
    discounts: number;
    deliveryFees: number;
    orderCount: number;
    rejectedCount: number;
    avgBasket: number;
    marginPct: number;
    completionRate: number;
    androidPct: number;
  };
  categories: { name: string; revenue: number; pct: number }[];
  topFoods: { name: string; qty: number; revenue: number; profit: number; margin: number }[];
  orders: Order[];
}

function escapeHtml(val: string | number): string {
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeCsvCell(val: string | number): string {
  const s = String(val ?? '');
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

const STATUS_FA: Record<string, string> = {
  pending: 'منتظر تأیید',
  confirmed: 'تأییدشده',
  preparing: 'در حال پخت',
  delivering: 'در مسیر پیک',
  delivered: 'تحویل‌شده',
  rejected: 'لغوشده',
};

const PAYMENT_FA: Record<string, string> = {
  online: 'پرداخت آنلاین',
  wallet: 'کیف پول',
  cash: 'پرداخت در محل',
};

/**
 * Exports a native RTL Microsoft Excel (.xls) Financial Workbook with clean Persian styling,
 * KPI summary block, Top-Selling Foods table, and Full Orders Ledger (zero encoding issues in Excel!).
 */
export function exportFinancialExcel(payload: FinancialReportPayload): void {
  const { store, rangeLabel, channelLabel, summary, topFoods, orders } = payload;
  const nowDate = formatShortShamsiDate(new Date().toISOString());

  const orderRowsHtml = orders
    .map((o) => {
      const itemsText = o.items.map((i) => `${i.quantity}x ${i.name}`).join(' | ');
      return `
        <tr>
          <td>${escapeHtml(o.orderNumber)}</td>
          <td>${escapeHtml(formatShortShamsiDate(o.createdAt))} ${escapeHtml(formatTimePersian(o.createdAt))}</td>
          <td>${escapeHtml(o.customerName)}</td>
          <td style="mso-number-format:'\\@';">${escapeHtml(o.customerPhone)}</td>
          <td>${o.channel === 'android' ? 'اپ اندروید' : 'وب‌سایت'}</td>
          <td>${o.deliveryMode === 'pickup' ? 'حضوری' : 'پیک'}</td>
          <td>${escapeHtml(PAYMENT_FA[o.paymentMethod] ?? o.paymentMethod)}</td>
          <td>${escapeHtml(STATUS_FA[o.status] ?? o.status)}</td>
          <td>${escapeHtml(itemsText)}</td>
          <td style="mso-number-format:'#,##0';">${o.itemDiscountTotal + o.ruleDiscountTotal}</td>
          <td style="mso-number-format:'#,##0';">${o.deliveryFee}</td>
          <td style="mso-number-format:'#,##0'; font-weight:bold;">${o.finalTotal}</td>
          <td style="mso-number-format:'#,##0';">${o.totalCost}</td>
          <td style="mso-number-format:'#,##0'; font-weight:bold; color:#067647;">${o.estimatedProfit}</td>
        </tr>
      `;
    })
    .join('');

  const topFoodRowsHtml = topFoods
    .map(
      (f, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td colspan="4">${escapeHtml(f.name)}</td>
        <td style="mso-number-format:'#,##0';">${f.qty}</td>
        <td style="mso-number-format:'#,##0';">${f.revenue}</td>
        <td style="mso-number-format:'#,##0'; color:#067647;">${f.profit}</td>
        <td>${f.margin}%</td>
      </tr>
    `
    )
    .join('');

  const excelHtml = `
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40" dir="rtl">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
  <style>
    body { font-family: Tahoma, Arial, sans-serif; direction: rtl; }
    table { border-collapse: collapse; margin-bottom: 20px; width: 100%; }
    th, td { border: 1px solid #d1d5db; padding: 6px 10px; text-align: right; font-size: 12px; }
    .title { background: #7A0A0D; color: #FAF3D3; font-size: 15px; font-weight: bold; text-align: center; }
    .subhead { background: #00105B; color: #ffffff; font-weight: bold; }
    .kpi-label { background: #F5F6FB; font-weight: bold; color: #1B1B21; }
  </style>
</head>
<body>
  <table>
    <tr><th colspan="6" class="title">گزارش جامع فروش و سود — ${escapeHtml(store.name)} (${escapeHtml(rangeLabel)} • ${escapeHtml(channelLabel)}) — تاریخ: ${escapeHtml(nowDate)}</th></tr>
    <tr>
      <td class="kpi-label">فروش ناخالص (تومان)</td>
      <td style="mso-number-format:'#,##0'; font-weight:bold;">${summary.sales}</td>
      <td class="kpi-label">سود خالص تخمینی (تومان)</td>
      <td style="mso-number-format:'#,##0'; font-weight:bold; color:#067647;">${summary.profit}</td>
      <td class="kpi-label">حاشیه سود</td>
      <td>${summary.marginPct}%</td>
    </tr>
    <tr>
      <td class="kpi-label">تعداد سفارش موفق</td>
      <td style="mso-number-format:'#,##0';">${summary.orderCount}</td>
      <td class="kpi-label">میانگین سبد (تومان)</td>
      <td style="mso-number-format:'#,##0';">${summary.avgBasket}</td>
      <td class="kpi-label">جمع تخفیف‌ها (تومان)</td>
      <td style="mso-number-format:'#,##0'; color:#BA1A20;">${summary.discounts}</td>
    </tr>
  </table>

  <table>
    <tr><th colspan="9" class="subhead">پرفروش‌ترین غذاها در بازه انتخابی</th></tr>
    <tr class="kpi-label">
      <th>رتبه</th>
      <th colspan="4">نام غذا</th>
      <th>تعداد فروش</th>
      <th>درآمد (تومان)</th>
      <th>سود خالص (تومان)</th>
      <th>حاشیه سود</th>
    </tr>
    ${topFoodRowsHtml}
  </table>

  <table>
    <tr><th colspan="14" class="subhead">دفتر کل جزئیات سفارش‌ها</th></tr>
    <tr class="kpi-label">
      <th>شماره سفارش</th>
      <th>تاریخ و ساعت</th>
      <th>نام مشتری</th>
      <th>شماره تماس</th>
      <th>کانال</th>
      <th>تحویل</th>
      <th>روش پرداخت</th>
      <th>وضعیت</th>
      <th>اقلام سفارش</th>
      <th>تخفیف کل</th>
      <th>هزینه پیک</th>
      <th>مبلغ نهایی</th>
      <th>بهای تمام‌شده</th>
      <th>سود خالص</th>
    </tr>
    ${orderRowsHtml}
  </table>
</body>
</html>`;

  const blob = new Blob(['\uFEFF' + excelHtml], {
    type: 'application/vnd.ms-excel;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `makineh-sales-report-${Date.now()}.xls`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Exports RFC-4180 properly quoted UTF-8 BOM CSV for external accounting tools.
 */
export function exportFinancialCsv(orders: Order[], rangeKey: string): void {
  const headers = [
    'شماره سفارش',
    'تاریخ',
    'ساعت',
    'مشتری',
    'موبایل',
    'کانال',
    'روش پرداخت',
    'وضعیت',
    'اقلام',
    'تخفیف کل',
    'هزینه پیک',
    'مبلغ نهایی',
    'بهای تمام‌شده',
    'سود خالص',
  ];

  const rows = orders.map((o) => [
    o.orderNumber,
    formatShortShamsiDate(o.createdAt),
    formatTimePersian(o.createdAt),
    o.customerName,
    o.customerPhone,
    o.channel === 'android' ? 'اپ اندروید' : 'وب‌سایت',
    PAYMENT_FA[o.paymentMethod] ?? o.paymentMethod,
    STATUS_FA[o.status] ?? o.status,
    o.items.map((i) => `${i.quantity}x ${i.name}`).join(' | '),
    o.ruleDiscountTotal + o.itemDiscountTotal,
    o.deliveryFee,
    o.finalTotal,
    o.totalCost,
    o.estimatedProfit,
  ]);

  const csv =
    '\uFEFF' +
    [headers, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `makineh-orders-${rangeKey}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Generates an executive A4 Portrait Persian RTL Financial Statement and opens
 * the clean print / Save as PDF dialog (isolated from dark mode & navbars!).
 */
export function exportFinancialPdfReport(payload: FinancialReportPayload): boolean {
  const { store, rangeLabel, channelLabel, summary, categories, topFoods, orders } = payload;
  const origin = window.location.origin;
  const nowIso = new Date().toISOString();

  const catBarsHtml = categories
    .map(
      (c) => `
      <div class="bar-row">
        <div class="bar-top">
          <span>${escapeHtml(c.name)}</span>
          <strong>${formatToman(c.revenue)} (${toPersianDigits(c.pct)}٪)</strong>
        </div>
        <div class="bar-track"><div class="bar-fill" style="width:${Math.max(3, c.pct)}%"></div></div>
      </div>
    `
    )
    .join('');

  const topFoodsHtml = topFoods
    .map(
      (f, idx) => `
      <tr>
        <td>${toPersianDigits(idx + 1)}</td>
        <td><strong>${escapeHtml(f.name)}</strong></td>
        <td>${toPersianDigits(f.qty)} عدد</td>
        <td>${formatToman(f.revenue)}</td>
        <td class="green">${formatToman(f.profit)}</td>
        <td>${toPersianDigits(f.margin)}٪</td>
      </tr>
    `
    )
    .join('');

  const ordersHtml = orders
    .map(
      (o) => `
      <tr>
        <td><strong>${escapeHtml(o.orderNumber)}</strong></td>
        <td>${formatShortShamsiDate(o.createdAt)} • ${formatTimePersian(o.createdAt)}</td>
        <td>${escapeHtml(o.customerName)}</td>
        <td>${o.channel === 'android' ? 'اپ اندروید' : 'وب‌سایت'}</td>
        <td>${escapeHtml(STATUS_FA[o.status] ?? o.status)}</td>
        <td>${formatToman(o.itemDiscountTotal + o.ruleDiscountTotal, false)}</td>
        <td><strong>${formatToman(o.finalTotal, false)}</strong></td>
        <td class="green">${formatToman(o.estimatedProfit, false)}</td>
      </tr>
    `
    )
    .join('');

  const html = `<!doctype html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <title>گزارش مالی ${escapeHtml(store.name)} (${escapeHtml(rangeLabel)})</title>
  <style>
    @font-face {
      font-family: "IRANSansXFaNum";
      src: url("${origin}/fonts/IRANSansXFaNum-Regular.woff2") format("woff2");
      font-weight: 400;
    }
    @font-face {
      font-family: "IRANSansXFaNum";
      src: url("${origin}/fonts/IRANSansXFaNum-Bold.woff2") format("woff2");
      font-weight: 700;
    }
    @page {
      size: A4 portrait;
      margin: 12mm;
    }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body {
      margin: 0;
      font-family: "IRANSansXFaNum", Tahoma, sans-serif;
      font-size: 11.5px;
      color: #1b1b21;
      background: #ffffff;
      line-height: 1.6;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 14px 18px;
      border-radius: 16px;
      background: linear-gradient(135deg, #9e141a 0%, #7a0a0d 60%, #590507 100%);
      color: #ffffff;
      margin-bottom: 16px;
    }
    .header-right { display: flex; align-items: center; gap: 12px; }
    .logo { width: 46px; height: 46px; border-radius: 12px; background: #fff; padding: 3px; object-fit: contain; }
    .h-title { font-size: 16px; font-weight: 800; margin: 0; }
    .h-sub { font-size: 11px; color: #faf3d3; margin-top: 2px; }
    .h-meta { text-align: left; font-size: 10.5px; color: #faf3d3; }
    .kpi-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 16px; }
    .kpi { border: 1px solid #e3e6f3; border-radius: 12px; padding: 10px 12px; background: #fafbfd; }
    .kpi-label { font-size: 10px; color: #64687a; }
    .kpi-val { font-size: 14px; font-weight: 800; margin-top: 3px; color: #1b1b21; }
    .kpi-sub { font-size: 9.5px; color: #767680; margin-top: 2px; }
    .green { color: #067647 !important; font-weight: 700; }
    .red { color: #ba1a20 !important; font-weight: 700; }
    .sec-title {
      font-size: 13px;
      font-weight: 800;
      color: #00105b;
      margin: 14px 0 8px;
      padding-right: 8px;
      border-right: 3.5px solid #7a0a0d;
    }
    .bar-row { margin-bottom: 7px; }
    .bar-top { display: flex; justify-content: space-between; font-size: 10.5px; margin-bottom: 3px; }
    .bar-track { height: 7px; border-radius: 99px; background: #eff1f8; overflow: hidden; }
    .bar-fill { height: 100%; border-radius: 99px; background: linear-gradient(90deg, #3a4ba8, #7a0a0d); }
    table { width: 100%; border-collapse: collapse; margin-bottom: 12px; font-size: 10.5px; }
    th { background: #eff2ff; color: #00105b; font-weight: 700; text-align: right; padding: 6px 8px; border: 1px solid #dce1f6; }
    td { padding: 6px 8px; border: 1px solid #eaedef; }
    tr:nth-child(even) td { background: #fafbfd; }
    .footer {
      margin-top: 16px;
      padding-top: 8px;
      border-top: 1px dashed #c8c5ca;
      display: flex;
      justify-content: space-between;
      font-size: 9.5px;
      color: #767680;
    }
  </style>
</head>
<body>
  <div class="header">
    <div class="header-right">
      <img class="logo" src="${origin}/icons/icon-192.png" alt="${escapeHtml(store.name)}" />
      <div>
        <h1 class="h-title">گزارش جامع مالی و فروش — ${escapeHtml(store.name)}</h1>
        <div class="h-sub">بازه زمانی: ${escapeHtml(rangeLabel)} • کانال: ${escapeHtml(channelLabel)}</div>
      </div>
    </div>
    <div class="h-meta">
      <div>تاریخ گزارش: ${formatShortShamsiDate(nowIso)}</div>
      <div>ساعت: ${formatTimePersian(nowIso)}</div>
    </div>
  </div>

  <div class="kpi-grid">
    <div class="kpi">
      <div class="kpi-label">فروش ناخالص</div>
      <div class="kpi-val">${formatToman(summary.sales)}</div>
      <div class="kpi-sub">بهای مواد اولیه: ${formatToman(summary.cost)}</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">سود خالص تخمینی</div>
      <div class="kpi-val green">${formatToman(summary.profit)}</div>
      <div class="kpi-sub">حاشیه سود خالص: ${toPersianDigits(summary.marginPct)}٪</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">تعداد سفارش موفق</div>
      <div class="kpi-val">${toPersianDigits(summary.orderCount)} سفارش</div>
      <div class="kpi-sub">نرخ تکمیل: ${toPersianDigits(summary.completionRate)}٪ • لغو: ${toPersianDigits(summary.rejectedCount)}</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">میانگین ارزش هر سبد</div>
      <div class="kpi-val">${formatToman(summary.avgBasket)}</div>
      <div class="kpi-sub">سهم اپ اندروید: ${toPersianDigits(summary.androidPct)}٪</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">جمع تخفیف‌های اعطاشده</div>
      <div class="kpi-val red">${formatToman(summary.discounts)}</div>
      <div class="kpi-sub">شامل تخفیف اپ، وب و کوپن‌ها</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">درآمد ارسال و پیک</div>
      <div class="kpi-val">${formatToman(summary.deliveryFees)}</div>
      <div class="kpi-sub">کرایه پیک ثبت‌شده در فاکتورها</div>
    </div>
  </div>

  <div class="sec-title">سهم فروش بر اساس دسته‌بندی منو</div>
  ${catBarsHtml}

  <div class="sec-title">پرفروش‌ترین و سودآورترین غذاها</div>
  <table>
    <thead>
      <tr>
        <th>رتبه</th>
        <th>نام غذا</th>
        <th>تعداد</th>
        <th>درآمد کل</th>
        <th>سود خالص</th>
        <th>حاشیه سود</th>
      </tr>
    </thead>
    <tbody>${topFoodsHtml}</tbody>
  </table>

  <div class="sec-title">ریز فاکتور سفارش‌های ثبت‌شده (مبالغ به تومان)</div>
  <table>
    <thead>
      <tr>
        <th>کد سفارش</th>
        <th>زمان</th>
        <th>مشتری</th>
        <th>کانال</th>
        <th>وضعیت</th>
        <th>تخفیف</th>
        <th>مبلغ نهایی</th>
        <th>سود خالص</th>
      </tr>
    </thead>
    <tbody>${ordersHtml}</tbody>
  </table>

  <div class="footer">
    <span>${escapeHtml(store.name)} • ${escapeHtml(store.address)} • ${escapeHtml(store.phone)}</span>
    <span>برای ذخیره PDF در پنجره چاپ، گزینه Save as PDF را انتخاب کنید</span>
  </div>
</body>
</html>`;

  return printHtmlViaIframe(html);
}
