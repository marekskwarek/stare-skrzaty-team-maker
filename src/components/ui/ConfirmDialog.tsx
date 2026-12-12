import { AlertTriangle } from 'lucide-react';
import { Button } from './Button';
import { Modal } from './Modal';

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary';
}

/**
 * Responsywny dialog potwierdzenia nieodwracalnych akcji (usuwanie, reset statystyk, archiwizacja).
 */
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Potwierdź',
  cancelLabel = 'Anuluj',
  variant = 'danger',
}: ConfirmDialogProps) {
  const iconTone =
    variant === 'danger'
      ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/35'
      : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/35';

  return (
    <Modal open={open} onClose={onClose} title={title} size="md">
      <div className="flex items-start gap-3">
        <div className={`p-2.5 rounded-lg border shrink-0 ${iconTone}`}>
          <AlertTriangle className="w-5 h-5" />
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">{message}</p>
      </div>
      <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
        <Button variant="outline" onClick={onClose} className="w-full sm:w-auto">
          {cancelLabel}
        </Button>
        <Button
          variant={variant}
          className="w-full sm:w-auto"
          onClick={() => {
            onConfirm();
            onClose();
          }}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
