import React from 'react';
import { toEnglishDigits, toPersianDigits } from '../../utils/persian';

interface FormattedNumberInputProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  suffix?: string;
  placeholder?: string;
  ariaLabel?: string;
  size?: 'sm' | 'md';
  allowZero?: boolean;
  className?: string;
}

/**
 * Formatted numeric input with live thousand separators (e.g. ۲۱۰,۰۰۰)
 * and zero browser spin arrows. Accepts Persian & English digits seamlessly.
 */
export const FormattedNumberInput: React.FC<FormattedNumberInputProps> = ({
  value,
  onChange,
  min = 0,
  max,
  suffix,
  placeholder = '۰',
  ariaLabel,
  size = 'md',
  allowZero = true,
  className = '',
}) => {
  const displayValue =
    value === 0 && !allowZero
      ? ''
      : toPersianDigits(Math.max(0, Math.round(value || 0)).toLocaleString('en-US'));

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawDigits = toEnglishDigits(e.target.value).replace(/[^\d]/g, '');
    if (!rawDigits) {
      onChange(allowZero ? Math.max(0, min) : 0);
      return;
    }
    let parsed = Number(rawDigits);
    if (!Number.isFinite(parsed)) return;
    if (typeof max === 'number' && parsed > max) parsed = max;
    if (parsed < min && rawDigits.length >= String(min).length) parsed = min;
    onChange(parsed);
  };

  return (
    <div
      className={`flex items-center overflow-hidden rounded-2xl border border-[#E3E6F3] bg-[#F8F9FA] transition-all focus-within:border-[#3A4BA8] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#DEE0FF] ${
        size === 'sm' ? 'h-9' : 'h-11'
      } ${className}`}
    >
      <input
        type="text"
        inputMode="numeric"
        aria-label={ariaLabel}
        value={displayValue}
        placeholder={placeholder}
        onChange={handleChange}
        className={`is-ltr h-full w-full min-w-0 flex-1 bg-transparent text-left font-bold text-[#1B1B21] placeholder:text-[#ACAAAF] focus:outline-none ${
          size === 'sm' ? 'px-2.5 text-xs' : 'px-3 text-sm'
        }`}
      />
      {suffix && (
        <span
          className={`shrink-0 border-r border-[#E3E6F3] bg-white/70 font-medium text-[#767680] ${
            size === 'sm' ? 'px-2 py-1 text-[10px]' : 'px-3 py-1.5 text-[11px]'
          }`}
        >
          {suffix}
        </span>
      )}
    </div>
  );
};
