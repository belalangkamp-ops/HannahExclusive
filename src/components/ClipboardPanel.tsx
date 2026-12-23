import { Check, ClipboardPaste, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { createId } from '../utils/ids';

export interface PastedPreview {
  id: string;
  blob: Blob;
  previewUrl: string;
  label: string;
}

interface ClipboardPanelProps {
  onImportBlobs: (items: Array<{ blob: Blob; label: string }>) => Promise<void>;
  onCancel: () => void;
}

export function ClipboardPanel({ onImportBlobs, onCancel }: ClipboardPanelProps) {
  const [previews, setPreviews] = useState<PastedPreview[]>([]);
  const [feedback, setFeedback] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [busy, setBusy] = useState(false);

  const addBlob = useCallback((blob: Blob, label?: string) => {
    const previewUrl = URL.createObjectURL(blob);
    setPreviews((prev) => [
      ...prev,
      {
        id: createId('clip'),
        blob,
        previewUrl,
        label: label || `Zwischenablage ${prev.length + 1}`,
      },
    ]);
    setError('');
    setFeedback('Bild wurde aus der Zwischenablage erkannt.');
  }, []);

  useEffect(() => {
    return () => {
      previews.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      let found = false;
      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            addBlob(file, file.name ? file.name.replace(/\.\w+$/, '') : undefined);
            found = true;
          }
        }
      }
      if (!found) {
        setError('In der Zwischenablage wurde kein Bild gefunden. Kopiere zuerst ein Bild (Rechtsklick → Bild kopieren oder Screenshot).');
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [addBlob]);

  const handleReadClipboardButton = async () => {
    setError('');
    setFeedback('');

    if (!navigator.clipboard || typeof navigator.clipboard.read !== 'function') {
      setError(
        'Dein Browser erlaubt das direkte Auslesen per Knopf hier nicht. Drücke einfach Strg+V (oder Cmd+V auf dem Mac), während dieses Fenster offen ist.',
      );
      return;
    }

    try {
      const items = await navigator.clipboard.read();
      let found = false;
      for (const clipboardItem of items) {
        const imageType = clipboardItem.types.find((type) =>
          type.startsWith('image/'),
        );
        if (imageType) {
          const blob = await clipboardItem.getType(imageType);
          addBlob(blob);
          found = true;
        }
      }
      if (!found) {
        setError(
          'In der Zwischenablage liegt gerade kein Bild. Kopiere zuerst ein Bild oder mache einen Screenshot und versuche es erneut.',
        );
      }
    } catch {
      setError(
        'Zugriff auf die Zwischenablage wurde abgelehnt oder blockiert. Drücke stattdessen einfach Strg+V (oder Cmd+V), um das Bild hier einzufügen.',
      );
    }
  };

  const removePreview = (id: string) => {
    setPreviews((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
  };

  const handleConfirm = async () => {
    if (previews.length === 0) return;
    setBusy(true);
    try {
      await onImportBlobs(previews.map((p) => ({ blob: p.blob, label: p.label })));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-6">
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#454965] bg-[#161826] px-6 py-10 text-center">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#e845bf] to-[#d7266e] text-white shadow-[0_0_16px_rgba(232,69,191,0.4)]">
            <ClipboardPaste className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="font-display mt-4 text-2xl font-light italic text-white">
            Bild aus Zwischenablage einfügen
          </h3>
          <p className="mt-2 max-w-md text-sm text-[#C2C8D6]">
            Kopiere ein Bild oder mache einen Screenshot. Klicke dann auf den
            Knopf unten oder drücke einfach <strong className="font-semibold text-white">Strg + V</strong>{' '}
            (auf dem Mac: Cmd + V).
          </p>

          <button
            type="button"
            onClick={handleReadClipboardButton}
            className="y2k-gloss-btn mt-5 inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-xl px-5 py-2 text-sm font-semibold text-white"
          >
            <ClipboardPaste className="h-4 w-4" aria-hidden="true" />
            <span>Aus Zwischenablage einfügen</span>
          </button>

          {feedback && !error && (
            <p className="mt-3 text-xs font-medium text-[#69DB7C]" role="status">
              {feedback}
            </p>
          )}
          {error && (
            <p className="mt-3 max-w-md text-xs font-medium text-[#FF8787]" role="alert">
              {error}
            </p>
          )}
        </div>

        {previews.length > 0 && (
          <div className="mt-6">
            <h4 className="font-sans text-sm font-semibold text-white">
              Bereit zum Übernehmen ({previews.length})
            </h4>
            <div className="mt-3 grid grid-cols-2 gap-3.5 sm:grid-cols-3">
              {previews.map((item) => (
                <div
                  key={item.id}
                  className="relative overflow-hidden rounded-xl border border-[#3E425D] bg-[#1B1E2E]"
                >
                  <img
                    src={item.previewUrl}
                    alt={item.label}
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <div className="flex items-center justify-between gap-2 px-2.5 py-2">
                    <span className="truncate font-sans text-xs font-medium text-white">
                      {item.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => removePreview(item.id)}
                      aria-label={`${item.label} entfernen`}
                      className="rounded p-1 text-[#B4BBCB] hover:bg-[#C92A2A]/25 hover:text-[#FFA8A8]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-end gap-2.5 border-t border-white/12 bg-[#1A1C2A] px-5 py-3.5 sm:px-6">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-[40px] whitespace-nowrap rounded-xl border border-[#454965] bg-[#25283A] px-4 py-2 text-sm font-medium text-white hover:bg-[#2F334A]"
        >
          Abbrechen
        </button>
        <button
          type="button"
          disabled={previews.length === 0 || busy}
          onClick={handleConfirm}
          className="y2k-gloss-btn inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-xl px-5 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Check className="h-4 w-4" aria-hidden="true" />
          <span>
            {busy
              ? 'Wird gespeichert…'
              : previews.length > 0
                ? `In Bilderbuch übernehmen (${previews.length})`
                : 'In Bilderbuch übernehmen'}
          </span>
        </button>
      </div>
    </div>
  );
}
