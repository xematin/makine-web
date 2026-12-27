import React, { useEffect, useState } from 'react';
import { toPersianDigits } from '../../utils/persian';

interface CountdownOdometerProps {
  initialSeconds?: number;
  className?: string;
}

export const CountdownOdometer: React.FC<CountdownOdometerProps> = ({
  initialSeconds = 4 * 3600 + 48 * 60 + 25,
  className = '',
}) => {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);

  useEffect(() => {
    const id = setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : initialSeconds));
    }, 1000);
    return () => clearInterval(id);
  }, [initialSeconds]);

  const h = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const m = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const s = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div
      dir="ltr"
      aria-label={`زمان باقی‌مانده ${h}:${m}:${s}`}
      className={`inline-flex items-center gap-0.5 font-bold tracking-wider text-[#1B1B21] ${className}`}
    >
      <span className="inline-block min-w-[1.4ch] text-center">{toPersianDigits(h)}</span>
      <span className="opacity-60">:</span>
      <span className="inline-block min-w-[1.4ch] text-center">{toPersianDigits(m)}</span>
      <span className="opacity-60">:</span>
      <span className="inline-block min-w-[1.4ch] text-center transition-all">{toPersianDigits(s)}</span>
    </div>
  );
};
