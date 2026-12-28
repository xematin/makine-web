import React from 'react';
import { Minus } from 'lucide-react';
import { toPersianDigits } from '../../utils/persian';
import { ZoodexIcon } from './ZoodexIcon';

interface QuantityStepperProps {
  quantity: number;
  onAdd: () => void;
  onIncrement: () => void;
  onDecrement: () => void;
  disabled?: boolean;
  size?: 'md' | 'sm';
  addLabel?: string;
}

export const QuantityStepper: React.FC<QuantityStepperProps> = ({
  quantity,
  onAdd,
  onIncrement,
  onDecrement,
  disabled = false,
  size = 'md',
  addLabel = 'افزودن',
}) => {
  if (disabled) {
    return (
      <span className="inline-flex h-10 w-32 items-center justify-center rounded-2xl bg-[#EFF1F8] text-xs font-medium text-[#767680]">
        ناموجود
      </span>
    );
  }

  if (quantity <= 0) {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onAdd();
        }}
        className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-2xl border border-[#00105B] bg-white font-medium text-[#00105B] transition-colors hover:bg-[#EFF2FF] active:scale-[0.98] ${
          size === 'sm' ? 'h-9 w-24 text-xs sm:w-28' : 'h-10 w-28 text-xs sm:w-32 sm:text-sm'
        }`}
      >
        <ZoodexIcon name="plus.svg" className="to-on-primary-filter h-3.5 w-3.5" />
        <span>{addLabel}</span>
      </button>
    );
  }

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className={`inline-flex shrink-0 items-center justify-between rounded-2xl bg-white px-0.5 ${
        size === 'sm' ? 'h-8 w-24 sm:w-28' : 'h-10 w-28 sm:w-32'
      }`}
    >
      <button
        type="button"
        aria-label="افزایش تعداد"
        onClick={onIncrement}
        className={`flex items-center justify-center rounded-lg bg-[#EFF1F8] text-[#00105B] transition-colors hover:bg-[#DEE0FF] active:scale-95 ${
          size === 'sm' ? 'h-7 w-8' : 'h-9 w-9'
        }`}
      >
        <ZoodexIcon name="plus-prime.svg" className="h-4 w-4" />
      </button>

      <span className="min-w-[2ch] text-center text-sm font-bold text-[#1B1B21]">
        {toPersianDigits(quantity)}
      </span>

      <button
        type="button"
        aria-label={quantity === 1 ? 'حذف از سبد خرید' : 'کاهش تعداد'}
        onClick={onDecrement}
        className={`flex items-center justify-center rounded-lg bg-[#EFF1F8] text-[#00105B] transition-colors hover:bg-[#DEE0FF] active:scale-95 ${
          size === 'sm' ? 'h-7 w-8' : 'h-9 w-9'
        }`}
      >
        {quantity === 1 ? (
          <ZoodexIcon name="trash.svg" className="to-primary-filter h-4 w-4" />
        ) : (
          <Minus className="h-4 w-4 text-[#3A4BA8]" />
        )}
      </button>
    </div>
  );
};
