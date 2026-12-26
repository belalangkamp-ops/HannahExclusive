import { useCallback, useEffect, useState } from 'react';
import { AddMediaModal, type AddMediaMode } from './components/AddMediaModal';
import { BookFormModal } from './components/BookFormModal';
import { BooksShelf } from './components/BooksShelf';
import { BookWorkspace } from './components/BookWorkspace';
import { ColorsModule } from './components/ColorsModule';
import { ConfirmModal } from './components/ConfirmModal';
import { Header } from './components/Header';
import { HomeHub } from './components/HomeHub';
import { IdeasModule } from './components/IdeasModule';
import { ToastStack } from './components/Toast';
import {
  dbApi,
  getStorageEstimate,
  loadAllStudioData,
  replaceAllStudioData,
} from './db/indexedDb';
import {
  hasBeenSeeded,
  loadLocalSettings,
  markAsSeeded,
  saveLocalSettings,
} from './db/localSettings';
import { buildInitialSeedData } from './db/seedData';
import type {
  AppView,
  BookDetailTab,
  BookPage,
  CatalogImage,
  ColorPalette,
  IdeaNote,
  LocalSettings,
  MediaItem,
  PictureBook,
  StudioBackup,
  ToastMessage,
} from './types/studio';
import { sanitizeFilename, validateBackupPayload } from './utils/backup';
import { createId } from './utils/ids';
import { blobToMediaItem, catalogImageToMediaItem } from './utils/mediaLoader';

export default function App() {
  const [settings, setSettings] = useState<LocalSettings>(() => loadLocalSettings());
  const [activeView, setActiveView] = useState<AppView>('home');
  const [activeBookId, setActiveBookId] = useState<string | null>(null);
  const [bookTab, setBookTab] = useState<BookDetailTab>('media');

  const [books, setBooks] = useState<PictureBook[]>([]);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [pages, setPages] = useState<BookPage[]>([]);
  const [ideas, setIdeas] = useState<IdeaNote[]>([]);
  const [palettes, setPalettes] = useState<ColorPalette[]>([]);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [storageUsageBytes, setStorageUsageBytes] = useState<number | null>(null);

  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<PictureBook | null>(null);
  const [addMediaOpen, setAddMediaOpen] = useState(false);
  const [addMediaMode, setAddMediaMode] = useState<AddMediaMode>('search');

  const [pendingDeleteBook, setPendingDeleteBook] = useState<PictureBook | null>(null);
  const [pendingDeleteMedia, setPendingDeleteMedia] = useState<MediaItem | null>(null);
  const [pendingImportBackup, setPendingImportBackup] = useState<StudioBackup | null>(null);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback(
    (text: string, tone: ToastMessage['tone'] = 'info') => {
      const id = createId('toast');
      setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 4200);
    },
    [],
  );

  const refreshStorageUsage = useCallback(async () => {
    const estimate = await getStorageEstimate();
    if (estimate) {
      setStorageUsageBytes(estimate.usageBytes);
    }
  }, []);

  const [storageWarning, setStorageWarning] = useState('');

  const updateSettings = useCallback(
    (patch: Partial<LocalSettings>) => {
      setSettings((prev) => {
        const next = { ...prev, ...patch };
        const ok = saveLocalSettings(next);
        if (!ok) {
          setStorageWarning(
            'Einstellungen konnten nicht in localStorage gespeichert werden (Speicher voll oder privat gesperrt).',
          );
        }
        return next;
      });
    },
    [],
  );

  useEffect(() => {
    let cancelled = false;

    const bootstrap = async () => {
      try {
        let data = await loadAllStudioData();

        if (!hasBeenSeeded() && data.books.length === 0) {
          const seed = buildInitialSeedData();
          await Promise.all([
            ...seed.books.map((b) => dbApi.saveBook(b)),
            dbApi.saveManyMedia(seed.media),
            dbApi.saveManyPages(seed.pages),
            ...seed.ideas.map((i) => dbApi.saveIdea(i)),
            ...seed.palettes.map((p) => dbApi.savePalette(p)),
          ]);
          markAsSeeded();
          data = seed;
        }

        if (cancelled) return;

        setBooks(data.books);
        setMedia(data.media);
        setPages(data.pages);
        setIdeas(data.ideas);
        setPalettes(data.palettes);

        const initial = loadLocalSettings();
        if (
          initial.lastView === 'book-detail' &&
          initial.activeBookId &&
          data.books.some((b) => b.id === initial.activeBookId)
        ) {
          setActiveBookId(initial.activeBookId);
          setActiveView('book-detail');
        } else if (initial.lastView !== 'book-detail') {
          setActiveView(initial.lastView);
        }

        void refreshStorageUsage();
      } catch (err) {
        if (!cancelled) {
          setLoadError(
            err instanceof Error
              ? err.message
              : 'Der lokale Browser-Speicher konnte nicht geladen werden.',
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void bootstrap();
    return () => {
      cancelled = true;
    };
  }, [refreshStorageUsage]);

  const navigate = (view: AppView) => {
    setActiveView(view);
    if (view !== 'book-detail') {
      updateSettings({ lastView: view });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openBook = (bookId: string, tab: BookDetailTab = 'media') => {
    setActiveBookId(bookId);
    setBookTab(tab);
    setActiveView('book-detail');
    updateSettings({ lastView: 'book-detail', activeBookId: bookId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeBook = books.find((b) => b.id === activeBookId) ?? null;
  const activeBookMedia = activeBook
    ? media.filter((m) => m.bookId === activeBook.id)
    : [];
  const activeBookPages = activeBook
    ? pages.filter((p) => p.bookId === activeBook.id)
    : [];

  // Book CRUD
  const handleSaveBookModal = async (payload: {
    title: string;
    color: string;
    note: string;
    coverMediaId?: string;
  }) => {
    const now = new Date().toISOString();

    try {
      if (editingBook) {
        const updated: PictureBook = {
          ...editingBook,
          ...payload,
          updatedAt: now,
        };
        await dbApi.saveBook(updated);
        setBooks((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
        notify(`„${updated.title}“ wurde gespeichert.`, 'success');
      } else {
        const newBook: PictureBook = {
          id: createId('book'),
          title: payload.title,
          color: payload.color,
          note: payload.note,
          coverMediaId: payload.coverMediaId,
          createdAt: now,
          updatedAt: now,
        };
        const firstPage: BookPage = {
          id: createId('page'),
          bookId: newBook.id,
          title: 'Seite 1',
          order: 0,
          format: settings.defaultFormat,
          backgroundColor: '#FFFFFF',
          pattern: 'plain',
          elements: [],
          createdAt: now,
          updatedAt: now,
        };
        await dbApi.saveBook(newBook);
        await dbApi.savePage(firstPage);
        setBooks((prev) => [newBook, ...prev]);
        setPages((prev) => [...prev, firstPage]);
        openBook(newBook.id, 'media');
        notify(`Neues Bilderbuch „${newBook.title}“ erstellt.`, 'success');
      }
      setBookModalOpen(false);
      setEditingBook(null);
      void refreshStorageUsage();
    } catch {
      notify('Das Bilderbuch konnte nicht lokal gespeichert werden.', 'error');
    }
  };

  const handleDuplicateBook = async (source: PictureBook) => {
    const now = new Date().toISOString();
    const newBookId = createId('book');
    const mediaMap = new Map<string, string>();

    const sourceMedia = media.filter((m) => m.bookId === source.id);
    const clonedMedia: MediaItem[] = sourceMedia.map((m) => {
      const nextId = createId('media');
      mediaMap.set(m.id, nextId);
      return { ...m, id: nextId, bookId: newBookId, createdAt: now };
    });

    const sourcePages = pages.filter((p) => p.bookId === source.id);
    const clonedPages: BookPage[] = sourcePages.map((p) => ({
      ...p,
      id: createId('page'),
      bookId: newBookId,
      elements: p.elements.map((el) =>
        el.type === 'image'
          ? { ...el, id: createId('el'), mediaId: mediaMap.get(el.mediaId) ?? el.mediaId }
          : { ...el, id: createId('txt') },
      ),
      createdAt: now,
      updatedAt: now,
    }));

    const clonedBook: PictureBook = {
      ...source,
      id: newBookId,
      title: `${source.title} (Kopie)`,
      coverMediaId: source.coverMediaId ? mediaMap.get(source.coverMediaId) : undefined,
      createdAt: now,
      updatedAt: now,
    };

    try {
      await dbApi.saveBook(clonedBook);
      await dbApi.saveManyMedia(clonedMedia);
      await dbApi.saveManyPages(clonedPages);
      setBooks((prev) => [clonedBook, ...prev]);
      setMedia((prev) => [...prev, ...clonedMedia]);
      setPages((prev) => [...prev, ...clonedPages]);
      notify(`Kopie von „${source.title}“ erstellt.`, 'success');
      void refreshStorageUsage();
    } catch {
      notify('Das Buch konnte nicht kopiert werden.', 'error');
    }
  };

  const handleConfirmDeleteBook = async () => {
    if (!pendingDeleteBook) return;
    const targetId = pendingDeleteBook.id;
    const targetTitle = pendingDeleteBook.title;

    const removeMediaIds = media
      .filter((m) => m.bookId === targetId)
      .map((m) => m.id);
    const removePageIds = pages
      .filter((p) => p.bookId === targetId)
      .map((p) => p.id);

    try {
      await dbApi.deleteBook(targetId);
      await Promise.all([
        ...removeMediaIds.map((id) => dbApi.deleteMedia(id)),
        ...removePageIds.map((id) => dbApi.deletePage(id)),
      ]);
      setBooks((prev) => prev.filter((b) => b.id !== targetId));
      setMedia((prev) => prev.filter((m) => m.bookId !== targetId));
      setPages((prev) => prev.filter((p) => p.bookId !== targetId));
      if (activeBookId === targetId) {
        setActiveBookId(null);
        navigate('books');
      }
      notify(`„${targetTitle}“ wurde gelöscht.`, 'info');
      void refreshStorageUsage();
    } catch {
      notify('Fehler beim Löschen des Bilderbuchs.', 'error');
    } finally {
      setPendingDeleteBook(null);
    }
  };

  // Media Handlers
  const touchBook = async (book: PictureBook, patch?: Partial<PictureBook>) => {
    const updated: PictureBook = {
      ...book,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    await dbApi.saveBook(updated);
    setBooks((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
  };

  const appendMediaItems = async (items: MediaItem[]) => {
    if (!activeBook || items.length === 0) return;
    try {
      await dbApi.saveManyMedia(items);
      setMedia((prev) => [...prev, ...items]);

      const firstImg = items.find((m) => m.kind === 'image');
      if (!activeBook.coverMediaId && firstImg) {
        await touchBook(activeBook, { coverMediaId: firstImg.id });
      } else {
        await touchBook(activeBook);
      }
      void refreshStorageUsage();
    } catch {
      notify(
        'Dateien konnten nicht lokal gespeichert werden (Browser-Speicher voll?).',
        'error',
      );
      throw new Error('Speichern in IndexedDB fehlgeschlagen.');
    }
  };

  const handleAddCatalogImages = async (selected: CatalogImage[]) => {
    if (!activeBook || selected.length === 0) return;
    try {
      const converted = await Promise.all(
        selected.map((item) => catalogImageToMediaItem(item, activeBook.id)),
      );
      await appendMediaItems(converted);
      notify(
        `${converted.length} ${converted.length === 1 ? 'Bild' : 'Bilder'} ins Bilderbuch übernommen.`,
        'success',
      );
    } catch {
      notify('Bilder konnten nicht übernommen werden.', 'error');
    }
  };

  const handleAddClipboardBlobs = async (
    items: Array<{ blob: Blob; label: string }>,
  ) => {
    if (!activeBook || items.length === 0) return;
    try {
      const converted = await Promise.all(
        items.map((entry) =>
          blobToMediaItem(entry.blob, activeBook.id, 'clipboard', entry.label),
        ),
      );
      await appendMediaItems(converted);
      notify(
        `${converted.length} ${converted.length === 1 ? 'Bild' : 'Bilder'} aus der Zwischenablage eingefügt.`,
        'success',
      );
    } catch (err) {
      notify(
        err instanceof Error ? err.message : 'Einfügen fehlgeschlagen.',
        'error',
      );
    }
  };

  const handleUploadFiles = async (files: File[]) => {
    if (!activeBook || files.length === 0) return;
    const saved: MediaItem[] = [];
    for (const file of files) {
      try {
        const item = await blobToMediaItem(file, activeBook.id, 'upload');
        saved.push(item);
      } catch (err) {
        notify(
          err instanceof Error
            ? err.message
            : `„${file.name}“ konnte nicht geladen werden.`,
          'error',
        );
      }
    }
    if (saved.length > 0) {
      await appendMediaItems(saved);
      notify(
        `${saved.length} ${saved.length === 1 ? 'Datei' : 'Dateien'} hinzugefügt.`,
        'success',
      );
    }
  };

  const handleConfirmDeleteMedia = async () => {
    if (!pendingDeleteMedia) return;
    try {
      await dbApi.deleteMedia(pendingDeleteMedia.id);
      setMedia((prev) => prev.filter((m) => m.id !== pendingDeleteMedia.id));
      if (activeBook && activeBook.coverMediaId === pendingDeleteMedia.id) {
        await touchBook(activeBook, { coverMediaId: undefined });
      }
      notify(`„${pendingDeleteMedia.name}“ entfernt.`, 'info');
      void refreshStorageUsage();
    } catch {
      notify('Datei konnte nicht gelöscht werden.', 'error');
    } finally {
      setPendingDeleteMedia(null);
    }
  };

  // Page CRUD
  const handleSavePage = (nextPage: BookPage) => {
    setPages((prev) =>
      prev.some((p) => p.id === nextPage.id)
        ? prev.map((p) => (p.id === nextPage.id ? nextPage : p))
        : [...prev, nextPage],
    );
    void dbApi.savePage(nextPage).catch(() => {
      notify('Änderung konnte nicht gespeichert werden (Speicher voll?).', 'error');
    });
  };

  const handleCreatePage = async () => {
    if (!activeBook) return;
    const now = new Date().toISOString();
    const bookPages = pages.filter((p) => p.bookId === activeBook.id);
    const nextOrder =
      bookPages.reduce((max, p) => Math.max(max, p.order), -1) + 1;
    const newPage: BookPage = {
      id: createId('page'),
      bookId: activeBook.id,
      title: `Seite ${bookPages.length + 1}`,
      order: nextOrder,
      format: settings.defaultFormat,
      backgroundColor: '#FFFFFF',
      pattern: 'plain',
      elements: [],
      createdAt: now,
      updatedAt: now,
    };
    try {
      await dbApi.savePage(newPage);
      setPages((prev) => [...prev, newPage]);
      await touchBook(activeBook);
      notify(`„${newPage.title}“ angelegt.`, 'success');
    } catch {
      notify('Neue Seite konnte nicht lokal gespeichert werden.', 'error');
    }
  };

  const handleDuplicatePage = async (source: BookPage) => {
    if (!activeBook) return;
    const now = new Date().toISOString();
    const bookPages = pages.filter((p) => p.bookId === activeBook.id);
    const nextOrder =
      bookPages.reduce((max, p) => Math.max(max, p.order), -1) + 1;
    const clone: BookPage = {
      ...source,
      id: createId('page'),
      title: `${source.title} (Kopie)`,
      order: nextOrder,
      elements: source.elements.map((el) => ({
        ...el,
        id: createId(el.type === 'text' ? 'txt' : 'el'),
      })),
      createdAt: now,
      updatedAt: now,
    };
    try {
      await dbApi.savePage(clone);
      setPages((prev) => [...prev, clone]);
      await touchBook(activeBook);
      notify(`Seite „${source.title}“ dupliziert.`, 'success');
    } catch {
      notify('Seite konnte nicht kopiert werden.', 'error');
    }
  };

  const handleDeletePage = async (pageId: string) => {
    try {
      await dbApi.deletePage(pageId);
      setPages((prev) => prev.filter((p) => p.id !== pageId));
      notify('Seite gelöscht.', 'info');
    } catch {
      notify('Seite konnte nicht gelöscht werden.', 'error');
    }
  };

  // Ideas & Palettes
  const handleSaveIdea = (idea: IdeaNote) => {
    setIdeas((prev) =>
      prev.some((i) => i.id === idea.id)
        ? prev.map((i) => (i.id === idea.id ? idea : i))
        : [idea, ...prev],
    );
    void dbApi.saveIdea(idea).catch(() => {
      notify('Notiz konnte nicht gespeichert werden.', 'error');
    });
  };

  const handleDeleteIdea = async (id: string) => {
    try {
      await dbApi.deleteIdea(id);
      setIdeas((prev) => prev.filter((i) => i.id !== id));
      notify('Notiz gelöscht.', 'info');
    } catch {
      notify('Notiz konnte nicht gelöscht werden.', 'error');
    }
  };

  const handleSavePalette = (palette: ColorPalette) => {
    setPalettes((prev) => [palette, ...prev]);
    void dbApi.savePalette(palette).catch(() => {
      notify('Farbpalette konnte nicht gespeichert werden.', 'error');
    });
  };

  const handleDeletePalette = async (id: string) => {
    try {
      await dbApi.deletePalette(id);
      setPalettes((prev) => prev.filter((p) => p.id !== id));
      notify('Palette gelöscht.', 'info');
    } catch {
      notify('Palette konnte nicht gelöscht werden.', 'error');
    }
  };

  // JSON Backup Export & Import
  const handleExportBackup = () => {
    const exportedAt = new Date().toISOString();
    const payload: StudioBackup = {
      app: 'HannahExclusive',
      schemaVersion: 1,
      exportedAt,
      books,
      media,
      pages,
      ideas,
      palettes,
    };
    const json = JSON.stringify(payload);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = exportedAt.slice(0, 10);
    link.href = url;
    link.download = `${sanitizeFilename(`hannah-exclusive-backup-${dateStamp}`)}.json`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    updateSettings({ lastBackupAt: exportedAt });
    notify('Sicherheitskopie (JSON) wurde heruntergeladen.', 'success');
  };

  const handleImportBackupFile = async (file: File) => {
    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      const validation = validateBackupPayload(parsed);
      if (!validation.valid || !validation.backup) {
        notify(validation.error || 'Ungültige Backup-Datei.', 'error');
        return;
      }
      setPendingImportBackup(validation.backup);
    } catch {
      notify('Die Datei konnte nicht gelesen werden. Ist es eine gültige JSON-Sicherung?', 'error');
    }
  };

  const handleConfirmImportBackup = async () => {
    if (!pendingImportBackup) return;
    try {
      await replaceAllStudioData(pendingImportBackup);
      setBooks(pendingImportBackup.books);
      setMedia(pendingImportBackup.media);
      setPages(pendingImportBackup.pages);
      setIdeas(pendingImportBackup.ideas);
      setPalettes(pendingImportBackup.palettes);
      setActiveBookId(null);
      navigate('home');
      notify('Backup wurde vollständig wiederhergestellt.', 'success');
      void refreshStorageUsage();
    } catch {
      notify('Wiederherstellung fehlgeschlagen.', 'error');
    } finally {
      setPendingImportBackup(null);
    }
  };

  return (
    <div className="bg-karo-pink relative flex min-h-screen flex-col overflow-x-clip text-[#F4F5F8]">
      {/* Pastel-Wash ambient watercolor layer */}
      <div
        aria-hidden="true"
        className="pastel-wash-layer no-print pointer-events-none fixed inset-0 z-0"
      />
      {/* Crisp lightweight Laser-Grid perspective horizon floor */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 220"
        preserveAspectRatio="none"
        className="no-print pointer-events-none fixed right-0 bottom-0 left-0 z-0 h-52 w-full opacity-55"
      >
        <defs>
          <linearGradient id="laserFade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e845bf" stopOpacity="0" />
            <stop offset="45%" stopColor="#e845bf" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#d7266e" stopOpacity="0.65" />
          </linearGradient>
          <linearGradient id="laserHorizonGlow" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#e845bf" stopOpacity="0" />
            <stop offset="25%" stopColor="#e845bf" stopOpacity="0.45" />
            <stop offset="50%" stopColor="#e2983d" stopOpacity="0.5" />
            <stop offset="75%" stopColor="#e2204a" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#d7266e" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Horizontal perspective rings */}
        <line x1="0" y1="30" x2="1440" y2="30" stroke="url(#laserHorizonGlow)" strokeWidth="1.2" />
        <line x1="0" y1="54" x2="1440" y2="54" stroke="rgba(232,69,191,0.22)" strokeWidth="1" />
        <line x1="0" y1="84" x2="1440" y2="84" stroke="rgba(232,69,191,0.28)" strokeWidth="1" />
        <line x1="0" y1="120" x2="1440" y2="120" stroke="rgba(215,38,110,0.34)" strokeWidth="1" />
        <line x1="0" y1="164" x2="1440" y2="164" stroke="rgba(215,38,110,0.42)" strokeWidth="1.2" />
        <line x1="0" y1="210" x2="1440" y2="210" stroke="rgba(232,69,191,0.5)" strokeWidth="1.4" />
        {/* Perspective vanishing rays */}
        {[-680, -520, -380, -250, -130, 0, 130, 250, 380, 520, 680].map((offset) => (
          <line
            key={offset}
            x1={720 + offset * 0.25}
            y1="26"
            x2={720 + offset * 1.45}
            y2="220"
            stroke="url(#laserFade)"
            strokeWidth="1"
          />
        ))}
      </svg>

      {/* Content Layer */}
      <div className="relative z-10 flex min-h-screen flex-col">
        <Header
          activeView={activeView}
          onNavigate={navigate}
          onCreateBook={() => {
            setEditingBook(null);
            setBookModalOpen(true);
          }}
        />

        <div className="flex-1">
          {storageWarning && (
            <div
              role="alert"
              className="mx-auto mt-4 max-w-6xl px-4 sm:px-6 lg:px-8"
            >
              <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E2204A]/60 bg-[#2C1420] px-4 py-2.5 text-xs text-[#FFD6DF]">
                <span>{storageWarning}</span>
                <button
                  type="button"
                  onClick={() => setStorageWarning('')}
                  className="font-semibold underline hover:text-white"
                >
                  Ausblenden
                </button>
              </div>
            </div>
          )}
          {loading ? (
            <div className="mx-auto max-w-6xl px-4 py-20 text-center text-sm text-[#C2C8D6]">
              Deine Sammlung wird geladen…
            </div>
          ) : loadError ? (
            <div className="mx-auto max-w-xl px-4 py-20 text-center">
              <div className="rgb-flow-surface rounded-2xl p-8">
                <h1 className="font-display text-2xl font-light italic text-white">
                  Speicher nicht erreichbar
                </h1>
                <p className="mt-2 text-sm text-[#C2C8D6]">{loadError}</p>
              </div>
            </div>
          ) : activeView === 'home' ? (
            <HomeHub
              books={books}
              media={media}
              pages={pages}
              ideas={ideas}
              palettes={palettes}
              lastBackupAt={settings.lastBackupAt}
              storageUsageBytes={storageUsageBytes}
              onNavigate={navigate}
              onOpenBook={(id) => openBook(id, 'media')}
              onCreateBook={() => {
                setEditingBook(null);
                setBookModalOpen(true);
              }}
              onExportBackup={handleExportBackup}
              onImportBackupFile={(file) => void handleImportBackupFile(file)}
            />
          ) : activeView === 'books' ? (
            <BooksShelf
              books={books}
              media={media}
              pages={pages}
              sortBy={settings.sortBooksBy}
              onChangeSort={(sort) => updateSettings({ sortBooksBy: sort })}
              onCreateBook={() => {
                setEditingBook(null);
                setBookModalOpen(true);
              }}
              onOpenBook={(id) => openBook(id, 'media')}
              onEditBook={(book) => {
                setEditingBook(book);
                setBookModalOpen(true);
              }}
              onDuplicateBook={(book) => void handleDuplicateBook(book)}
              onRequestDeleteBook={(book) => setPendingDeleteBook(book)}
            />
          ) : activeView === 'book-detail' && activeBook ? (
            <BookWorkspace
              book={activeBook}
              mediaItems={activeBookMedia}
              pages={activeBookPages}
              activeTab={bookTab}
              onChangeTab={setBookTab}
              onBack={() => navigate('books')}
              onEditBook={() => {
                setEditingBook(activeBook);
                setBookModalOpen(true);
              }}
              onOpenAddMedia={(mode) => {
                setAddMediaMode(mode);
                setAddMediaOpen(true);
              }}
              onSetCover={(mediaId) => {
                void touchBook(activeBook, { coverMediaId: mediaId });
                notify('Titelbild aktualisiert.', 'success');
              }}
              onDeleteMedia={(item) => setPendingDeleteMedia(item)}
              onSavePage={handleSavePage}
              onCreatePage={() => void handleCreatePage()}
              onDuplicatePage={(pg) => void handleDuplicatePage(pg)}
              onDeletePage={(pageId) => void handleDeletePage(pageId)}
              onNotify={notify}
            />
          ) : activeView === 'ideas' ? (
            <IdeasModule
              ideas={ideas}
              onSaveIdea={handleSaveIdea}
              onDeleteIdea={(id) => void handleDeleteIdea(id)}
            />
          ) : (
            <ColorsModule
              palettes={palettes}
              onSavePalette={handleSavePalette}
              onDeletePalette={(id) => void handleDeletePalette(id)}
              onNotify={notify}
            />
          )}
        </div>

        <footer className="no-print border-t border-white/10 bg-[#0F101A]/90 backdrop-blur-sm">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-5 font-sans text-xs text-[#B4BBCB] sm:px-6 lg:px-8">
            <p className="font-display inline-flex items-center gap-2 text-base font-light italic text-white">
              <img
                src={`${import.meta.env.BASE_URL}favicon.svg`}
                alt=""
                aria-hidden="true"
                className="h-6 w-6 shrink-0 rounded-md shadow-[0_0_10px_rgba(232,69,191,0.35)]"
              />
              <span>HannahExclusive</span>
            </p>
            <p>
              Lokal im Browser gespeichert · Kein Konto nötig · Jederzeit erweiterbar
            </p>
          </div>
        </footer>
      </div>

      {/* Modals */}
      <BookFormModal
        open={bookModalOpen}
        initialBook={editingBook}
        availableImages={
          editingBook
            ? media.filter((m) => m.bookId === editingBook.id && m.kind === 'image')
            : []
        }
        onClose={() => {
          setBookModalOpen(false);
          setEditingBook(null);
        }}
        onSave={(payload) => void handleSaveBookModal(payload)}
      />

      {activeBook && (
        <AddMediaModal
          open={addMediaOpen}
          initialMode={addMediaMode}
          bookTitle={activeBook.title}
          onClose={() => setAddMediaOpen(false)}
          onAddCatalogImages={handleAddCatalogImages}
          onAddClipboardBlobs={handleAddClipboardBlobs}
          onUploadFiles={handleUploadFiles}
        />
      )}

      <ConfirmModal
        open={Boolean(pendingDeleteBook)}
        title="Bilderbuch löschen?"
        description={
          pendingDeleteBook
            ? `Möchtest du „${pendingDeleteBook.title}“ mit allen Bildern, PDFs und Seiten wirklich unwiderruflich löschen?`
            : ''
        }
        confirmLabel="Ja, löschen"
        onCancel={() => setPendingDeleteBook(null)}
        onConfirm={() => void handleConfirmDeleteBook()}
      />

      <ConfirmModal
        open={Boolean(pendingDeleteMedia)}
        title="Datei entfernen?"
        description={
          pendingDeleteMedia
            ? `Möchtest du „${pendingDeleteMedia.name}“ wirklich aus diesem Bilderbuch entfernen?`
            : ''
        }
        confirmLabel="Entfernen"
        onCancel={() => setPendingDeleteMedia(null)}
        onConfirm={() => void handleConfirmDeleteMedia()}
      />

      <ConfirmModal
        open={Boolean(pendingImportBackup)}
        title="Backup wiederherstellen?"
        description={
          pendingImportBackup
            ? `Das Backup enthält ${pendingImportBackup.books.length} Bilderbücher, ${pendingImportBackup.media.length} Medien und ${pendingImportBackup.pages.length} Seiten. Die aktuellen Daten in diesem Browser werden dadurch ersetzt.`
            : ''
        }
        confirmLabel="Backup laden"
        destructive={false}
        onCancel={() => setPendingImportBackup(null)}
        onConfirm={() => void handleConfirmImportBackup()}
      />

      <ToastStack
        toasts={toasts}
        onDismiss={(id) =>
          setToasts((prev) => prev.filter((item) => item.id !== id))
        }
      />
    </div>
  );
}
