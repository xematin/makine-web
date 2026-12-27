import React, { useState } from 'react';
import { Check, Download, Moon, Sun, X } from 'lucide-react';

export interface LogoVariant {
  id: string;
  file: string;
  title: string;
  mode: 'light' | 'dark';
  subtitle: string;
  previewBg: string;
  previewBorder: string;
  textColor: string;
}

export const MAKINEH_LOGO_VARIANTS: LogoVariant[] = [
  {
    id: 'classic-light',
    file: '/logos/makineh-classic-light.svg',
    title: '۱. کلاسیک اصلی (لایت مد)',
    mode: 'light',
    subtitle: 'زرشکی مخملی با خوشنویسی کرم استخوانی — وفادار به لوگوی اصلی',
    previewBg: 'bg-white',
    previewBorder: 'border-[#E3E6F3]',
    textColor: 'text-[#1B1B21]',
  },
  {
    id: 'minimal-crimson-light',
    file: '/logos/makineh-minimal-crimson-light.svg',
    title: '۲. تک‌رنگ زرشکی شفاف (لایت مد)',
    mode: 'light',
    subtitle: 'مناسب هدر مینیمال سفید، واترمارک، سربرگ و چاپ فیش حرارتی',
    previewBg: 'bg-[#F8F9FA]',
    previewBorder: 'border-[#E3E6F3]',
    textColor: 'text-[#1B1B21]',
  },
  {
    id: 'badge-gold-light',
    file: '/logos/makineh-badge-gold-light.svg',
    title: '۳. نشان مدرن قاب طلایی (لایت مد)',
    mode: 'light',
    subtitle: 'خوشنویسی سفید خالص با کادر طلایی — خوانایی عالی در سایزهای کوچک و آیکن اپ',
    previewBg: 'bg-white',
    previewBorder: 'border-[#E3E6F3]',
    textColor: 'text-[#1B1B21]',
  },
  {
    id: 'gold-luxury-dark',
    file: '/logos/makineh-gold-luxury-dark.svg',
    title: '۴. طلایی لوکس مخملی (دارک مد)',
    mode: 'dark',
    subtitle: 'گرادیان طلایی درخشان روی زمینه زرشکی تیره — ویژه هدر و کارت‌های دارک مد',
    previewBg: 'bg-[#0F172A]',
    previewBorder: 'border-slate-700',
    textColor: 'text-white',
  },
  {
    id: 'ivory-transparent-dark',
    file: '/logos/makineh-ivory-transparent-dark.svg',
    title: '۵. کرم عاجی خطی شفاف (دارک مد)',
    mode: 'dark',
    subtitle: 'بدون زمینه رنگی با خطوط کرم گرم — ایده‌آل برای فوتر و نوارهای تیره',
    previewBg: 'bg-[#1B1B21]',
    previewBorder: 'border-zinc-700',
    textColor: 'text-white',
  },
  {
    id: 'crimson-bright-dark',
    file: '/logos/makineh-crimson-bright-dark.svg',
    title: '۶. زرشکی درخشان پرکنتراست (دارک مد)',
    mode: 'dark',
    subtitle: 'زرشکی روشن‌تر با قاب کرم روشن و سایه گرم برای دید عالی روی پس‌زمینه مشکی',
    previewBg: 'bg-[#09090B]',
    previewBorder: 'border-zinc-800',
    textColor: 'text-white',
  },
];

interface LogoShowcaseProps {
  activeLogoFile: string;
  onSelectLogo: (file: string) => void;
  onClose: () => void;
}

export const LogoShowcaseModal: React.FC<LogoShowcaseProps> = ({
  activeLogoFile,
  onSelectLogo,
  onClose,
}) => {
  const [filter, setFilter] = useState<'all' | 'light' | 'dark'>('all');
  const [previewSize, setPreviewSize] = useState<number>(156);

  const visible =
    filter === 'all'
      ? MAKINEH_LOGO_VARIANTS
      : MAKINEH_LOGO_VARIANTS.filter((v) => v.mode === filter);

  return (
    <div className="min-h-screen bg-[#F3F4F6] px-4 py-6">
      <div className="mx-auto max-w-[1140px]">
        {/* Header */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E3E6F3] bg-white p-4 shadow-2xs">
          <div>
            <h1 className="text-base font-extrabold text-[#1B1B21]">
              مجموعه ۶ مدل لوگوی برداری (SVG) — اغذیه دهه ۶۰ مکینه
            </h1>
            <p className="mt-0.5 text-xs text-[#767680]">
              برداری‌سازی دقیق از روی لوگوی اصلی در دو مجموعه لایت مد (۳ مدل) و دارک مد (۳ مدل) — قابل دانلود و تست در سایزهای مختلف
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Mode filter */}
            <div className="flex items-center rounded-xl bg-[#F5F6FB] p-1 text-xs">
              <button
                type="button"
                onClick={() => setFilter('all')}
                className={`rounded-lg px-3 py-1.5 font-semibold ${
                  filter === 'all' ? 'bg-[#3A4BA8] text-white' : 'text-[#46464F]'
                }`}
              >
                همه (۶ مدل)
              </button>
              <button
                type="button"
                onClick={() => setFilter('light')}
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 font-semibold ${
                  filter === 'light' ? 'bg-[#FFBB18] text-[#271900]' : 'text-[#46464F]'
                }`}
              >
                <Sun className="h-3.5 w-3.5" />
                <span>لایت مد</span>
              </button>
              <button
                type="button"
                onClick={() => setFilter('dark')}
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 font-semibold ${
                  filter === 'dark' ? 'bg-[#0F172A] text-white' : 'text-[#46464F]'
                }`}
              >
                <Moon className="h-3.5 w-3.5" />
                <span>دارک مد</span>
              </button>
            </div>

            {/* Size preview selector */}
            <div className="flex items-center gap-1 rounded-xl border border-[#E3E6F3] bg-white px-2.5 py-1.5 text-xs">
              <span className="text-[#767680]">سایز:</span>
              {[64, 110, 156, 210].map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setPreviewSize(sz)}
                  className={`rounded-md px-2 py-0.5 font-bold ${
                    previewSize === sz ? 'bg-[#EFF2FF] text-[#3A4BA8]' : 'text-[#767680]'
                  }`}
                >
                  {sz}px
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 items-center gap-1 rounded-xl bg-[#EFF2FF] px-3.5 text-xs font-bold text-[#3A4BA8] hover:bg-[#DEE0FF]"
            >
              <X className="h-4 w-4" />
              <span>بازگشت به سایت</span>
            </button>
          </div>
        </div>

        {/* 6 SVG Cards Grid */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((v) => {
            const isSelected = activeLogoFile === v.file;
            return (
              <div
                key={v.id}
                className={`flex flex-col overflow-hidden rounded-2xl border shadow-xs transition-all ${
                  isSelected ? 'ring-2 ring-[#3A4BA8]' : ''
                } ${v.previewBorder} bg-white`}
              >
                {/* Live Surface Preview */}
                <div
                  className={`relative flex min-h-[240px] flex-col items-center justify-center p-6 ${v.previewBg}`}
                >
                  <span
                    className={`absolute top-3 right-3 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      v.mode === 'light'
                        ? 'bg-[#FFEED7] text-[#7C5800]'
                        : 'bg-white/15 text-amber-200'
                    }`}
                  >
                    {v.mode === 'light' ? (
                      <>
                        <Sun className="h-3 w-3" />
                        لایت مد
                      </>
                    ) : (
                      <>
                        <Moon className="h-3 w-3" />
                        دارک مد
                      </>
                    )}
                  </span>

                  <img
                    src={v.file}
                    alt={v.title}
                    style={{ width: previewSize, height: previewSize }}
                    className="object-contain transition-all duration-200"
                  />

                  {/* Small real-world size test (36px & 56px) */}
                  <div className="mt-4 flex items-center gap-3 opacity-90">
                    <img src={v.file} alt="" className="h-9 w-9 object-contain" />
                    <img src={v.file} alt="" className="h-14 w-14 object-contain" />
                  </div>
                </div>

                {/* Metadata & Actions */}
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <h2 className="text-sm font-bold text-[#1B1B21]">{v.title}</h2>
                    <p className="mt-1 text-xs leading-relaxed text-[#767680]">{v.subtitle}</p>
                    <code className="is-ltr mt-2 block rounded-lg bg-[#F5F6FB] px-2 py-1 text-left text-[10px] text-[#46464F]">
                      {v.file}
                    </code>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectLogo(v.file)}
                      className={`flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition-colors ${
                        isSelected
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[#3A4BA8] text-white hover:bg-[#2C3D9A]'
                      }`}
                    >
                      {isSelected && <Check className="h-3.5 w-3.5" />}
                      <span>{isSelected ? 'لوگوی فعال سایت' : 'اعمال روی سایت'}</span>
                    </button>

                    <a
                      href={v.file}
                      download
                      className="inline-flex h-9 items-center justify-center gap-1 rounded-xl border border-[#E3E6F3] px-3 text-xs font-bold text-[#46464F] hover:bg-[#F5F6FB]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>SVG</span>
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
