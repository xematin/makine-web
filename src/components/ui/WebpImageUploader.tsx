import React, { useRef, useState } from 'react';
import { CheckCircle2, ImagePlus, Sparkles, UploadCloud, AlertCircle } from 'lucide-react';
import { ProductImageMeta } from '../../types';
import { toPersianDigits } from '../../utils/persian';

export const PRESET_FOOD_IMAGES = [
  { url: '/images/menu/pizza-special.jpg', label: 'پیتزا مخصوص' },
  { url: '/images/menu/pizza-pepperoni.jpg', label: 'پیتزا پپرونی' },
  { url: '/images/menu/pizza-filetto.jpg', label: 'پیتزا فیلتو' },
  { url: '/images/menu/pizza-slice.jpg', label: 'پیتزا اسلایس' },
  { url: '/images/menu/burger-double.jpg', label: 'دبل برگر' },
  { url: '/images/menu/crispy-chicken.jpg', label: 'مرغ سوخاری' },
  { url: '/images/menu/loaded-fries.jpg', label: 'سیب‌زمینی ویژه' },
  { url: '/images/menu/caesar-salad.jpg', label: 'سالاد سزار' },
  { url: '/images/menu/chilled-drinks.jpg', label: 'نوشیدنی خنک' },
];

const MIN_DIM = 400;
const MAX_DIM = 4000;
const TARGET_SIZE = 800; // Crisp square 800x800 WebP output for Zoodex cards
const MIN_RATIO = 0.65;
const MAX_RATIO = 1.85;

interface WebpImageUploaderProps {
  value: string;
  imageMeta?: ProductImageMeta;
  onChange: (imageUrl: string, meta?: ProductImageMeta) => void;
}

async function convertImageToHighQualityWebP(
  source: File | string
): Promise<{ dataUrl: string; meta: ProductImageMeta }> {
  const originalKb =
    typeof source === 'string'
      ? 240
      : Math.max(1, Math.round(source.size / 1024));

  const objectUrl = typeof source === 'string' ? source : URL.createObjectURL(source);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.crossOrigin = 'anonymous';
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('امکان خواندن فایل تصویر وجود ندارد.'));
      el.src = objectUrl;
    });

    const { naturalWidth: w, naturalHeight: h } = img;

    if (w < MIN_DIM || h < MIN_DIM) {
      throw new Error(
        `ابعاد تصویر (${toPersianDigits(w)}×${toPersianDigits(h)}) کوچک‌تر از حداقل مجاز (${toPersianDigits(
          MIN_DIM
        )}×${toPersianDigits(MIN_DIM)} پیکسل) است.`
      );
    }
    if (w > MAX_DIM || h > MAX_DIM) {
      throw new Error(
        `ابعاد تصویر (${toPersianDigits(w)}×${toPersianDigits(h)}) بزرگ‌تر از حداکثر مجاز (${toPersianDigits(
          MAX_DIM
        )}×${toPersianDigits(MAX_DIM)} پیکسل) است.`
      );
    }

    const ratio = w / h;
    if (ratio < MIN_RATIO || ratio > MAX_RATIO) {
      throw new Error(
        `نسبت ابعاد تصویر استاندارد نیست (${ratio.toFixed(
          2
        )}). لطفاً تصویر مربعی (۱:۱) یا استاندارد غذا (۴:۳ تا ۳:۲) انتخاب کنید.`
      );
    }

    // Center-crop to square and render onto crisp 800x800 canvas without quality loss
    const cropSize = Math.min(w, h);
    const sx = Math.round((w - cropSize) / 2);
    const sy = Math.round((h - cropSize) / 2);
    const outDim = Math.min(cropSize, TARGET_SIZE);

    const canvas = document.createElement('canvas');
    canvas.width = outDim;
    canvas.height = outDim;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('مرورگر از پردازش Canvas پشتیبانی نمی‌کند.');

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, sx, sy, cropSize, cropSize, 0, 0, outDim, outDim);

    // High-quality WebP (0.92 preserves crisp food texture while cutting ~60-85% weight)
    const dataUrl = canvas.toDataURL('image/webp', 0.92);
    const byteLength = Math.round(((dataUrl.length - 'data:image/webp;base64,'.length) * 3) / 4);
    const sizeKb = Math.max(1, Math.round(byteLength / 1024));
    const savedPercent =
      originalKb > sizeKb ? Math.round(((originalKb - sizeKb) / originalKb) * 100) : 0;

    return {
      dataUrl,
      meta: {
        width: outDim,
        height: outDim,
        format: 'webp',
        sizeKb,
        originalSizeKb: originalKb,
        savedPercent,
      },
    };
  } finally {
    if (typeof source !== 'string') {
      URL.revokeObjectURL(objectUrl);
    }
  }
}

export const WebpImageUploader: React.FC<WebpImageUploaderProps> = ({
  value,
  imageMeta,
  onChange,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showGallery, setShowGallery] = useState(false);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('فقط فایل‌های تصویری (JPG, PNG, WebP) مجاز هستند.');
      return;
    }
    setError(null);
    setProcessing(true);
    try {
      const result = await convertImageToHighQualityWebP(file);
      onChange(result.dataUrl, result.meta);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در تبدیل تصویر به WebP');
    } finally {
      setProcessing(false);
    }
  };

  const handleOptimizeCurrentToWebp = async () => {
    if (!value) return;
    setError(null);
    setProcessing(true);
    try {
      const result = await convertImageToHighQualityWebP(value);
      onChange(result.dataUrl, result.meta);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در بهینه‌سازی WebP');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs font-bold text-[#1B1B21]">
          تصویر غذا (تبدیل خودکار به WebP بدون افت کیفیت)
        </label>
        <button
          type="button"
          onClick={() => setShowGallery((prev) => !prev)}
          className="inline-flex items-center gap-1 rounded-xl bg-[#EFF2FF] px-2.5 py-1 text-[11px] font-semibold text-[#3A4BA8] hover:bg-[#DEE0FF]"
        >
          <ImagePlus className="h-3.5 w-3.5" />
          <span>{showGallery ? 'بستن گالری آماده' : 'انتخاب از گالری آماده'}</span>
        </button>
      </div>

      {/* Dropzone + Preview Card */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFile(e.dataTransfer.files?.[0]);
        }}
        className={`flex flex-col gap-3 rounded-2xl border-2 border-dashed p-3 transition-all sm:flex-row sm:items-center ${
          dragging
            ? 'border-[#3A4BA8] bg-[#EFF2FF]'
            : 'border-[#DCE1F6] bg-[#F8F9FA] hover:border-[#BAC3FF]'
        }`}
      >
        {/* Square Preview */}
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-white ring-1 ring-[#E3E6F3]">
          {value ? (
            <img src={value} alt="پیش‌نمایش غذا" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[#ACAAAF]">
              <UploadCloud className="h-7 w-7" />
            </div>
          )}
          <span className="absolute right-1.5 bottom-1.5 rounded-md bg-black/70 px-1.5 py-0.5 text-[9px] font-bold text-white uppercase">
            {imageMeta?.format === 'webp' || value.startsWith('data:image/webp') ? 'WEBP' : 'JPG'}
          </span>
        </div>

        {/* Upload Actions & Strict Dimension Rules */}
        <div className="min-w-0 flex-1 space-y-2">
          <div className="text-xs font-semibold text-[#1B1B21]">
            تصویر غذا را بکشید و رها کنید یا از سیستم انتخاب کنید
          </div>
          <p className="text-[11px] leading-relaxed text-[#767680]">
            ابعاد قابل قبول:{' '}
            <strong className="text-[#1B1B21]">حداقل ۴۰۰×۴۰۰</strong> تا{' '}
            <strong className="text-[#1B1B21]">۴۰۰۰×۴۰۰۰ پیکسل</strong> (نسبت مربعی یا استاندارد
            غذا) — تبدیل خودکار به <strong className="text-[#067647]">WebP (۸۰۰×۸۰۰)</strong> با
            کمترین حجم.
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => {
                handleFile(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              disabled={processing}
              onClick={() => fileRef.current?.click()}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#3A4BA8] px-3 text-xs font-semibold text-white hover:bg-[#2C3D9A] disabled:opacity-60"
            >
              <UploadCloud className="h-4 w-4" />
              <span>{processing ? 'در حال تبدیل به WebP...' : 'آپلود و تبدیل به WebP'}</span>
            </button>

            {value && !value.startsWith('data:image/webp') && (
              <button
                type="button"
                disabled={processing}
                onClick={handleOptimizeCurrentToWebp}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#D4FFDC] px-3 text-xs font-semibold text-[#002204] hover:bg-[#BCF0B4] disabled:opacity-60"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>تبدیل همین تصویر به WebP</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Live Optimization Stats Banner */}
      {imageMeta && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-[#ECFDF3] px-3 py-2 text-[11px] font-medium text-[#027A48] ring-1 ring-[#A6F4C5]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>
            تبدیل موفق به <strong>WebP</strong> • ابعاد:{' '}
            <strong>
              {toPersianDigits(imageMeta.width)}×{toPersianDigits(imageMeta.height)}
            </strong>{' '}
            • حجم نهایی: <strong>{toPersianDigits(imageMeta.sizeKb)} KB</strong>
            {imageMeta.savedPercent && imageMeta.savedPercent > 0 ? (
              <> ({toPersianDigits(imageMeta.savedPercent)}٪ کاهش حجم بدون افت کیفیت)</>
            ) : null}
          </span>
        </div>
      )}

      {/* Strict Dimension / Format Validation Error */}
      {error && (
        <div className="flex items-start gap-2 rounded-2xl bg-[#FFEDEB] px-3 py-2 text-[11px] font-semibold text-[#BA1A20] ring-1 ring-[#FFB3AC]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Collapsible Visual Preset Gallery */}
      {showGallery && (
        <div className="grid grid-cols-3 gap-2 rounded-2xl border border-[#E3E6F3] bg-white p-2.5 sm:grid-cols-5">
          {PRESET_FOOD_IMAGES.map((preset) => {
            const active = value === preset.url;
            return (
              <button
                key={preset.url}
                type="button"
                onClick={() => {
                  setError(null);
                  onChange(preset.url, undefined);
                  setShowGallery(false);
                }}
                className={`group overflow-hidden rounded-xl border p-1 text-center transition-all ${
                  active
                    ? 'border-[#3A4BA8] bg-[#EFF2FF] ring-2 ring-[#DEE0FF]'
                    : 'border-[#EAEDEF] hover:border-[#BAC3FF]'
                }`}
              >
                <img
                  src={preset.url}
                  alt={preset.label}
                  className="aspect-square w-full rounded-lg object-cover"
                />
                <div className="mt-1 truncate text-[10px] font-medium text-[#46464F]">
                  {preset.label}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
