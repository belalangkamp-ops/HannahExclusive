import {
  Copy,
  Download,
  ImagePlus,
  Plus,
  Printer,
  Redo2,
  Trash2,
  Type,
  Undo2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type {
  BookPage,
  MediaItem,
  PageElement,
  PictureBook,
} from '../types/studio';
import { exportPageToPng } from '../utils/exportPagePng';
import {
  fitDimensionsInside,
  getPaperFormat,
  reorderZIndices,
} from '../utils/geometry';
import { createId } from '../utils/ids';
import { EditorCanvas } from './EditorCanvas';
import { EditorInspector } from './EditorInspector';

interface PageEditorProps {
  book: PictureBook;
  mediaItems: MediaItem[];
  pages: BookPage[];
  onSavePage: (page: BookPage) => void;
  onCreatePage: () => void;
  onDuplicatePage: (page: BookPage) => void;
  onDeletePage: (pageId: string) => void;
  onOpenAddMedia: () => void;
  onNotify: (text: string, tone?: 'info' | 'success' | 'error') => void;
}

export function PageEditor({
  book,
  mediaItems,
  pages,
  onSavePage,
  onCreatePage,
  onDuplicatePage,
  onDeletePage,
  onOpenAddMedia,
  onNotify,
}: PageEditorProps) {
  const orderedPages = useMemo(
    () => [...pages].sort((a, b) => a.order - b.order),
    [pages],
  );

  const [activePageId, setActivePageId] = useState<string>(
    orderedPages[0]?.id ?? '',
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(0.75);
  const [undoStack, setUndoStack] = useState<BookPage[]>([]);
  const [redoStack, setRedoStack] = useState<BookPage[]>([]);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    if (!orderedPages.some((p) => p.id === activePageId)) {
      setActivePageId(orderedPages[0]?.id ?? '');
      setSelectedId(null);
      setEditingTextId(null);
    }
  }, [orderedPages, activePageId]);

  const activePage = orderedPages.find((p) => p.id === activePageId) ?? null;
  const bookImages = mediaItems.filter((m) => m.kind === 'image');

  const commitPageChange = (nextPage: BookPage, recordHistory = true) => {
    if (activePage && recordHistory) {
      setUndoStack((prev) => [...prev.slice(-24), activePage]);
      setRedoStack([]);
    }
    onSavePage({
      ...nextPage,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleUpdatePage = (patch: Partial<BookPage>) => {
    if (!activePage) return;
    commitPageChange({ ...activePage, ...patch });
  };

  const handleUpdateElement = (id: string, patch: Partial<PageElement>) => {
    if (!activePage) return;
    const nextElements = activePage.elements.map((el) =>
      el.id === id ? ({ ...el, ...patch } as PageElement) : el,
    );
    commitPageChange({ ...activePage, elements: nextElements }, false);
  };

  const handleUndo = () => {
    if (undoStack.length === 0 || !activePage) return;
    const previous = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    setRedoStack((prev) => [...prev, activePage]);
    onSavePage(previous);
  };

  const handleRedo = () => {
    if (redoStack.length === 0 || !activePage) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((prev) => prev.slice(0, -1));
    setUndoStack((prev) => [...prev, activePage]);
    onSavePage(next);
  };

  const handleAddImageToPage = (media: MediaItem) => {
    if (!activePage) return;
    const spec = getPaperFormat(activePage.format);
    const natW = media.width || 800;
    const natH = media.height || 600;
    const size = fitDimensionsInside(natW, natH, spec.widthPx * 0.6, spec.heightPx * 0.5);
    const maxZ = activePage.elements.reduce((max, el) => Math.max(max, el.zIndex), 0);

    const newElement: PageElement = {
      id: createId('el'),
      type: 'image',
      mediaId: media.id,
      x: Math.round((spec.widthPx - size.width) / 2),
      y: Math.round((spec.heightPx - size.height) / 2),
      width: size.width,
      height: size.height,
      rotation: 0,
      zIndex: maxZ + 1,
      keepAspectRatio: true,
      naturalWidth: natW,
      naturalHeight: natH,
      borderRadius: 6,
    };

    commitPageChange({
      ...activePage,
      elements: [...activePage.elements, newElement],
    });
    setSelectedId(newElement.id);
    setEditingTextId(null);
  };

  const handleAddTextToPage = () => {
    if (!activePage) return;
    const spec = getPaperFormat(activePage.format);
    const maxZ = activePage.elements.reduce((max, el) => Math.max(max, el.zIndex), 0);

    const newText: PageElement = {
      id: createId('txt'),
      type: 'text',
      x: Math.round((spec.widthPx - 320) / 2),
      y: Math.round(spec.heightPx * 0.14),
      width: 320,
      height: 110,
      rotation: 0,
      zIndex: maxZ + 1,
      text: 'Hier deinen Text schreiben…',
      fontSize: 22,
      fontFamily: 'sans',
      color: '#181B22',
      align: 'center',
      bold: false,
      italic: false,
      underline: false,
      backgroundColor: 'transparent',
      showBorder: false,
    };

    commitPageChange({
      ...activePage,
      elements: [...activePage.elements, newText],
    });
    setSelectedId(newText.id);
    setEditingTextId(newText.id);
  };

  const handleDeleteElement = (id: string) => {
    if (!activePage) return;
    commitPageChange({
      ...activePage,
      elements: activePage.elements.filter((el) => el.id !== id),
    });
    if (selectedId === id) setSelectedId(null);
    if (editingTextId === id) setEditingTextId(null);
  };

  const handleDuplicateElement = (id: string) => {
    if (!activePage) return;
    const target = activePage.elements.find((el) => el.id === id);
    if (!target) return;
    const maxZ = activePage.elements.reduce((max, el) => Math.max(max, el.zIndex), 0);
    const clone: PageElement = {
      ...target,
      id: createId(target.type === 'text' ? 'txt' : 'el'),
      x: target.x + 20,
      y: target.y + 20,
      zIndex: maxZ + 1,
    };
    commitPageChange({
      ...activePage,
      elements: [...activePage.elements, clone],
    });
    setSelectedId(clone.id);
  };

  const handleReorderElement = (id: string, direction: 'front' | 'back') => {
    if (!activePage) return;
    commitPageChange({
      ...activePage,
      elements: reorderZIndices(activePage.elements, id, direction),
    });
  };

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (editingTextId) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if (
        (e.ctrlKey || e.metaKey) &&
        (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))
      ) {
        e.preventDefault();
        handleRedo();
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
        e.preventDefault();
        handleDeleteElement(selectedId);
      } else if (
        selectedId &&
        activePage &&
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)
      ) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 2;
        const el = activePage.elements.find((item) => item.id === selectedId);
        if (!el) return;
        const dx = e.key === 'ArrowRight' ? step : e.key === 'ArrowLeft' ? -step : 0;
        const dy = e.key === 'ArrowDown' ? step : e.key === 'ArrowUp' ? -step : 0;
        handleUpdateElement(selectedId, { x: el.x + dx, y: el.y + dy });
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  const handleExportPng = async () => {
    if (!activePage) return;
    setExporting(true);
    try {
      await exportPageToPng(activePage, mediaItems, book.title);
      onNotify('Seite wurde als PNG-Bild heruntergeladen.', 'success');
    } catch {
      onNotify('PNG-Export fehlgeschlagen.', 'error');
    } finally {
      setExporting(false);
    }
  };

  if (!activePage) {
    return (
      <div className="rounded-2xl border border-dashed border-[#CFD5DF] bg-white p-12 text-center">
        <p className="font-display text-xl font-bold text-[#181B22]">
          Noch keine Seite in diesem Bilderbuch
        </p>
        <p className="mt-2 text-sm text-[#5C6370]">
          Lege deine erste DIN-A5-Seite an, um Bilder und Text frei anzuordnen.
        </p>
        <button
          type="button"
          onClick={onCreatePage}
          className="mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#D6336C] px-5 py-2 text-sm font-semibold text-white hover:bg-[#C2255C]"
        >
          <Plus className="h-4 w-4" />
          <span>Erste Seite erstellen</span>
        </button>
      </div>
    );
  }

  const spec = getPaperFormat(activePage.format);
  const selectedElement =
    activePage.elements.find((el) => el.id === selectedId) ?? null;

  return (
    <div className="rgb-flow-surface neon-brutalist-card overflow-hidden rounded-2xl">
      {/* Editor Top Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-white/12 bg-[#161826] px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleAddTextToPage}
            className="y2k-gloss-btn inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-semibold text-white"
          >
            <Type className="h-4 w-4" aria-hidden="true" />
            <span>Textfeld hinzufügen</span>
          </button>

          <button
            type="button"
            onClick={onOpenAddMedia}
            className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#454965] bg-[#25283A] px-3 py-1.5 text-xs font-semibold text-white hover:border-[#E845BF]"
          >
            <ImagePlus className="h-4 w-4 text-[#F783AC]" aria-hidden="true" />
            <span>Neue Bilder</span>
          </button>

          <span aria-hidden="true" className="hidden h-5 w-px bg-white/15 sm:block" />

          <button
            type="button"
            disabled={undoStack.length === 0}
            onClick={handleUndo}
            aria-label="Rückgängig"
            title="Rückgängig (Strg+Z)"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#454965] bg-[#25283A] text-white hover:border-[#E845BF] disabled:opacity-40"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={redoStack.length === 0}
            onClick={handleRedo}
            aria-label="Wiederholen"
            title="Wiederholen (Strg+Y)"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#454965] bg-[#25283A] text-white hover:border-[#E845BF] disabled:opacity-40"
          >
            <Redo2 className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-lg border border-[#454965] bg-[#25283A]">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.4, Math.round((z - 0.1) * 10) / 10))}
              aria-label="Ansicht verkleinern"
              className="inline-flex h-9 w-8 items-center justify-center text-[#C2C8D6] hover:text-white"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[44px] text-center font-mono text-xs tabular-nums text-white">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.3, Math.round((z + 0.1) * 10) / 10))}
              aria-label="Ansicht vergrößern"
              className="inline-flex h-9 w-8 items-center justify-center text-[#C2C8D6] hover:text-white"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            disabled={exporting}
            onClick={() => void handleExportPng()}
            className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#454965] bg-[#25283A] px-3 py-1.5 text-xs font-semibold text-white hover:border-[#E845BF] disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5 text-[#F783AC]" aria-hidden="true" />
            <span>{exporting ? 'Exportiert…' : 'Als PNG'}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#454965] bg-[#25283A] px-3 py-1.5 text-xs font-semibold text-white hover:border-[#E2983D]"
          >
            <Printer className="h-3.5 w-3.5 text-[#F2B466]" aria-hidden="true" />
            <span>Drucken</span>
          </button>
        </div>
      </div>

      {/* Main 3-Column Studio Body */}
      <div className="flex flex-col lg:min-h-[680px] lg:flex-row">
        {/* Left Sidebar: Pages + Book Media Shelf */}
        <aside className="no-print flex flex-col gap-5 border-b border-white/12 bg-[#171926] p-4 lg:w-64 lg:shrink-0 lg:overflow-y-auto lg:border-r lg:border-b-0">
          {/* Pages List */}
          <div>
            <div className="flex items-center justify-between">
              <h3 className="font-sans text-xs font-semibold text-[#C2C8D6]">
                Seiten ({orderedPages.length})
              </h3>
              <button
                type="button"
                onClick={onCreatePage}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-[#F783AC] hover:bg-[#DB2777]/20"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Seite</span>
              </button>
            </div>

            <div className="mt-2 flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-x-visible">
              {orderedPages.map((pg, idx) => {
                const active = pg.id === activePage.id;
                const pgSpec = getPaperFormat(pg.format);
                return (
                  <div
                    key={pg.id}
                    className={`group flex min-w-[180px] items-center justify-between gap-2 rounded-xl border p-2.5 transition-colors lg:min-w-0 ${
                      active
                        ? 'border-[#E845BF] bg-[#DB2777]/25 shadow-[0_0_12px_rgba(232,69,191,0.28)]'
                        : 'border-[#34384E] bg-[#202334] hover:border-[#E845BF]/60'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setActivePageId(pg.id);
                        setSelectedId(null);
                        setEditingTextId(null);
                      }}
                      className="min-w-0 flex-1 text-left"
                    >
                      <p className="truncate font-sans text-xs font-semibold text-white">
                        {pg.title}
                      </p>
                      <p className="truncate font-sans text-[10px] text-[#C2C8D6]">
                        Seite {idx + 1} · {pgSpec.shortLabel}
                      </p>
                    </button>

                    <div className="flex shrink-0 items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => onDuplicatePage(pg)}
                        aria-label={`„${pg.title}“ duplizieren`}
                        title="Seite duplizieren"
                        className="rounded p-1 text-[#C2C8D6] hover:bg-white/10 hover:text-white"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      {orderedPages.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onDeletePage(pg.id)}
                          aria-label={`„${pg.title}“ löschen`}
                          title="Seite löschen"
                          className="rounded p-1 text-[#C2C8D6] hover:bg-[#C92A2A]/25 hover:text-[#FFA8A8]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Clickable Image Shelf from Current Book */}
          <div className="border-t border-white/10 pt-4">
            <h3 className="font-sans text-xs font-semibold text-[#C2C8D6]">
              Bilder im Buch ({bookImages.length})
            </h3>
            <p className="mt-0.5 font-sans text-[11px] text-[#B4BBCB]">
              Klicke ein Bild an, um es auf die Seite zu legen.
            </p>

            {bookImages.length === 0 ? (
              <button
                type="button"
                onClick={onOpenAddMedia}
                className="mt-3 w-full rounded-xl border border-dashed border-[#454965] bg-[#202334] px-3 py-5 text-center text-xs font-medium text-[#C2C8D6] hover:border-[#E845BF] hover:text-white"
              >
                + Erste Bilder hinzufügen
              </button>
            ) : (
              <div className="mt-2.5 grid grid-cols-3 gap-2 lg:grid-cols-2">
                {bookImages.map((img) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => handleAddImageToPage(img)}
                    title={`„${img.name}“ auf die Seite legen`}
                    aria-label={`„${img.name}“ auf die Seite legen`}
                    className="group aspect-square overflow-hidden rounded-lg border border-[#3E425D] bg-[#121420] transition-all hover:border-[#E845BF] hover:ring-2 hover:ring-[#E845BF]/30"
                  >
                    <img
                      src={img.dataUrl}
                      alt={img.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Center Interactive Paper Stage */}
        <div className="print-only-stage min-w-0 flex-1 overflow-auto bg-[#12131E]">
          <div className="no-print flex items-center justify-between gap-3 border-b border-white/10 bg-[#191B29] px-4 py-2">
            <input
              type="text"
              aria-label="Seitentitel bearbeiten"
              value={activePage.title}
              onChange={(e) => handleUpdatePage({ title: e.target.value })}
              className="min-w-0 flex-1 rounded bg-transparent px-1.5 py-0.5 text-xs font-semibold text-white hover:bg-white/10 focus:bg-white/10 focus:outline-none"
            />
            <span className="shrink-0 font-mono text-[11px] tabular-nums text-[#C2C8D6]">
              {spec.widthMm} × {spec.heightMm} mm
            </span>
          </div>

          <EditorCanvas
            page={activePage}
            spec={spec}
            zoom={zoom}
            mediaItems={mediaItems}
            selectedId={selectedId}
            editingTextId={editingTextId}
            onSelect={setSelectedId}
            onStartEditText={setEditingTextId}
            onUpdateElement={handleUpdateElement}
            onCommitInteraction={(nextElements) =>
              commitPageChange({ ...activePage, elements: nextElements })
            }
          />
        </div>

        {/* Right Properties Inspector */}
        <EditorInspector
          page={activePage}
          selectedElement={selectedElement}
          onUpdatePage={handleUpdatePage}
          onUpdateElement={handleUpdateElement}
          onDuplicateElement={handleDuplicateElement}
          onDeleteElement={handleDeleteElement}
          onReorderElement={handleReorderElement}
          onStartEditText={(id) => {
            setSelectedId(id);
            setEditingTextId(id);
          }}
        />
      </div>
    </div>
  );
}
