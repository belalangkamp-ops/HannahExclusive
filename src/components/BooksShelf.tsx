import { Copy, Edit3, FolderOpen, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { BookPage, MediaItem, PictureBook } from '../types/studio';
import { formatGermanDate } from '../utils/ids';
import { normalizeGermanText } from '../utils/search';

interface BooksShelfProps {
  books: PictureBook[];
  media: MediaItem[];
  pages: BookPage[];
  sortBy: 'updated' | 'title';
  onChangeSort: (sort: 'updated' | 'title') => void;
  onCreateBook: () => void;
  onOpenBook: (bookId: string) => void;
  onEditBook: (book: PictureBook) => void;
  onDuplicateBook: (book: PictureBook) => void;
  onRequestDeleteBook: (book: PictureBook) => void;
}

export function BooksShelf({
  books,
  media,
  pages,
  sortBy,
  onChangeSort,
  onCreateBook,
  onOpenBook,
  onEditBook,
  onDuplicateBook,
  onRequestDeleteBook,
}: BooksShelfProps) {
  const [query, setQuery] = useState('');

  const filteredBooks = useMemo(() => {
    const q = normalizeGermanText(query);
    const list = q
      ? books.filter(
          (book) =>
            normalizeGermanText(book.title).includes(q) ||
            normalizeGermanText(book.note).includes(q),
        )
      : [...books];

    if (sortBy === 'title') {
      list.sort((a, b) => a.title.localeCompare(b.title, 'de'));
    } else {
      list.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    }
    return list;
  }, [books, query, sortBy]);

  const getCoverImage = (book: PictureBook) => {
    if (book.coverMediaId) {
      const explicit = media.find((m) => m.id === book.coverMediaId && m.kind === 'image');
      if (explicit) return explicit;
    }
    return media.find((m) => m.bookId === book.id && m.kind === 'image');
  };

  return (
    <main className="mx-auto max-w-6xl px-4 pt-8 pb-20 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="headline-editorial-italic text-3xl text-white sm:text-5xl">
            Bilderbücher
          </h1>
          <p className="mt-2 text-sm text-[#C2C8D6]">
            {books.length} {books.length === 1 ? 'Bilderbuch' : 'Bilderbücher'} in deiner lokalen Bibliothek
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateBook}
          className="y2k-gloss-btn inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-5 py-2 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Neues Bilderbuch</span>
        </button>
      </div>

      {/* Filter & Sort toolbar */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9CA3B4]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Bilderbücher durchsuchen…"
            aria-label="Bilderbücher durchsuchen"
            className="w-full rounded-xl border border-[#3E425D] bg-[#1B1D2B] py-2.5 pr-3.5 pl-10 text-sm text-white placeholder:text-[#8E95A8] focus:border-[#E845BF] focus:outline-none"
          />
        </div>

        <div className="inline-flex items-center gap-1 rounded-xl border border-[#34384E] bg-[#171926] p-1">
          <button
            type="button"
            onClick={() => onChangeSort('updated')}
            className={`min-h-[34px] whitespace-nowrap rounded-lg px-3.5 text-xs font-semibold transition-colors ${
              sortBy === 'updated'
                ? 'bg-[#DB2777] text-white shadow-[0_0_10px_rgba(232,69,191,0.4)]'
                : 'text-[#B4BBCB] hover:text-white'
            }`}
          >
            Zuletzt geändert
          </button>
          <button
            type="button"
            onClick={() => onChangeSort('title')}
            className={`min-h-[34px] whitespace-nowrap rounded-lg px-3.5 text-xs font-semibold transition-colors ${
              sortBy === 'title'
                ? 'bg-[#DB2777] text-white shadow-[0_0_10px_rgba(232,69,191,0.4)]'
                : 'text-[#B4BBCB] hover:text-white'
            }`}
          >
            A bis Z
          </button>
        </div>
      </div>

      {/* Books Grid */}
      {filteredBooks.length === 0 ? (
        <div className="rgb-flow-surface mt-10 rounded-2xl p-12 text-center">
          <p className="font-display text-2xl font-light italic text-white">
            {books.length === 0
              ? 'Deine Bibliothek ist noch leer'
              : 'Kein Bilderbuch gefunden'}
          </p>
          <p className="mt-2 text-sm text-[#C2C8D6]">
            {books.length === 0
              ? 'Erstelle jetzt dein erstes Bilderbuch mit Titel und Lieblingsfarbe.'
              : 'Probiere einen anderen Suchbegriff aus oder zeige alle Bücher an.'}
          </p>
          {books.length === 0 ? (
            <button
              type="button"
              onClick={onCreateBook}
              className="y2k-gloss-btn mt-5 min-h-[42px] rounded-xl px-5 py-2 text-sm font-semibold text-white"
            >
              Bilderbuch anlegen
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="dark-neon-btn mt-5 min-h-[40px] rounded-xl px-4 py-2 text-sm font-semibold text-white"
            >
              Suche zurücksetzen
            </button>
          )}
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredBooks.map((book) => {
            const cover = getCoverImage(book);
            const bookMedia = media.filter((m) => m.bookId === book.id);
            const imgCount = bookMedia.filter((m) => m.kind === 'image').length;
            const pdfCount = bookMedia.filter((m) => m.kind === 'pdf').length;
            const pageCount = pages.filter((p) => p.bookId === book.id).length;

            return (
              <article
                key={book.id}
                className="rgb-flow-surface neon-brutalist-card flex flex-col overflow-hidden rounded-2xl transition-all duration-200 hover:-translate-y-1"
              >
                <button
                  type="button"
                  onClick={() => onOpenBook(book.id)}
                  className="group relative aspect-[16/10] w-full overflow-hidden text-left"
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
                </button>

                <div className="flex flex-1 flex-col p-5">
                  <button
                    type="button"
                    onClick={() => onOpenBook(book.id)}
                    className="text-left"
                  >
                    <h2 className="font-display truncate text-2xl font-light italic text-white hover:text-[#F9A8D4]">
                      {book.title}
                    </h2>
                  </button>

                  <p className="mt-1.5 line-clamp-2 flex-1 text-sm text-[#C5CAD8]">
                    {book.note || 'Noch keine Notiz hinzugefügt.'}
                  </p>

                  <p className="mt-4 font-sans text-xs text-[#B4BBCB]">
                    <span>{imgCount} {imgCount === 1 ? 'Bild' : 'Bilder'}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{pdfCount} PDF</span>
                    <span aria-hidden="true"> · </span>
                    <span>{pageCount} {pageCount === 1 ? 'Seite' : 'Seiten'}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{formatGermanDate(book.updatedAt)}</span>
                  </p>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-3.5">
                    <button
                      type="button"
                      onClick={() => onOpenBook(book.id)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#454965] bg-[#282C40] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:border-[#E845BF] hover:bg-[#DB2777]"
                    >
                      <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Öffnen</span>
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEditBook(book)}
                        aria-label={`„${book.title}“ bearbeiten`}
                        title="Umbenennen & Farbe ändern"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#C2C8D6] transition-colors hover:bg-white/10 hover:text-white"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDuplicateBook(book)}
                        aria-label={`„${book.title}“ duplizieren`}
                        title="Kopieren"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#C2C8D6] transition-colors hover:bg-white/10 hover:text-white"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRequestDeleteBook(book)}
                        aria-label={`„${book.title}“ löschen`}
                        title="Löschen"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#C2C8D6] transition-colors hover:bg-[#C92A2A]/25 hover:text-[#FFA8A8]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
