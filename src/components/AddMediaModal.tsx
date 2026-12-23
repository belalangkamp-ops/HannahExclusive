import { ClipboardPaste, Search, UploadCloud, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { CatalogImage } from '../types/studio';
import { ClipboardPanel } from './ClipboardPanel';
import { ImageSearchPanel } from './ImageSearchPanel';

export type AddMediaMode = 'search' | 'clipboard' | 'upload';

interface AddMediaModalProps {
  open: boolean;
  initialMode?: AddMediaMode;
  bookTitle: string;
  onClose: () => void;
  onAddCatalogImages: (images: CatalogImage[]) => Promise<void>;
  onAddClipboardBlobs: (items: Array<{ blob: Blob; label: string }>) => Promise<void>;
  onUploadFiles: (files: File[]) => Promise<void>;
}

export function AddMediaModal({
  open,
  initialMode = 'search',
  bookTitle,
  onClose,
  onAddCatalogImages,
  onAddClipboardBlobs,
  onUploadFiles,
}: AddMediaModalProps) {
  const [mode, setMode] = useState<AddMediaMode>(initialMode);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (open) setMode(initialMode);
  }, [open, initialMode]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploading(true);
    try {
      await onUploadFiles(Array.from(fileList));
      onClose();
    } finally {
      setUploading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#090912]/78 p-2 backdrop-blur-sm sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-media-title"
    >
      <div className="rgb-flow-surface neon-brutalist-card flex h-[min(860px,92vh)] w-full max-w-5xl flex-col overflow-hidden rounded-2xl text-white">
        {/* Top Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/12 px-5 py-3.5 sm:px-6">
          <div className="min-w-0">
            <h2
              id="add-media-title"
              className="font-display truncate text-2xl font-light italic text-white"
            >
              Bilder & PDFs hinzufügen
            </h2>
            <p className="truncate font-sans text-xs text-[#C2C8D6]">
              Für „{bookTitle}“
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fenster schließen"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#C2C8D6] hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 3 Clear Input Method Switcher */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-white/12 bg-[#161826] px-5 py-2 sm:px-6">
          <button
            type="button"
            onClick={() => setMode('search')}
            className={`inline-flex min-h-[38px] shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3.5 text-sm font-semibold transition-all ${
              mode === 'search'
                ? 'bg-[#DB2777] text-white shadow-[0_0_12px_rgba(232,69,191,0.45)]'
                : 'text-[#C2C8D6] hover:bg-white/5 hover:text-white'
            }`}
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>Bildersuche</span>
          </button>

          <button
            type="button"
            onClick={() => setMode('clipboard')}
            className={`inline-flex min-h-[38px] shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3.5 text-sm font-semibold transition-all ${
              mode === 'clipboard'
                ? 'bg-[#DB2777] text-white shadow-[0_0_12px_rgba(232,69,191,0.45)]'
                : 'text-[#C2C8D6] hover:bg-white/5 hover:text-white'
            }`}
          >
            <ClipboardPaste className="h-4 w-4" aria-hidden="true" />
            <span>Aus Zwischenablage einfügen</span>
          </button>

          <button
            type="button"
            onClick={() => setMode('upload')}
            className={`inline-flex min-h-[38px] shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3.5 text-sm font-semibold transition-all ${
              mode === 'upload'
                ? 'bg-[#DB2777] text-white shadow-[0_0_12px_rgba(232,69,191,0.45)]'
                : 'text-[#C2C8D6] hover:bg-white/5 hover:text-white'
            }`}
          >
            <UploadCloud className="h-4 w-4" aria-hidden="true" />
            <span>Datei hochladen</span>
          </button>
        </div>

        {/* Active Method Content */}
        <div className="min-h-0 flex-1">
          {mode === 'search' && (
            <ImageSearchPanel
              onCancel={onClose}
              onConfirmSelection={async (selected) => {
                await onAddCatalogImages(selected);
                onClose();
              }}
            />
          )}

          {mode === 'clipboard' && (
            <ClipboardPanel
              onCancel={onClose}
              onImportBlobs={async (blobs) => {
                await onAddClipboardBlobs(blobs);
                onClose();
              }}
            />
          )}

          {mode === 'upload' && (
            <div className="flex h-full flex-col justify-between p-5 sm:p-8">
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                  void handleFiles(e.dataTransfer.files);
                }}
                className={`flex flex-1 flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${
                  dragActive
                    ? 'border-[#E845BF] bg-[#DB2777]/20'
                    : 'border-[#454965] bg-[#161826]'
                }`}
              >
                <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#e845bf] to-[#e2983d] text-white shadow-[0_0_18px_rgba(232,69,191,0.4)]">
                  <UploadCloud className="h-7 w-7" aria-hidden="true" />
                </div>
                <h3 className="font-display mt-5 text-2xl font-light italic text-white">
                  Bilder oder PDFs vom Gerät wählen
                </h3>
                <p className="mt-2 max-w-md text-sm text-[#C2C8D6]">
                  Ziehe eine oder mehrere Dateien hierher oder klicke auf den Knopf.
                  Unterstützt werden JPG, PNG, WebP, GIF, SVG und PDF-Dateien.
                </p>

                <label className="y2k-gloss-btn mt-6 inline-flex min-h-[44px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-6 py-2.5 text-sm font-semibold text-white">
                  <UploadCloud className="h-4 w-4" aria-hidden="true" />
                  <span>{uploading ? 'Wird geladen…' : 'Dateien auswählen'}</span>
                  <input
                    type="file"
                    multiple
                    accept="image/*,application/pdf,.pdf"
                    disabled={uploading}
                    className="sr-only"
                    onChange={(e) => {
                      void handleFiles(e.target.files);
                      e.target.value = '';
                    }}
                  />
                </label>

                <p className="mt-4 font-sans text-xs text-[#B4BBCB]">
                  Alles bleibt nur lokal in deinem Browser gespeichert.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
