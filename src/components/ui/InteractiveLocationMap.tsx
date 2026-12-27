import React, { useMemo, useState } from 'react';
import { Crosshair, MapPin, Navigation, Store } from 'lucide-react';
import { formatToman, toPersianDigits } from '../../utils/persian';

interface ZonePreset {
  id: string;
  label: string;
  zone: string;
  xPercent: number;
  yPercent: number;
  lat: number;
  lng: number;
}

const CITY_ZONES: ZonePreset[] = [
  { id: 'z1', label: 'محدوده بلوار جمهوری و شفا', zone: 'منطقه ۱ (نزدیک)', xPercent: 52, yPercent: 44, lat: 30.2892, lng: 57.0688 },
  { id: 'z2', label: 'خیابان هزارویک‌شب و هزارمتر', zone: 'منطقه ۲', xPercent: 31, yPercent: 34, lat: 30.2965, lng: 57.0542 },
  { id: 'z3', label: 'میدان آزادی و بهمنیار', zone: 'منطقه ۳', xPercent: 68, yPercent: 60, lat: 30.2781, lng: 57.0794 },
  { id: 'z4', label: 'بلوار جهاد و نصر', zone: 'منطقه ۴', xPercent: 74, yPercent: 28, lat: 30.3012, lng: 57.0911 },
  { id: 'z5', label: 'شهرک الغدیر و پردیسان', zone: 'منطقه ۵ (دور)', xPercent: 20, yPercent: 72, lat: 30.2644, lng: 57.0412 },
];

interface InteractiveLocationMapProps {
  initialLat?: number;
  initialLng?: number;
  readOnly?: boolean;
  onSelectPoint?: (data: {
    lat: number;
    lng: number;
    zone: string;
    distanceKm: number;
    deliveryFee: number;
    suggestedAddress: string;
  }) => void;
}

export const InteractiveLocationMap: React.FC<InteractiveLocationMapProps> = ({
  readOnly = false,
  onSelectPoint,
}) => {
  // Store coordinates at center (50%, 50%)
  const [pin, setPin] = useState<{ x: number; y: number }>({ x: 52, y: 44 });

  const metrics = useMemo(() => {
    const dx = pin.x - 50;
    const dy = pin.y - 50;
    const distKm = Math.max(0.4, Number((Math.sqrt(dx * dx + dy * dy) * 0.11).toFixed(1)));
    const deliveryFee = Math.round((25000 + distKm * 8000) / 1000) * 1000;
    const lat = Number((30.2839 + (50 - pin.y) * 0.0008).toFixed(5));
    const lng = Number((57.0834 + (pin.x - 50) * 0.0009).toFixed(5));

    // Find closest zone name
    let nearest = CITY_ZONES[0];
    let minD = Infinity;
    for (const z of CITY_ZONES) {
      const d = Math.hypot(z.xPercent - pin.x, z.yPercent - pin.y);
      if (d < minD) {
        minD = d;
        nearest = z;
      }
    }

    return {
      distKm,
      deliveryFee,
      lat,
      lng,
      zone: nearest.zone,
      suggestedAddress: `${nearest.label}، کوچه ${toPersianDigits(Math.max(2, Math.round(pin.x / 4)))}`,
    };
  }, [pin]);

  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (readOnly) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(92, Math.max(8, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(88, Math.max(12, ((e.clientY - rect.top) / rect.height) * 100));
    setPin({ x, y });

    const dx = x - 50;
    const dy = y - 50;
    const distKm = Math.max(0.4, Number((Math.sqrt(dx * dx + dy * dy) * 0.11).toFixed(1)));
    const deliveryFee = Math.round((25000 + distKm * 8000) / 1000) * 1000;
    const lat = Number((30.2839 + (50 - y) * 0.0008).toFixed(5));
    const lng = Number((57.0834 + (x - 50) * 0.0009).toFixed(5));

    let nearest = CITY_ZONES[0];
    let minD = Infinity;
    for (const z of CITY_ZONES) {
      const d = Math.hypot(z.xPercent - x, z.yPercent - y);
      if (d < minD) {
        minD = d;
        nearest = z;
      }
    }

    onSelectPoint?.({
      lat,
      lng,
      zone: nearest.zone,
      distanceKm: distKm,
      deliveryFee,
      suggestedAddress: `${nearest.label}، کوچه ${toPersianDigits(Math.max(2, Math.round(x / 4)))}`,
    });
  };

  const handlePreset = (z: ZonePreset) => {
    if (readOnly) return;
    setPin({ x: z.xPercent, y: z.yPercent });
    const dx = z.xPercent - 50;
    const dy = z.yPercent - 50;
    const distKm = Math.max(0.4, Number((Math.sqrt(dx * dx + dy * dy) * 0.11).toFixed(1)));
    const deliveryFee = Math.round((25000 + distKm * 8000) / 1000) * 1000;
    onSelectPoint?.({
      lat: z.lat,
      lng: z.lng,
      zone: z.zone,
      distanceKm: distKm,
      deliveryFee,
      suggestedAddress: z.label,
    });
  };

  return (
    <div className="space-y-2.5">
      <div
        onClick={handleMapClick}
        className={`relative h-56 w-full overflow-hidden rounded-2xl border border-[#E3E6F3] bg-[#EEF2F9] select-none ${
          readOnly ? '' : 'cursor-crosshair'
        }`}
      >
        {/* Crisp stylized offline-safe urban vector map canvas */}
        <svg viewBox="0 0 600 320" className="h-full w-full object-cover" aria-hidden="true">
          <rect width="600" height="320" fill="#EDF1F7" />
          {/* Park & Green Blocks */}
          <rect x="45" y="30" width="90" height="65" rx="14" fill="#D9F2DF" />
          <rect x="440" y="190" width="110" height="80" rx="16" fill="#D9F2DF" />
          <rect x="260" y="210" width="70" height="55" rx="12" fill="#E3F5E7" />
          {/* City Blocks */}
          <rect x="165" y="42" width="110" height="72" rx="10" fill="#E3E7F0" />
          <rect x="310" y="42" width="120" height="72" rx="10" fill="#E3E7F0" />
          <rect x="455" y="42" width="100" height="105" rx="10" fill="#E3E7F0" />
          <rect x="55" y="140" width="95" height="90" rx="10" fill="#E3E7F0" />
          <rect x="175" y="140" width="75" height="60" rx="10" fill="#E3E7F0" />
          <rect x="345" y="140" width="85" height="60" rx="10" fill="#E3E7F0" />
          {/* Major Boulevards */}
          <path d="M0 125 L600 125" stroke="#FFFFFF" strokeWidth="14" />
          <path d="M0 125 L600 125" stroke="#F8D88A" strokeWidth="5" strokeDasharray="1 0" opacity="0.65" />
          <path d="M295 0 L295 320" stroke="#FFFFFF" strokeWidth="13" />
          <path d="M155 0 L155 320" stroke="#FFFFFF" strokeWidth="8" />
          <path d="M442 0 L442 320" stroke="#FFFFFF" strokeWidth="9" />
          <path d="M0 245 L600 220" stroke="#FFFFFF" strokeWidth="9" />
          <path d="M0 32 L600 32" stroke="#FFFFFF" strokeWidth="7" />
          {/* Roundabout */}
          <circle cx="295" cy="125" r="18" fill="#EDF1F7" stroke="#FFFFFF" strokeWidth="8" />
          <circle cx="442" cy="125" r="12" fill="#EDF1F7" stroke="#FFFFFF" strokeWidth="6" />
          {/* Delivery Radius Ring */}
          <circle cx="300" cy="160" r="115" fill="#3A4BA8" fillOpacity="0.06" stroke="#3A4BA8" strokeOpacity="0.28" strokeDasharray="6 6" strokeWidth="1.5" />
          {/* Street Labels */}
          <text x="200" y="129" fill="#5F5E62" fontSize="11" fontWeight="600">بلوار جمهوری</text>
          <text x="360" y="129" fill="#5F5E62" fontSize="11" fontWeight="600">خیابان شفا</text>
          <text x="72" y="238" fill="#767680" fontSize="10">هزارویک‌شب</text>
          <text x="462" y="96" fill="#767680" fontSize="10">بلوار جهاد</text>
        </svg>

        {/* Store Location Pin */}
        <div
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: '50%', top: '50%' }}
        >
          <div className="flex items-center gap-1 rounded-full bg-[#FFBB18] px-2.5 py-1 text-[11px] font-bold text-[#271900] shadow-md ring-2 ring-white">
            <Store className="h-3.5 w-3.5" />
            <span>فودکس</span>
          </div>
        </div>

        {/* Customer Selected Pin */}
        {!readOnly && (
          <div
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-full transition-all duration-200"
            style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
          >
            <div className="flex flex-col items-center">
              <div className="mb-1 whitespace-nowrap rounded-full bg-[#3A4BA8] px-2 py-0.5 text-[10px] font-bold text-white shadow">
                محل تحویل شما
              </div>
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#BA1A20] text-white shadow-lg ring-2 ring-white">
                <MapPin className="h-4 w-4" />
              </div>
            </div>
          </div>
        )}

        {/* GPS Quick Button */}
        {!readOnly && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handlePreset(CITY_ZONES[0]);
            }}
            className="absolute bottom-3 left-3 flex items-center gap-1 rounded-xl bg-white/95 px-2.5 py-1.5 text-xs font-medium text-[#3A4BA8] shadow-md hover:bg-white"
          >
            <Crosshair className="h-3.5 w-3.5" />
            <span>موقعیت فعلی من</span>
          </button>
        )}

        {/* Live Coordinates & Distance Pill */}
        <div className="pointer-events-none absolute top-3 right-3 flex items-center gap-1.5 rounded-xl bg-white/95 px-2.5 py-1 text-[11px] text-[#1B1B21] shadow-sm">
          <Navigation className="h-3.5 w-3.5 text-[#3A4BA8]" />
          <span>
            {readOnly
              ? 'بلوار جمهوری، نبش کوچه ۱۲'
              : `فاصله ${toPersianDigits(metrics.distKm)} کیلومتر • پیک ${formatToman(metrics.deliveryFee)}`}
          </span>
        </div>
      </div>

      {!readOnly && (
        <div className="space-y-1.5">
          <p className="text-[11px] text-[#767680]">
            روی نقشه کلیک کنید یا یکی از محدوده‌های سریع زیر را انتخاب کنید (هزینه پیک خودکار محاسبه می‌شود):
          </p>
          <div className="flex gap-1.5 overflow-x-auto pb-1 hide-scrollbar">
            {CITY_ZONES.map((z) => (
              <button
                key={z.id}
                type="button"
                onClick={() => handlePreset(z)}
                className="shrink-0 rounded-full border border-[#E3E6F3] bg-[#F5F6FB] px-2.5 py-1 text-xs font-medium text-[#46464F] transition-colors hover:border-[#3A4BA8] hover:bg-[#EFF2FF] hover:text-[#3A4BA8]"
              >
                {z.zone}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
