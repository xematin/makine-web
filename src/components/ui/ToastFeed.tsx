import React from 'react';
import { BellRing, CheckCircle2, Info, MessageSquareText, X } from 'lucide-react';
import { useApp } from '../../store/AppContext';

export const ToastFeed: React.FC = () => {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed top-[calc(72px+env(safe-area-inset-top))] left-1/2 z-[95] flex w-full max-w-[440px] -translate-x-1/2 flex-col gap-2 px-3"
      aria-live="polite"
    >
      {toasts.map((t) => {
        const styles =
          t.variant === 'sms'
            ? 'border-[#BAC3FF] bg-[#F8F8FF] text-[#00105B]'
            : t.variant === 'success'
            ? 'border-[#BCF0B4] bg-[#F2FFF0] text-[#002204]'
            : t.variant === 'warning'
            ? 'border-[#FFDEA7] bg-[#FFFBF2] text-[#5E4200]'
            : 'border-[#E3E6F3] bg-white text-[#1B1B21]';

        return (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-2.5 rounded-2xl border p-3 shadow-lg animate-modal-in ${styles}`}
          >
            <div className="mt-0.5 shrink-0">
              {t.variant === 'sms' ? (
                <MessageSquareText className="h-4 w-4 text-[#3A4BA8]" />
              ) : t.variant === 'success' ? (
                <CheckCircle2 className="h-4 w-4 text-[#3B6939]" />
              ) : t.variant === 'warning' ? (
                <BellRing className="h-4 w-4 text-[#E37100]" />
              ) : (
                <Info className="h-4 w-4 text-[#3A4BA8]" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold">{t.title}</div>
              {t.description && (
                <p className="mt-0.5 text-[11px] leading-relaxed opacity-85">{t.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="بستن اعلان"
              className="shrink-0 rounded-lg p-1 opacity-60 hover:bg-black/5 hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
