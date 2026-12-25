import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export interface ToastItem {
  id: string;
  title: string;
  message: string;
  tone?: 'jungle' | 'gold' | 'sunset' | 'teal';
}

interface ToastProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

const TONE_ACCENT = {
  jungle: 'bg-[#2f8f4e] text-[#fbf4e4]',
  gold: 'bg-[#e8a317] text-[#1d2433]',
  sunset: 'bg-[#e2552d] text-[#fbf4e4]',
  teal: 'bg-[#0f7c8c] text-[#fbf4e4]',
};

export const Toast: React.FC<ToastProps> = ({ toasts, onDismiss }) => {
  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <SingleToast key={toast.id} toast={toast} onDismiss={onDismiss} />
        ))}
      </AnimatePresence>
    </div>
  );
};

const SingleToast: React.FC<{ toast: ToastItem; onDismiss: (id: string) => void }> = ({
  toast,
  onDismiss,
}) => {
  useEffect(() => {
    const timer = window.setTimeout(() => onDismiss(toast.id), 4200);
    return () => window.clearTimeout(timer);
  }, [toast.id, onDismiss]);

  const toneClass = TONE_ACCENT[toast.tone || 'jungle'];

  return (
    <motion.div
      initial={{ opacity: 0, y: 18, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 12, scale: 0.96 }}
      transition={{ duration: 0.18 }}
      className="pointer-events-auto paper-grain rounded-2xl border border-[#1d2433]/15 shadow-[0_6px_16px_-8px_rgba(29,36,51,0.30)] overflow-hidden flex items-stretch"
    >
      <div className={`px-3 flex items-center justify-center font-display font-extrabold text-base border-r border-[#1d2433]/10 ${toneClass}`}>
        ★
      </div>
      <div className="p-3 flex-1 min-w-0">
        <p className="font-display font-extrabold text-sm text-[#1d2433] truncate">
          {toast.title}
        </p>
        <p className="text-xs font-semibold text-[#1d2433]/80 mt-0.5 leading-snug">
          {toast.message}
        </p>
      </div>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss notification"
        className="px-2.5 text-[#1d2433]/60 hover:text-[#1d2433] transition-colors cursor-pointer"
      >
        <X className="w-4 h-4" />
      </button>
    </motion.div>
  );
};
