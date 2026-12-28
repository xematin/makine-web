import { Order, StoreSettings } from '../types';
import {
  formatShortShamsiDate,
  formatTimePersian,
  formatToman,
  toPersianDigits,
} from './persian';

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

/**
 * Synthesizes an authentic vintage Cash Register "KA-CHING!" sound effect
 * using Web Audio API (100% offline-capable, zero external MP3 dependencies).
 * Stage 1: Mechanical drawer slide & latch click ("Ka-")
 * Stage 2: Metallic coin jingle shimmer
 * Stage 3: Bright resonant brass cash-register bell ("-CHING!")
 */
export function playCashRegisterSound(): boolean {
  const ctx = getAudioContext();
  if (!ctx) return false;

  try {
    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.85, now);
    master.connect(ctx.destination);

    // 1. Mechanical drawer latch click + slide burst ("KA-")
    const noiseLen = Math.floor(ctx.sampleRate * 0.085);
    const noiseBuffer = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < noiseLen; i++) {
      const env = Math.exp(-i / (ctx.sampleRate * 0.022));
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = noiseBuffer;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(1900, now);
    bandpass.Q.setValueAtTime(1.8, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.55, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

    noiseSrc.connect(bandpass);
    bandpass.connect(noiseGain);
    noiseGain.connect(master);
    noiseSrc.start(now);

    // Low mechanical thud of drawer release
    const thudOsc = ctx.createOscillator();
    const thudGain = ctx.createGain();
    thudOsc.type = 'triangle';
    thudOsc.frequency.setValueAtTime(290, now);
    thudOsc.frequency.exponentialRampToValueAtTime(95, now + 0.06);
    thudGain.gain.setValueAtTime(0.32, now);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    thudOsc.connect(thudGain);
    thudGain.connect(master);
    thudOsc.start(now);
    thudOsc.stop(now + 0.07);

    // 2. Quick metallic coin clinks while drawer opens
    const coinTimes = [0.045, 0.078];
    const coinFreqs = [3950, 4820];
    coinTimes.forEach((offset, idx) => {
      const cOsc = ctx.createOscillator();
      const cGain = ctx.createGain();
      cOsc.type = 'sine';
      cOsc.frequency.setValueAtTime(coinFreqs[idx], now + offset);
      cGain.gain.setValueAtTime(0.0001, now + offset);
      cGain.gain.linearRampToValueAtTime(0.14, now + offset + 0.004);
      cGain.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.14);
      cOsc.connect(cGain);
      cGain.connect(master);
      cOsc.start(now + offset);
      cOsc.stop(now + offset + 0.15);
    });

    // 3. Resonant brass cash-register bell ("-CHING!")
    const bellStart = now + 0.115;
    const bellPartials = [
      { freq: 2093.0, gain: 0.34, decay: 0.85 }, // C7 fundamental
      { freq: 2101.5, gain: 0.22, decay: 0.82 }, // subtle brass beating detune
      { freq: 2637.0, gain: 0.18, decay: 0.72 }, // E7 shimmer
      { freq: 3135.96, gain: 0.2, decay: 0.68 }, // G7 bright ring
      { freq: 4186.0, gain: 0.16, decay: 0.55 }, // C8 sparkle
      { freq: 5620.0, gain: 0.09, decay: 0.34 }, // metallic strike overtone
    ];

    bellPartials.forEach((p) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(p.freq, bellStart);
      gain.gain.setValueAtTime(0.0001, bellStart);
      gain.gain.linearRampToValueAtTime(p.gain, bellStart + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0005, bellStart + p.decay);
      osc.connect(gain);
      gain.connect(master);
      osc.start(bellStart);
      osc.stop(bellStart + p.decay + 0.03);
    });

    return true;
  } catch {
    return false;
  }
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Prints an HTML document cleanly via a hidden same-origin iframe
 * (never blocked by popup blockers and works cleanly in standalone PWA & desktop browsers).
 */
export function printHtmlViaIframe(html: string): boolean {
  try {
    const iframe = document.createElement('iframe');
    iframe.setAttribute('aria-hidden', 'true');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.style.visibility = 'hidden';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc || !iframe.contentWindow) {
      iframe.remove();
      return false;
    }

    doc.open();
    doc.write(html);
    doc.close();

    const triggerPrint = () => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } finally {
        window.setTimeout(() => {
          iframe.remove();
        }, 1500);
      }
    };

    // Wait briefly for embedded font/logo layout before invoking system print dialog
    window.setTimeout(triggerPrint, 280);
    return true;
  } catch {
    return false;
  }
}

/**
 * Generates and prints an authentic 80mm or 58mm Persian RTL Thermal POS Kitchen/Customer Receipt.
 */
export function printThermalReceipt(order: Order, settings: StoreSettings): boolean {
  const is58 = settings.posConfig.paperWidth === '58mm';
  const paperMm = is58 ? '58mm' : '80mm';
  const contentWidth = is58 ? '52mm' : '72mm';
  const baseFont = is58 ? '10.5px' : '12px';

  const paymentLabel =
    order.paymentMethod === 'online'
      ? 'پرداخت آنلاین (موفق)'
      : order.paymentMethod === 'wallet'
      ? 'پرداخت از کیف پول'
      : 'پرداخت در محل (کارت‌خوان / نقد)';

  const itemsRows = order.items
    .map((item) => {
      const extrasSum = item.extras.reduce((s, e) => s + e.price, 0);
      const lineTotal = (item.unitPrice + extrasSum) * item.quantity;
      const extrasHtml =
        item.extras.length > 0
          ? `<div class="extras">+ ${escapeHtml(item.extras.map((e) => e.label).join('، '))}</div>`
          : '';
      const variantHtml = item.variantLabel
        ? ` <span class="variant">(${escapeHtml(item.variantLabel)})</span>`
        : '';
      return `
        <tr>
          <td class="qty">${toPersianDigits(item.quantity)}×</td>
          <td class="item-name">
            <div>${escapeHtml(item.name)}${variantHtml}</div>
            ${extrasHtml}
          </td>
          <td class="price">${formatToman(lineTotal, false)}</td>
        </tr>
      `;
    })
    .join('');

  const totalDiscount = order.itemDiscountTotal + order.ruleDiscountTotal;
  const origin = window.location.origin;

  const html = `<!doctype html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <title>فیش سفارش ${escapeHtml(order.orderNumber)}</title>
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
      size: ${paperMm} auto;
      margin: 0;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 4mm 3mm 8mm;
      width: ${paperMm};
      font-family: "IRANSansXFaNum", Tahoma, sans-serif;
      font-size: ${baseFont};
      line-height: 1.55;
      color: #000000;
      background: #ffffff;
    }
    .wrap { width: ${contentWidth}; margin: 0 auto; }
    .center { text-align: center; }
    .brand { font-size: ${is58 ? '13px' : '15px'}; font-weight: 800; margin-bottom: 2px; }
    .sub { font-size: ${is58 ? '9.5px' : '10.5px'}; color: #222; }
    .order-box {
      margin: 7px 0;
      padding: 5px;
      border: 1.5px solid #000;
      border-radius: 6px;
      text-align: center;
    }
    .order-no { font-size: ${is58 ? '14px' : '16px'}; font-weight: 900; letter-spacing: 0.5px; }
    .sep { border-top: 1px dashed #000; margin: 7px 0; }
    .meta-row { display: flex; justify-content: space-between; font-size: ${is58 ? '9.5px' : '11px'}; margin: 2px 0; }
    .note-box {
      margin: 6px 0;
      padding: 5px 6px;
      border: 1px solid #000;
      font-weight: 700;
      font-size: ${is58 ? '10px' : '11px'};
    }
    table { width: 100%; border-collapse: collapse; margin: 4px 0; }
    th {
      border-bottom: 1.5px solid #000;
      padding: 4px 2px;
      font-size: ${is58 ? '9.5px' : '10.5px'};
      text-align: right;
    }
    th.price, td.price { text-align: left; white-space: nowrap; }
    td { padding: 4px 2px; vertical-align: top; border-bottom: 1px dotted #888; }
    td.qty { font-weight: 800; width: 24px; white-space: nowrap; }
    .extras { font-size: ${is58 ? '9px' : '10px'}; color: #222; margin-top: 2px; }
    .variant { font-size: ${is58 ? '9px' : '10px'}; }
    .total-row {
      display: flex;
      justify-content: space-between;
      font-size: ${is58 ? '13px' : '14.5px'};
      font-weight: 900;
      margin-top: 6px;
      padding-top: 5px;
      border-top: 1.5px solid #000;
    }
    .footer {
      margin-top: 10px;
      text-align: center;
      font-size: ${is58 ? '9px' : '10px'};
      border-top: 1px dashed #000;
      padding-top: 6px;
    }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="center">
      <div class="brand">${escapeHtml(settings.name)}</div>
      <div class="sub">${escapeHtml(settings.posConfig.receiptHeader)}</div>
      <div class="sub">تلفن: ${escapeHtml(settings.phone)}</div>
    </div>

    <div class="order-box">
      <div class="order-no">شماره سفارش: ${escapeHtml(order.orderNumber)}</div>
      <div class="sub">${formatShortShamsiDate(order.createdAt)} — ساعت ${formatTimePersian(order.createdAt)}</div>
    </div>

    <div class="meta-row"><span>مشتری:</span><strong>${escapeHtml(order.customerName)}</strong></div>
    ${
      settings.posConfig.showCustomerPhoneOnKitchenSlip
        ? `<div class="meta-row"><span>تلفن:</span><strong dir="ltr">${toPersianDigits(order.customerPhone)}</strong></div>`
        : ''
    }
    <div class="meta-row"><span>تحویل:</span><strong>${
      order.deliveryMode === 'pickup' ? 'تحویل حضوری در مغازه' : 'ارسال با پیک اختصاصی'
    }</strong></div>
    <div class="meta-row"><span>کانال / پرداخت:</span><strong>${
      order.channel === 'android' ? 'اپلیکیشن' : 'وب‌سایت'
    } • ${paymentLabel}</strong></div>
    ${
      order.deliveryMode === 'delivery' && order.address
        ? `<div class="sub" style="margin-top:4px;"><strong>آدرس:</strong> ${escapeHtml(
            `${order.address.zone} — ${order.address.fullAddress}`
          )}</div>`
        : ''
    }

    ${
      order.note
        ? `<div class="note-box">توضیحات آشپزخانه: ${escapeHtml(order.note)}</div>`
        : ''
    }

    <div class="sep"></div>

    <table>
      <thead>
        <tr>
          <th>تعداد</th>
          <th>شرح کالا</th>
          <th class="price">مبلغ</th>
        </tr>
      </thead>
      <tbody>
        ${itemsRows}
      </tbody>
    </table>

    <div class="meta-row"><span>جمع کل کالاها:</span><span>${formatToman(order.subtotalOriginal)}</span></div>
    ${
      totalDiscount > 0
        ? `<div class="meta-row"><span>تخفیف اعمال‌شده:</span><span>− ${formatToman(totalDiscount)}</span></div>`
        : ''
    }
    <div class="meta-row"><span>هزینه ارسال پیک:</span><span>${
      order.deliveryFee === 0 ? 'رایگان' : formatToman(order.deliveryFee)
    }</span></div>

    <div class="total-row">
      <span>مبلغ نهایی:</span>
      <span>${formatToman(order.finalTotal)}</span>
    </div>

    <div class="footer">
      <div>${escapeHtml(settings.posConfig.receiptFooter)}</div>
      <div style="margin-top:4px;">عرض رول: ${paperMm} • چاپ سامانه مکینه ۶۰</div>
    </div>
  </div>
</body>
</html>`;

  return printHtmlViaIframe(html);
}

/**
 * Generates a realistic sample order to test the thermal printer directly from /admin/settings/printer.
 */
export function buildSampleTestOrder(settings: StoreSettings): Order {
  const nowIso = new Date().toISOString();
  return {
    id: 'test-slip',
    orderNumber: 'TEST-60',
    customerId: 'test',
    customerName: 'فیش آزمایشی پرینتر',
    customerPhone: '09131402211',
    channel: 'android',
    deliveryMode: 'delivery',
    address: {
      id: 'addr-test',
      label: 'آزمایشی',
      fullAddress: settings.address,
      lat: settings.lat,
      lng: settings.lng,
      zone: 'محدوده شفا و جمهوری',
      distanceKm: 1.5,
      deliveryFee: 35000,
    },
    scheduledSlot: 'فوری',
    items: [
      {
        key: 'test-1',
        productId: 'p-filetto',
        name: 'پیتزا فیلتو ایتالیایی',
        image: '/images/menu/pizza-filetto.jpg',
        unitPrice: 495000,
        unitCost: 275000,
        quantity: 1,
        extras: [{ id: 'ex-garlic', label: 'سس سیر دست‌ساز', price: 25000 }],
        categoryId: 'pizza-full',
      },
      {
        key: 'test-2',
        productId: 'p-soda-can',
        name: 'نوشابه قوطی خنک',
        variantLabel: 'کوکاکولا',
        image: '/images/menu/chilled-drinks.jpg',
        unitPrice: 42000,
        unitCost: 26000,
        quantity: 2,
        extras: [],
        categoryId: 'drinks',
      },
    ],
    subtotalOriginal: 604000,
    itemDiscountTotal: 0,
    appliedRules: [],
    ruleDiscountTotal: 181200,
    deliveryFee: 35000,
    finalTotal: 457800,
    totalCost: 338000,
    estimatedProfit: 84800,
    paymentMethod: 'online',
    paymentStatus: 'paid',
    status: 'confirmed',
    estimatedPrepMinutes: settings.defaultPrepMinutes,
    note: 'تست چاپ حرارتی فارسی — سس سیر اضافه قرار داده شود',
    createdAt: nowIso,
    updatedAt: nowIso,
    timeline: [],
  };
}
