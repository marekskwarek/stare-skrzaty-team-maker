import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  size?: 'md' | 'lg' | 'xl';
}

const SIZE_CLASSES = {
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

/**
 * Responsywne okno modalne z efektem szkła i zamykaniem klawiszem Escape oraz kliknięciem tła.
 */
export function Modal({ open, onClose, title, children, size = 'lg' }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-[#050A1F]/75 backdrop-blur-md overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={`relative z-10 w-[95vw] sm:w-full ${SIZE_CLASSES[size]} max-h-[90vh] overflow-y-auto rounded-xl border border-[#CBD5E1] dark:border-[#1E2E68] bg-white dark:bg-[#0B1333]/95 dark:backdrop-blur-xl shadow-2xl flex flex-col`}
      >
        <div className="h-0.5 w-full bg-gradient-to-r from-[#2563EB] via-[#38BDF8] to-indigo-500 shrink-0" />
        <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-[#CBD5E1]/80 dark:border-[#1E2E68] shrink-0">
          <h3 className="font-heading text-base md:text-lg font-bold uppercase tracking-wider text-foreground truncate">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] inline-flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-blue-500/10 transition-colors shrink-0"
            aria-label="Zamknij"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-4 sm:p-5 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
