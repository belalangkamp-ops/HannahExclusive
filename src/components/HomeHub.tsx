import { ArrowRight, BookOpen, Download, ExternalLink, Info, Lightbulb, Palette, RefreshCw, Upload } from 'lucide-react';
import { HERO_STUDIO_IMAGE } from '../data/imageCatalog';
import { STUDIO_MODULES } from '../modules/registry';
import type {
  AppView,
  BookPage,
  ColorPalette,
  IdeaNote,
  MediaItem,
  PictureBook,
} from '../types/studio';
import { formatBytes } from '../utils/backup';
import { formatGermanDate, formatGermanDateTime } from '../utils/ids';

interface HomeHubProps {
  books: PictureBook[];
  media: MediaItem[];
  pages: BookPage[];
  ideas: IdeaNote[];
  palettes: ColorPalette[];
  lastBackupAt: string | null;
  storageUsageBytes: number | null;
  onNavigate: (view: AppView) => void;
  onOpenBook: (bookId: string) => void;
  onCreateBook: () => void;
  onExportBackup: () => void;
  onImportBackupFile: (file: File) => void;
}

export function HomeHub({
  books,
  media,
  pages,
  ideas,
  palettes,
  lastBackupAt,
  storageUsageBytes,
  onNavigate,
  onOpenBook,
  onCreateBook,
  onExportBackup,
  onImportBackupFile,
}: HomeHubProps) {
  const imageCount = media.filter((item) => item.kind === 'image').length;
  const pdfCount = media.filter((item) => item.kind === 'pdf').length;

  const recentBooks = [...books]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 3);

  const getBookStats = (bookId: string) => {
    const bookMedia = media.filter((m) => m.bookId === bookId);
    const bookPages = pages.filter((p) => p.bookId === bookId);
    return {
      images: bookMedia.filter((m) => m.kind === 'image').length,
      pdfs: bookMedia.filter((m) => m.kind === 'pdf').length,
      pages: bookPages.length,
    };
  };

  const getCoverImage = (book: PictureBook) => {
    if (book.coverMediaId) {
      const explicit = media.find((m) => m.id === book.coverMediaId && m.kind === 'image');
      if (explicit) return explicit;
    }
    return media.find((m) => m.bookId === book.id && m.kind === 'image');
  };

  const getModuleIcon = (id: string) => {
    if (id === 'books') return <BookOpen className="h-5 w-5" />;
    if (id === 'ideas') return <Lightbulb className="h-5 w-5" />;
    return <Palette className="h-5 w-5" />;
  };

  const getModuleMeta = (id: string) => {
    if (id === 'books') {
      return `${books.length} ${books.length === 1 ? 'Bilderbuch' : 'Bilderbücher'} · ${pages.length} ${pages.length === 1 ? 'Seite' : 'Seiten'}`;
    }
    if (id === 'ideas') {
      return `${ideas.length} ${ideas.length === 1 ? 'Notiz' : 'Notizen'}`;
    }
    return `${palettes.length} ${palettes.length === 1 ? 'Palette' : 'Paletten'}`;
  };

  return (
    <main className="mx-auto max-w-6xl px-4 pt-10 pb-20 sm:px-6 lg:px-8 lg:pt-14">
      {/* Centered Focus Editorial Hero */}
      <section className="mx-auto flex max-w-4xl flex-col items-center text-center">
        <p className="text-sm font-medium tracking-wide text-[#F783AC]">
          Persönliche Kreativ-Sammlung · Ausgabe 2026
        </p>
        <h1
          className="headline-editorial-italic mt-4 max-w-3xl text-white"
          style={{ fontSize: 'clamp(2.4rem, 5vw, 4.1rem)', lineHeight: 1.08 }}
        >
          Sammeln, gestalten und eigene Bilderbücher bauen.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#D1D5E2] [text-wrap:pretty] sm:text-lg">
          Alles bleibt privat in deinem Browser gespeichert — ohne Konto und
          ohne Anmeldung. Starte mit deinen Bilderbüchern, suche Motive im
          Fenster oder gestalte DIN-A5-Seiten mit Bildern und Text.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => onNavigate('books')}
            className="y2k-gloss-btn inline-flex min-h-[46px] items-center gap-2 whitespace-nowrap rounded-2xl px-6 py-2.5 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5"
          >
            <span>Bilderbücher öffnen</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onCreateBook}
            className="dark-neon-btn inline-flex min-h-[46px] items-center gap-2 whitespace-nowrap rounded-2xl px-6 py-2.5 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5"
          >
            <span>Neues Buch anlegen</span>
          </button>
        </div>

        {/* Original hero studio desk image preserved inside glowing RGB-Flow showcase frame */}
        <div className="rgb-flow-surface neon-brutalist-card mt-10 w-full max-w-4xl overflow-hidden rounded-3xl p-2 sm:p-2.5">
          <div className="aspect-[16/8.2] overflow-hidden rounded-2xl bg-[#181B22]">
            <img
              src={HERO_STUDIO_IMAGE}
              alt="Aufgeschlagenes Skizzenbuch mit Buntstiften, Aquarellfarben und Blättern auf einem hellen Schreibtisch"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Local Storage / Info Bar matching preview "Aktueller Hinweis" */}
      <section className="rgb-flow-surface neon-glow-soft mt-12 rounded-2xl px-5 py-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex items-start gap-3">
            <Info
              className="mt-0.5 h-5 w-5 shrink-0 text-[#F783AC]"
              aria-hidden="true"
            />
            <div>
              <h2 className="font-sans text-sm font-semibold text-white">
                Lokaler Speicher & Sicherheitskopie
              </h2>
              <p className="mt-0.5 font-sans text-xs leading-relaxed text-[#C5CAD8] sm:text-sm">
                Alle Bücher, Bilder, PDFs und Seiten bleiben sicher in diesem Browser.
                {storageUsageBytes !== null && (
                  <span>
                    {' '}
                    Belegt:{' '}
                    <strong className="font-mono font-medium text-white">
                      {formatBytes(storageUsageBytes)}
                    </strong>
                    .
                  </span>
                )}{' '}
                {lastBackupAt ? (
                  <span>Letztes Backup: {formatGermanDateTime(lastBackupAt)}.</span>
                ) : (
                  <span>Speichere ab und zu ein JSON-Backup zum Aufheben.</span>
                )}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onExportBackup}
              className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#454965] bg-[#25283A] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:border-[#E845BF] hover:bg-[#2F334A]"
            >
              <Download className="h-3.5 w-3.5 text-[#F783AC]" aria-hidden="true" />
              <span>Backup speichern</span>
            </button>
            <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#454965] bg-[#1C1F2E] px-3.5 py-1.5 text-xs font-semibold text-[#E5E8F0] transition-colors hover:border-[#E2983D] hover:text-white">
              <Upload className="h-3.5 w-3.5 text-[#F2B466]" aria-hidden="true" />
              <span>Backup laden</span>
              <input
                type="file"
                accept="application/json,.json"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onImportBackupFile(file);
                  e.target.value = '';
                }}
              />
            </label>
          </div>
        </div>

        <div className="mt-4 flex flex-col justify-between gap-4 border-t border-white/10 pt-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <RefreshCw
              className="mt-0.5 h-5 w-5 shrink-0 text-[#F783AC]"
              aria-hidden="true"
            />
            <div>
              <h2 className="font-sans text-sm font-semibold text-white">
                Updates &amp; Deploy-Status
              </h2>
              <p className="mt-0.5 font-sans text-xs leading-relaxed text-[#C5CAD8] sm:text-sm">
                Zeigt auf GitHub Actions, wann das letzte Update lief und ob die neueste Version erfolgreich bereitgestellt wurde
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-start gap-1.5 sm:items-end">
            <a
              href="https://github.com/belalangkamp-ops/HannahExclusive/actions/workflows/deploy.yml"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#454965] bg-[#25283A] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:border-[#E845BF] hover:bg-[#2F334A]"
            >
              <span>Status prüfen</span>
              <ExternalLink className="h-3.5 w-3.5 text-[#F783AC]" aria-hidden="true" />
            </a>
            <span className="font-mono text-[11px] text-[#B4BBCB]">
              {`Version: #${import.meta.env.VITE_APP_VERSION || 'lokal'}`}
            </span>
          </div>
        </div>
      </section>

      {/* App Collection Modules (3 Glowing Brutalist Cards) */}
      <section className="mt-14">
        <div className="text-center">
          <h2 className="headline-editorial-italic text-3xl text-white sm:text-4xl">
            Deine Werkzeuge
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-[#C2C8D6] [text-wrap:pretty]">
            Wähle ein Modul aus der Sammlung. Weitere Funktionen lassen sich hier jederzeit ergänzen.
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {STUDIO_MODULES.map((mod, idx) => (
            <button
              key={mod.id}
              type="button"
              onClick={() => onNavigate(mod.id)}
              className="rgb-flow-surface neon-brutalist-card group flex h-full flex-col rounded-2xl p-6 text-left transition-all duration-200 hover:-translate-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <div
                  className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-white shadow-[0_0_14px_rgba(232,69,191,0.35)]"
                  style={{
                    background:
                      idx === 0
                        ? 'linear-gradient(135deg, #e845bf, #d7266e)'
                        : idx === 1
                          ? 'linear-gradient(135deg, #e2204a, #db2777)'
                          : 'linear-gradient(135deg, #e2983d, #d7266e)',
                  }}
                >
                  {getModuleIcon(mod.id)}
                </div>
                <span className="font-sans text-xs font-medium text-[#C5CAD8]">
                  0{idx + 1} · {mod.kindLabel}
                </span>
              </div>

              <h3 className="font-display mt-5 text-2xl font-light italic text-white transition-colors group-hover:text-[#F9A8D4]">
                {mod.title}
              </h3>
              <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#C5CAD8]">
                {mod.description}
              </p>

              <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 font-sans text-xs">
                <span className="text-[#B4BBCB]">{getModuleMeta(mod.id)}</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#F783AC] group-hover:text-white">
                  Öffnen
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Recent Picture Books (Preserving all real cover images!) */}
      <section className="mt-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="headline-editorial-italic text-3xl text-white">
              Zuletzt bearbeitete Bilderbücher
            </h2>
            <p className="mt-1 text-sm text-[#C2C8D6]">
              Tippe auf ein Buch, um Bilder hinzuzufügen oder Seiten zu gestalten.
            </p>
          </div>
          {books.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigate('books')}
              className="whitespace-nowrap font-sans text-sm font-semibold text-[#F783AC] hover:text-white hover:underline"
            >
              Alle {books.length} anzeigen
            </button>
          )}
        </div>

        {recentBooks.length === 0 ? (
          <div className="rgb-flow-surface mt-6 rounded-2xl p-10 text-center">
            <p className="font-display text-xl font-light italic text-white">
              Noch kein Bilderbuch angelegt
            </p>
            <p className="mt-1.5 text-sm text-[#C2C8D6]">
              Lege dein erstes Buch an und fülle es mit Bildern, PDFs und eigenen Textseiten.
            </p>
            <button
              type="button"
              onClick={onCreateBook}
              className="y2k-gloss-btn mt-5 min-h-[42px] rounded-xl px-5 py-2 text-sm font-semibold text-white"
            >
              Erstes Bilderbuch erstellen
            </button>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recentBooks.map((book) => {
              const cover = getCoverImage(book);
              const stats = getBookStats(book.id);
              return (
                <button
                  key={book.id}
                  type="button"
                  onClick={() => onOpenBook(book.id)}
                  className="rgb-flow-surface neon-brutalist-card group overflow-hidden rounded-2xl text-left transition-all duration-200 hover:-translate-y-1"
                >
                  <div
                    className="relative aspect-[16/10] w-full overflow-hidden"
                    style={{ backgroundColor: book.color }}
                  >
                    {cover ? (
                      <img
                        src={cover.dataUrl}
                        alt={book.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full w-full items-end p-5 text-white">
                        <span className="font-display text-2xl font-light italic leading-tight">
                          {book.title}
                        </span>
                      </div>
                    )}
                    <span
                      aria-hidden="true"
                      className="absolute right-0 bottom-0 left-0 h-1.5"
                      style={{ backgroundColor: book.color }}
                    />
                  </div>
                  <div className="p-5">
                    <h3 className="font-display truncate text-xl font-light italic text-white group-hover:text-[#F9A8D4]">
                      {book.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 min-h-[2.5rem] text-sm text-[#C5CAD8]">
                      {book.note || 'Ohne Notiz'}
                    </p>
                    <p className="mt-3.5 font-sans text-xs text-[#B4BBCB]">
                      <span>{stats.images} {stats.images === 1 ? 'Bild' : 'Bilder'}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{stats.pdfs} PDF</span>
                      <span aria-hidden="true"> · </span>
                      <span>{stats.pages} {stats.pages === 1 ? 'Seite' : 'Seiten'}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{formatGermanDate(book.updatedAt)}</span>
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Bottom 4-column glowing overview bar matching preview style */}
      <section
        aria-label="Überblick über deine Sammlung"
        className="rgb-flow-surface neon-glow-soft mt-14 grid grid-cols-2 gap-6 rounded-3xl px-6 py-7 sm:grid-cols-4 sm:px-10"
      >
        <div>
          <p className="font-mono text-3xl font-medium tabular-nums text-white">
            {books.length}
          </p>
          <p className="mt-1 font-sans text-xs text-[#C2C8D6]">Bilderbücher</p>
        </div>
        <div>
          <p className="font-mono text-3xl font-medium tabular-nums text-white">
            {imageCount}
          </p>
          <p className="mt-1 font-sans text-xs text-[#C2C8D6]">Gesammelte Bilder</p>
        </div>
        <div>
          <p className="font-mono text-3xl font-medium tabular-nums text-white">
            {pdfCount}
          </p>
          <p className="mt-1 font-sans text-xs text-[#C2C8D6]">PDF-Dateien</p>
        </div>
        <div>
          <p className="font-mono text-3xl font-medium tabular-nums text-white">
            {pages.length}
          </p>
          <p className="mt-1 font-sans text-xs text-[#C2C8D6]">Gestaltete Seiten</p>
        </div>
      </section>
    </main>
  );
}
