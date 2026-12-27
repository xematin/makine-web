import React, { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { ZoodexIcon } from './ZoodexIcon';

export interface SelectOption<T extends string = string> {
  value: T;
  label: string;
  description?: string;
  badge?: string;
  image?: string;
}

interface CustomSelectProps<T extends string = string> {
  value: T;
  onChange: (value: T) => void;
  options: SelectOption<T>[];
  placeholder?: string;
  ariaLabel?: string;
  size?: 'sm' | 'md';
  disabled?: boolean;
  className?: string;
}

/**
 * Zoodex-styled custom dropdown replacing ugly native <select> elements everywhere.
 */
export function CustomSelect<T extends string = string>({
  value,
  onChange,
  options,
  placeholder = 'انتخاب کنید...',
  ariaLabel,
  size = 'md',
  disabled = false,
  className = '',
}: CustomSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const [dropUp, setDropUp] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const toggleOpen = () => {
    if (disabled) return;
    if (!open && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      setDropUp(spaceBelow < 240 && rect.top > 240);
    }
    setOpen((prev) => !prev);
  };

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <button
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={toggleOpen}
        className={`flex w-full items-center justify-between gap-2 rounded-2xl border bg-[#F8F9FA] text-right transition-all focus:outline-none ${
          size === 'sm' ? 'h-9 px-2.5 text-[11px]' : 'h-11 px-3.5 text-xs sm:text-sm'
        } ${
          open
            ? 'border-[#3A4BA8] bg-white ring-2 ring-[#DEE0FF]'
            : 'border-[#E3E6F3] hover:border-[#BAC3FF] hover:bg-white'
        } ${disabled ? 'cursor-not-allowed opacity-55' : 'cursor-pointer'}`}
      >
        <span className="flex min-w-0 flex-1 items-center gap-2">
          {selected?.image && (
            <img
              src={selected.image}
              alt=""
              className="h-6 w-6 shrink-0 rounded-lg object-cover ring-1 ring-[#E3E6F3]"
            />
          )}
          <span
            className={`truncate font-medium ${
              selected ? 'text-[#1B1B21]' : 'text-[#767680]'
            }`}
          >
            {selected ? selected.label : placeholder}
          </span>
          {selected?.badge && (
            <span className="shrink-0 rounded-full bg-[#EFF2FF] px-2 py-0.5 text-[10px] font-bold text-[#3A4BA8]">
              {selected.badge}
            </span>
          )}
        </span>

        <span
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg transition-transform duration-200 ${
            open ? 'rotate-180 bg-[#EFF2FF]' : 'bg-white/80'
          }`}
        >
          <ZoodexIcon
            name="chevron-b.svg"
            className={`h-3.5 w-3.5 ${open ? 'to-primary-filter' : 'opacity-65'}`}
          />
        </span>
      </button>

      {open && (
        <div
          role="listbox"
          className={`animate-fade-in absolute right-0 left-0 z-[80] max-h-64 overflow-y-auto rounded-2xl border border-[#DCE1F6] bg-white p-1.5 shadow-[0_14px_34px_rgba(0,16,91,0.14)] ${
            dropUp ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
          }`}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-right transition-colors ${
                  isSelected
                    ? 'bg-[#EFF2FF] text-[#00105B]'
                    : 'text-[#1B1B21] hover:bg-[#F5F6FB]'
                }`}
              >
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  {opt.image && (
                    <img
                      src={opt.image}
                      alt=""
                      className="h-8 w-8 shrink-0 rounded-xl object-cover ring-1 ring-[#E3E6F3]"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`truncate text-xs ${
                          isSelected ? 'font-bold text-[#00105B]' : 'font-medium text-[#1B1B21]'
                        }`}
                      >
                        {opt.label}
                      </span>
                      {opt.badge && (
                        <span className="shrink-0 rounded-full bg-white px-1.5 py-0.5 text-[10px] font-bold text-[#3A4BA8] ring-1 ring-[#DEE0FF]">
                          {opt.badge}
                        </span>
                      )}
                    </div>
                    {opt.description && (
                      <p className="mt-0.5 truncate text-[10px] text-[#767680]">
                        {opt.description}
                      </p>
                    )}
                  </div>
                </div>

                {isSelected && (
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#3A4BA8] text-white">
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
