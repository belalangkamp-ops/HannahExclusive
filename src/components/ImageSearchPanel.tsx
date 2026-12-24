import { Check, ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { IMAGE_CATALOG, QUICK_SEARCH_TERMS } from '../data/imageCatalog';
import type { CatalogImage } from '../types/studio';
import { filterCatalogImages } from '../utils/search';

interface ImageSearchPanelProps {
  onConfirmSelection: (images: CatalogImage[]) => void;
  onCancel: () => void;
}

export function ImageSearchPanel({
  onConfirmSelection,
  onCancel,
}: ImageSearchPanelProps) {
  const [inputQuery, setInputQuery] = useState('');
  const [activeQuery, setActiveQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const results = useMemo(
    () => filterCatalogImages(IMAGE_CATALOG, activeQuery),
    [activeQuery],
  );

  const selectedImages = useMemo(
    () =>
      selectedIds
        .map((id) => IMAGE_CATALOG.find((item) => item.id === id))
        .filter((item): item is CatalogImage => Boolean(item)),
    [selectedIds],
  );

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((existing) => existing !== id) : [...prev, id],
    );
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveQuery(inputQuery.trim());
    setLightboxIndex(null);
  };

  const handleQuickTerm = (term: string) => {
    if (activeQuery === term) {
      setInputQuery('');
      setActiveQuery('');
    } else {
      setInputQuery(term);
      setActiveQuery(term);
    }
    setLightboxIndex(null);
  };

  const lightboxItem =
    lightboxIndex !== null && results[lightboxIndex]
      ? results[lightboxIndex]
      : null;

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % results.length,
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + results.length) % results.length,
        );
      }
    };
    window.addEventListener('keydown', handleKey, true);
    return () => window.removeEventListener('keydown', handleKey, true);
  }, [lightboxIndex, results.length]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Pure "Bilder" Search Bar — intentionally no Alle / Videos / Produkte / KI tabs */}
      <div className="border-b border-white/12 bg-[#1A1C2A] px-5 pt-4 pb-3.5 sm:px-6">
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2.5">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9CA3B4]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={inputQuery}
              onChange={(e) => {
                const next = e.target.value;
                setInputQuery(next);
                if (next.trim() === '') {
                  setActiveQuery('');
                  setLightboxIndex(null);
                }
              }}
              placeholder="Bilder suchen, z. B. Katzen, Schloss, Meer, Weltall…"
              aria-label="Bilder suchen"
              className="w-full rounded-full border border-[#454965] bg-[#121420] py-2.5 pr-4 pl-10 text-sm text-white placeholder:text-[#8E95A8] focus:border-[#E845BF] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="y2k-gloss-btn min-h-[42px] shrink-0 whitespace-nowrap rounded-full px-5 py-2 text-sm font-semibold text-white"
          >
            Suchen
          </button>
        </form>

        <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1">
          <span className="mr-1 shrink-0 font-sans text-xs font-medium text-[#B4BBCB]">
            Schnellsuche:
          </span>
          {QUICK_SEARCH_TERMS.map((term) => {
            const active = activeQuery.toLowerCase() === term.toLowerCase();
            return (
              <button
                key={term}
                type="button"
                onClick={() => handleQuickTerm(term)}
                className={`min-h-[30px] shrink-0 whitespace-nowrap rounded-full border px-3 text-xs font-medium transition-colors ${
                  active
                    ? 'border-[#E845BF] bg-[#DB2777]/35 text-white shadow-[0_0_8px_rgba(232,69,191,0.4)]'
                    : 'border-[#3E425D] bg-[#222536] text-[#C5CAD8] hover:border-[#E845BF]/70 hover:text-white'
                }`}
              >
                {term}
              </button>
            );
          })}
        </div>

        <p className="mt-2 font-sans text-xs text-[#B4BBCB]">
          Tippe auf den Kreis oben links zum Mehrfach-Auswählen · Tippe in die Bildmitte für die Großansicht.
        </p>
      </div>

      {/* Results Grid */}
      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">
        {results.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#454965] bg-[#161826] px-6 py-12 text-center">
            <p className="font-display text-xl font-light italic text-white">
              Keine Bilder zu „{activeQuery}“ gefunden
            </p>
            <p className="mt-1 text-sm text-[#C2C8D6]">
              Versuche ein anderes Wort wie Tiere, Blumen, Weltall, Meer oder Schloss.
            </p>
            <button
              type="button"
              onClick={() => {
                setInputQuery('');
                setActiveQuery('');
              }}
              className="dark-neon-btn mt-4 min-h-[38px] rounded-xl px-4 py-1.5 text-sm font-semibold text-white"
            >
              Alle Bilder zeigen
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4">
            {results.map((item, idx) => {
              const selectedOrder = selectedIds.indexOf(item.id);
              const isSelected = selectedOrder !== -1;

              return (
                <div
                  key={item.id}
                  className={`group relative overflow-hidden rounded-xl border bg-[#1B1E2E] transition-all ${
                    isSelected
                      ? 'border-2 border-[#E845BF] shadow-[0_0_16px_rgba(232,69,191,0.45)]'
                      : 'border-[#383C54] hover:border-[#E845BF]/70'
                  }`}
                >
                  {/* Center click opens Lightbox */}
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    aria-label={`Großansicht von „${item.title}“ öffnen`}
                    className="block aspect-[4/3] w-full overflow-hidden bg-[#121420] focus:outline-none"
                  >
                    <img
                      src={item.dataUrl}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className={`h-full w-full object-cover transition-transform duration-200 ${
                        isSelected ? 'scale-[0.94] rounded-lg' : 'group-hover:scale-[1.03]'
                      }`}
                    />
                  </button>

                  {/* Top-left Google Photos style multi-select checkmark button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleSelect(item.id);
                    }}
                    aria-label={
                      isSelected
                        ? `„${item.title}“ abwählen`
                        : `„${item.title}“ auswählen`
                    }
                    aria-pressed={isSelected}
                    className={`absolute top-2 left-2 flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs font-bold shadow-sm transition-colors ${
                      isSelected
                        ? 'border-[#E845BF] bg-[#DB2777] text-white'
                        : 'border-white bg-[#121420]/65 text-white hover:bg-[#DB2777]'
                    }`}
                  >
                    {isSelected ? selectedOrder + 1 : <Check className="h-3.5 w-3.5 opacity-90" />}
                  </button>

                  <div className="bg-[#1B1E2E] px-2.5 py-2">
                    <p className="truncate font-sans text-xs font-semibold text-white">
                      {item.title}
                    </p>
                    <p className="truncate font-sans text-[11px] text-[#B4BBCB]">
                      {item.category}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom Confirm Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/12 bg-[#1A1C2A] px-5 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <p className="font-sans text-sm font-medium text-white">
            {selectedIds.length === 0
              ? 'Noch kein Bild ausgewählt'
              : `${selectedIds.length} ${selectedIds.length === 1 ? 'Bild' : 'Bilder'} ausgewählt`}
          </p>
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="font-sans text-xs font-semibold text-[#F783AC] underline hover:text-white"
            >
              Auswahl leeren
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[40px] whitespace-nowrap rounded-xl border border-[#454965] bg-[#25283A] px-4 py-2 text-sm font-medium text-white hover:bg-[#2F334A]"
          >
            Abbrechen
          </button>
          <button
            type="button"
            disabled={selectedIds.length === 0}
            onClick={() => onConfirmSelection(selectedImages)}
            className="y2k-gloss-btn min-h-[40px] whitespace-nowrap rounded-xl px-5 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-45"
          >
            {selectedIds.length > 0
              ? `Okay (${selectedIds.length})`
              : 'Okay'}
          </button>
        </div>
      </div>

      {/* Lightbox (Großansicht) */}
      {lightboxItem && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-[60] flex flex-col bg-[#090912]/96 text-white"
          role="dialog"
          aria-modal="true"
          aria-label={`Großansicht: ${lightboxItem.title}`}
        >
          <div className="flex items-center justify-between gap-4 border-b border-white/15 px-4 py-3 sm:px-6">
            <div className="min-w-0">
              <h3 className="truncate font-display text-lg font-light italic">
                {lightboxItem.title}
              </h3>
              <p className="font-sans text-xs text-[#C2C8D6]">
                <span>{lightboxItem.category}</span>
                <span aria-hidden="true"> · </span>
                <span>{lightboxItem.width} × {lightboxItem.height} px</span>
                <span aria-hidden="true"> · </span>
                <span>Bild {lightboxIndex + 1} von {results.length}</span>
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => toggleSelect(lightboxItem.id)}
                className={`inline-flex min-h-[38px] items-center gap-2 whitespace-nowrap rounded-xl px-4 py-1.5 text-sm font-semibold transition-all ${
                  selectedIds.includes(lightboxItem.id)
                    ? 'y2k-gloss-btn text-white'
                    : 'bg-white text-[#181B22] hover:bg-[#F1F3F5]'
                }`}
              >
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>
                  {selectedIds.includes(lightboxItem.id)
                    ? 'Ausgewählt (Abwählen)'
                    : 'Auswählen'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Großansicht schließen"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-[#DB2777]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center p-4 sm:p-10">
            {results.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex(
                    (lightboxIndex - 1 + results.length) % results.length,
                  )
                }
                aria-label="Vorheriges Bild"
                className="absolute left-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-[#DB2777] sm:left-6"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
            )}

            <img
              src={lightboxItem.dataUrl}
              alt={lightboxItem.title}
              referrerPolicy="no-referrer"
              className="max-h-full max-w-full rounded-xl bg-white object-contain shadow-[0_0_40px_rgba(232,69,191,0.35)]"
            />

            {results.length > 1 && (
              <button
                type="button"
                onClick={() => setLightboxIndex((lightboxIndex + 1) % results.length)}
                aria-label="Nächstes Bild"
                className="absolute right-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-[#DB2777] sm:right-6"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
