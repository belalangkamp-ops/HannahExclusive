import { X } from 'lucide-react';
import { useEffect } from 'react';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = 'Löschen',
  cancelLabel = 'Abbrechen',
  destructive = true,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#090910]/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="rgb-flow-surface neon-brutalist-card w-full max-w-md rounded-2xl p-6 text-[#F4F5F8]">
        <div className="flex items-start justify-between gap-4">
          <h2
            id="confirm-modal-title"
            className="font-display text-2xl font-light italic text-white"
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Schließen"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#B4BBCB] hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[#C5CAD8]">
          {description}
        </p>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[40px] whitespace-nowrap rounded-xl border border-[#424661] bg-[#25283A] px-4 py-2 text-sm font-medium text-[#F4F5F8] transition-colors hover:bg-[#2F3349]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`min-h-[40px] whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold text-white transition-all ${
              destructive
                ? 'bg-[#C92A2A] shadow-[3px_3px_0_rgba(120,15,15,0.85)] hover:bg-[#E03131]'
                : 'y2k-gloss-btn'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
