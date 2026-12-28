import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface AdaptiveSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  fullHeight?: boolean;
  zIndexClass?: string;
}

export const AdaptiveSheet: React.FC<AdaptiveSheetProps> = ({
  open,
  onClose,
  title,
  children,
  footer,
  fullHeight = false,
  zIndexClass = 'z-50',
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className={`fixed inset-0 ${zIndexClass} flex items-end justify-center bg-black/45 backdrop-blur-[2px] animate-fade-in`}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`max-w-app flex w-full flex-col bg-white shadow-2xl animate-sheet-up ${
          fullHeight
            ? 'h-[100dvh] rounded-none'
            : 'max-h-[88dvh] rounded-t-3xl'
        }`}
      >
        {/* Sticky Header matching Zoodex bottom sheet (safe-area top protected when fullHeight) */}
        <div
          className={`flex shrink-0 items-center justify-between border-b border-[#F3F0F4] bg-white px-4 ${
            fullHeight
              ? 'min-h-[calc(56px+env(safe-area-inset-top))] pt-[env(safe-area-inset-top)]'
              : 'h-14 rounded-t-3xl'
          }`}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-[#46464F] transition-colors hover:bg-[#F5F6FB]"
          >
            <X className="h-5 w-5" />
          </button>
          <h2 className="truncate text-base font-bold text-[#1B1B21]">{title}</h2>
          <div className="w-9" />
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">{children}</div>

        {/* Optional Sticky Footer */}
        {footer && (
          <div className="shrink-0 border-t border-[#EAEDEF] bg-white px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">{footer}</div>
        )}
      </div>
    </div>
  );
};
