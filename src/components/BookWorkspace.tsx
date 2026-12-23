import {
  ArrowLeft,
  ClipboardPaste,
  Edit3,
  Eye,
  FileText,
  Image as ImageIcon,
  LayoutGrid,
  Search,
  Star,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type {
  BookDetailTab,
  BookPage,
  MediaItem,
  PictureBook,
} from '../types/studio';
import { formatBytes } from '../utils/backup';
import { formatGermanDate } from '../utils/ids';
import type { AddMediaMode } from './AddMediaModal';
import { PageEditor } from './PageEditor';
import { PdfViewerModal } from './PdfViewerModal';

interface BookWorkspaceProps {
  book: PictureBook;
  mediaItems: MediaItem[];
  pages: BookPage[];
  activeTab: BookDetailTab;
  onChangeTab: (tab: BookDetailTab) => void;
  onBack: () => void;
  onEditBook: () => void;
  onOpenAddMedia: (mode: AddMediaMode) => void;
  onSetCover: (mediaId: string) => void;
  onDeleteMedia: (item: MediaItem) => void;
  onSavePage: (page: BookPage) => void;
  onCreatePage: () => void;
  onDuplicatePage: (page: BookPage) => void;
  onDeletePage: (pageId: string) => void;
  onNotify: (text: string, tone?: 'info' | 'success' | 'error') => void;
}

export function BookWorkspace({
  book,
  mediaItems,
  pages,
  activeTab,
  onChangeTab,
  onBack,
  onEditBook,
  onOpenAddMedia,
  onSetCover,
  onDeleteMedia,
  onSavePage,
  onCreatePage,
  onDuplicatePage,
  onDeletePage,
  onNotify,
}: BookWorkspaceProps) {
  const [viewerImage, setViewerImage] = useState<MediaItem | null>(null);
  const [viewerPdf, setViewerPdf] = useState<MediaItem | null>(null);

  const images = mediaItems.filter((item) => item.kind === 'image');
  const pdfs = mediaItems.filter((item) => item.kind === 'pdf');

  useEffect(() => {
    if (!viewerImage) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setViewerImage(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [viewerImage]);

  return (
    <main className="mx-auto max-w-6xl px-4 pt-6 pb-20 sm:px-6 lg:px-8">
      {/* Book Header */}
      <div className="no-print">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[36px] items-center gap-1.5 font-sans text-sm font-medium text-[#C5CAD8] transition-colors hover:text-[#F9A8D4]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Zurück zu den Bilderbüchern</span>
        </button>

        <div className="mt-4 flex flex-col justify-between gap-4 border-b border-white/15 pb-5 lg:flex-row lg:items-end">
          <div className="flex min-w-0 items-start gap-3.5">
            <span
              aria-hidden="true"
              className="mt-2 h-8 w-3 shrink-0 rounded-full shadow-[0_0_12px_rgba(232,69,191,0.55)]"
              style={{ backgroundColor: book.color }}
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="headline-editorial-italic truncate text-3xl text-white sm:text-4xl">
                  {book.title}
                </h1>
                <button
                  type="button"
                  onClick={onEditBook}
                  aria-label="Bilderbuch umbenennen oder Farbe ändern"
                  title="Bearbeiten"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#C2C8D6] hover:bg-white/10 hover:text-white"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
              </div>
              {book.note && (
                <p className="mt-1 max-w-2xl text-sm text-[#C5CAD8]">
                  {book.note}
                </p>
              )}
              <p className="mt-1.5 font-sans text-xs text-[#B4BBCB]">
                <span>{images.length} {images.length === 1 ? 'Bild' : 'Bilder'}</span>
                <span aria-hidden="true"> · </span>
                <span>{pdfs.length} PDF</span>
                <span aria-hidden="true"> · </span>
                <span>{pages.length} {pages.length === 1 ? 'Seite' : 'Seiten'}</span>
                <span aria-hidden="true"> · </span>
                <span>Zuletzt geändert: {formatGermanDate(book.updatedAt)}</span>
              </p>
            </div>
          </div>

          <div className="inline-flex shrink-0 items-center gap-1 self-start rounded-xl border border-[#3E425D] bg-[#181A27] p-1 lg:self-auto">
            <button
              type="button"
              onClick={() => onChangeTab('media')}
              className={`inline-flex min-h-[38px] items-center gap-2 whitespace-nowrap rounded-lg px-4 text-sm font-semibold transition-all ${
                activeTab === 'media'
                  ? 'bg-[#DB2777] text-white shadow-[0_0_12px_rgba(232,69,191,0.45)]'
                  : 'text-[#C2C8D6] hover:text-white'
              }`}
            >
              <ImageIcon className="h-4 w-4" aria-hidden="true" />
              <span>Sammlung</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeTab('editor')}
              className={`inline-flex min-h-[38px] items-center gap-2 whitespace-nowrap rounded-lg px-4 text-sm font-semibold transition-all ${
                activeTab === 'editor'
                  ? 'bg-[#DB2777] text-white shadow-[0_0_12px_rgba(232,69,191,0.45)]'
                  : 'text-[#C2C8D6] hover:text-white'
              }`}
            >
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              <span>Seiten-Editor</span>
            </button>
          </div>
        </div>
      </div>

      {/* Media Collection Tab */}
      {activeTab === 'media' && (
        <div className="mt-6 space-y-8">
          {/* 3 Clear Add Actions */}
          <section className="grid gap-4 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => onOpenAddMedia('search')}
              className="rgb-flow-surface neon-brutalist-card flex items-center gap-3.5 rounded-2xl p-4 text-left transition-transform hover:-translate-y-0.5"
            >
              <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#e845bf] to-[#d7266e] text-white">
                <Search className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="font-sans text-sm font-bold text-white">Bildersuche</p>
                <p className="truncate font-sans text-xs text-[#C2C8D6]">
                  Motive suchen & mehrere wählen
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onOpenAddMedia('clipboard')}
              className="rgb-flow-surface neon-brutalist-card flex items-center gap-3.5 rounded-2xl p-4 text-left transition-transform hover:-translate-y-0.5"
            >
              <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#e2204a] to-[#db2777] text-white">
                <ClipboardPaste className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="font-sans text-sm font-bold text-white">
                  Aus Zwischenablage
                </p>
                <p className="truncate font-sans text-xs text-[#C2C8D6]">
                  Kopiertes Bild mit Strg+V einfügen
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onOpenAddMedia('upload')}
              className="rgb-flow-surface neon-brutalist-card flex items-center gap-3.5 rounded-2xl p-4 text-left transition-transform hover:-translate-y-0.5"
            >
              <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#e2983d] to-[#d7266e] text-white">
                <UploadCloud className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="font-sans text-sm font-bold text-white">
                  Datei hochladen
                </p>
                <p className="truncate font-sans text-xs text-[#C2C8D6]">
                  Eigene Bilder & PDFs öffnen
                </p>
              </div>
            </button>
          </section>

          {/* Collected Images */}
          <section>
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-2xl font-light italic text-white">
                Gesammelte Bilder ({images.length})
              </h2>
              {images.length > 0 && (
                <button
                  type="button"
                  onClick={() => onChangeTab('editor')}
                  className="whitespace-nowrap font-sans text-sm font-semibold text-[#F783AC] hover:text-white hover:underline"
                >
                  Im Seiten-Editor anordnen
                </button>
              )}
            </div>

            {images.length === 0 ? (
              <div className="rgb-flow-surface mt-4 rounded-2xl p-10 text-center">
                <p className="font-display text-xl font-light italic text-white">
                  Noch keine Bilder gesammelt
                </p>
                <p className="mt-1 text-sm text-[#C2C8D6]">
                  Nutze oben die Bildersuche, die Zwischenablage oder lade eigene Dateien hoch.
                </p>
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {images.map((item) => {
                  const isCover = book.coverMediaId === item.id;
                  return (
                    <article
                      key={item.id}
                      className="rgb-flow-surface neon-glow-soft group overflow-hidden rounded-2xl transition-transform hover:-translate-y-0.5"
                    >
                      <button
                        type="button"
                        onClick={() => setViewerImage(item)}
                        aria-label={`„${item.name}“ groß anzeigen`}
                        className="block aspect-[4/3] w-full overflow-hidden bg-[#171926]"
                      >
                        <img
                          src={item.dataUrl}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                        />
                      </button>

                      <div className="p-3">
                        <p className="truncate font-sans text-xs font-semibold text-white">
                          {item.name}
                        </p>
                        <p className="mt-0.5 font-sans text-[11px] text-[#B4BBCB]">
                          {isCover ? 'Titelbild · ' : ''}
                          {formatBytes(item.sizeBytes)}
                        </p>

                        <div className="mt-2.5 flex items-center justify-between border-t border-white/10 pt-2">
                          <button
                            type="button"
                            onClick={() => onSetCover(item.id)}
                            className={`inline-flex items-center gap-1 text-[11px] font-semibold transition-colors ${
                              isCover
                                ? 'text-[#F783AC]'
                                : 'text-[#B4BBCB] hover:text-white'
                            }`}
                          >
                            <Star
                              className={`h-3.5 w-3.5 ${isCover ? 'fill-[#F783AC]' : ''}`}
                              aria-hidden="true"
                            />
                            <span>{isCover ? 'Titelbild' : 'Als Cover'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onDeleteMedia(item)}
                            aria-label={`„${item.name}“ entfernen`}
                            className="rounded p-1 text-[#B4BBCB] hover:bg-[#C92A2A]/25 hover:text-[#FFA8A8]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Collected PDFs */}
          <section>
            <h2 className="font-display text-2xl font-light italic text-white">
              PDF-Dateien ({pdfs.length})
            </h2>

            {pdfs.length === 0 ? (
              <p className="mt-2 text-sm text-[#C2C8D6]">
                Hier kannst du PDF-Dateien sammeln und direkt im Browser durchblättern.
              </p>
            ) : (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {pdfs.map((pdf) => (
                  <article
                    key={pdf.id}
                    className="rgb-flow-surface neon-glow-soft flex items-center justify-between gap-3 rounded-2xl p-4"
                  >
                    <button
                      type="button"
                      onClick={() => setViewerPdf(pdf)}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left"
                    >
                      <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#DB2777]/25 text-[#F9A8D4]">
                        <FileText className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-sans text-sm font-semibold text-white">
                          {pdf.name}
                        </p>
                        <p className="font-sans text-xs text-[#B4BBCB]">
                          PDF · {formatBytes(pdf.sizeBytes)}
                        </p>
                      </div>
                    </button>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setViewerPdf(pdf)}
                        aria-label={`„${pdf.name}“ öffnen`}
                        title="Im Viewer öffnen"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#454965] bg-[#25283A] text-white hover:border-[#E845BF] hover:bg-[#DB2777]"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteMedia(pdf)}
                        aria-label={`„${pdf.name}“ löschen`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#B4BBCB] hover:bg-[#C92A2A]/25 hover:text-[#FFA8A8]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Page Editor Tab */}
      {activeTab === 'editor' && (
        <div className="mt-6">
          <PageEditor
            book={book}
            mediaItems={mediaItems}
            pages={pages}
            onSavePage={onSavePage}
            onCreatePage={onCreatePage}
            onDuplicatePage={onDuplicatePage}
            onDeletePage={onDeletePage}
            onOpenAddMedia={() => onOpenAddMedia('search')}
            onNotify={onNotify}
          />
        </div>
      )}

      {/* Image Großansicht Modal */}
      {viewerImage && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-[#090912]/94 text-white backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={viewerImage.name}
        >
          <div className="flex items-center justify-between gap-4 border-b border-white/15 px-4 py-3 sm:px-6">
            <div className="min-w-0">
              <h3 className="truncate font-display text-lg font-light italic">
                {viewerImage.name}
              </h3>
              <p className="font-sans text-xs text-[#C2C8D6]">
                {viewerImage.width && viewerImage.height
                  ? `${viewerImage.width} × ${viewerImage.height} px · `
                  : ''}
                {formatBytes(viewerImage.sizeBytes)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setViewerImage(null)}
              aria-label="Bildansicht schließen"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-[#DB2777]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="flex min-h-0 flex-1 items-center justify-center p-4 sm:p-8">
            <img
              src={viewerImage.dataUrl}
              alt={viewerImage.name}
              referrerPolicy="no-referrer"
              className="max-h-full max-w-full rounded-xl bg-white object-contain shadow-[0_0_40px_rgba(232,69,191,0.3)]"
            />
          </div>
        </div>
      )}

      {/* PDF Viewer Modal */}
      <PdfViewerModal item={viewerPdf} onClose={() => setViewerPdf(null)} />
    </main>
  );
}
