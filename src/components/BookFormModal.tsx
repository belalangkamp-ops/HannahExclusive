import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BOOK_COLORS, type MediaItem, type PictureBook } from '../types/studio';

interface BookFormModalProps {
  open: boolean;
  initialBook?: PictureBook | null;
  availableImages?: MediaItem[];
  onClose: () => void;
  onSave: (payload: {
    title: string;
    color: string;
    note: string;
    coverMediaId?: string;
  }) => void;
}

export function BookFormModal({
  open,
  initialBook,
  availableImages = [],
  onClose,
  onSave,
}: BookFormModalProps) {
  const [title, setTitle] = useState('');
  const [color, setColor] = useState(BOOK_COLORS[0].hex);
  const [note, setNote] = useState('');
  const [coverMediaId, setCoverMediaId] = useState<string | undefined>(undefined);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setTitle(initialBook?.title ?? '');
    setColor(initialBook?.color ?? BOOK_COLORS[0].hex);
    setNote(initialBook?.note ?? '');
    setCoverMediaId(initialBook?.coverMediaId);
    setError('');
  }, [open, initialBook]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Bitte gib deinem Bilderbuch einen Titel.');
      return;
    }
    onSave({
      title: trimmed,
      color,
      note: note.trim(),
      coverMediaId,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#090910]/72 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-form-title"
    >
      <div className="rgb-flow-surface neon-brutalist-card max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl p-6 text-white">
        <div className="flex items-start justify-between gap-4">
          <h2
            id="book-form-title"
            className="font-display text-2xl font-light italic text-white"
          >
            {initialBook ? 'Bilderbuch bearbeiten' : 'Neues Bilderbuch'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fenster schließen"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#B4BBCB] hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          <div>
            <label
              htmlFor="book-title-input"
              className="block font-sans text-sm font-semibold text-white"
            >
              Titel des Bilderbuchs
            </label>
            <input
              id="book-title-input"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder="z. B. Meine Lieblingstiere"
              maxLength={80}
              autoFocus
              className="mt-1.5 w-full rounded-xl border border-[#424661] bg-[#161826] px-3.5 py-2.5 text-sm text-white placeholder:text-[#8E95A8] focus:border-[#E845BF] focus:outline-none"
            />
            {error && (
              <p className="mt-1.5 text-xs font-medium text-[#FF8787]" role="alert">
                {error}
              </p>
            )}
          </div>

          <div>
            <span className="block font-sans text-sm font-semibold text-white">
              Farbe für den Einband
            </span>
            <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-8">
              {BOOK_COLORS.map((swatch) => {
                const selected = color.toLowerCase() === swatch.hex.toLowerCase();
                return (
                  <button
                    key={swatch.id}
                    type="button"
                    aria-label={`Farbe ${swatch.label}`}
                    aria-pressed={selected}
                    onClick={() => setColor(swatch.hex)}
                    className={`flex h-10 w-full items-center justify-center rounded-lg border transition-transform ${
                      selected
                        ? 'scale-105 border-white ring-2 ring-[#E845BF]'
                        : 'border-white/20 hover:scale-105'
                    }`}
                    style={{ backgroundColor: swatch.hex }}
                    title={swatch.label}
                  >
                    {selected && (
                      <span className="h-2.5 w-2.5 rounded-full bg-white shadow-sm" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="book-note-input"
              className="block font-sans text-sm font-semibold text-white"
            >
              Kurze Notiz <span className="font-normal text-[#B4BBCB]">(freiwillig)</span>
            </label>
            <textarea
              id="book-note-input"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              maxLength={300}
              placeholder="Worum geht es in diesem Bilderbuch?"
              className="mt-1.5 w-full resize-none rounded-xl border border-[#424661] bg-[#161826] px-3.5 py-2.5 text-sm text-white placeholder:text-[#8E95A8] focus:border-[#E845BF] focus:outline-none"
            />
          </div>

          {availableImages.length > 0 && (
            <div>
              <span className="block font-sans text-sm font-semibold text-white">
                Titelbild wählen <span className="font-normal text-[#B4BBCB]">(freiwillig)</span>
              </span>
              <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-5">
                <button
                  type="button"
                  onClick={() => setCoverMediaId(undefined)}
                  className={`flex aspect-square items-center justify-center rounded-lg border text-xs font-medium transition-colors ${
                    !coverMediaId
                      ? 'border-[#E845BF] bg-[#DB2777]/25 text-white'
                      : 'border-[#3E425D] bg-[#161826] text-[#B4BBCB] hover:border-[#6C7399]'
                  }`}
                >
                  Nur Farbe
                </button>
                {availableImages.slice(0, 9).map((img) => {
                  const selected = coverMediaId === img.id;
                  return (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => setCoverMediaId(img.id)}
                      aria-label={`Titelbild ${img.name}`}
                      className={`aspect-square overflow-hidden rounded-lg border transition-all ${
                        selected
                          ? 'border-2 border-[#E845BF] ring-2 ring-[#E845BF]/35'
                          : 'border-[#3E425D] hover:border-white/50'
                      }`}
                    >
                      <img
                        src={img.dataUrl}
                        alt={img.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] whitespace-nowrap rounded-xl border border-[#424661] bg-[#25283A] px-4 py-2 text-sm font-medium text-white hover:bg-[#2F3349]"
            >
              Abbrechen
            </button>
            <button
              type="submit"
              className="y2k-gloss-btn min-h-[40px] whitespace-nowrap rounded-xl px-5 py-2 text-sm font-semibold text-white"
            >
              {initialBook ? 'Änderungen speichern' : 'Bilderbuch erstellen'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
