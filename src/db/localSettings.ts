import type { LocalSettings } from '../types/studio';

const SETTINGS_KEY = 'hannah_exclusive_settings_v1';
const SEEDED_KEY = 'hannah_exclusive_seeded_v1';

export const DEFAULT_SETTINGS: LocalSettings = {
  lastView: 'home',
  activeBookId: null,
  defaultFormat: 'a5-portrait',
  lastBackupAt: null,
  sortBooksBy: 'updated',
};

export function loadLocalSettings(): LocalSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<LocalSettings>;
    const validView =
      parsed.lastView === 'home' ||
      parsed.lastView === 'books' ||
      parsed.lastView === 'book-detail' ||
      parsed.lastView === 'ideas' ||
      parsed.lastView === 'colors'
        ? parsed.lastView
        : DEFAULT_SETTINGS.lastView;
    const validSort =
      parsed.sortBooksBy === 'updated' || parsed.sortBooksBy === 'title'
        ? parsed.sortBooksBy
        : DEFAULT_SETTINGS.sortBooksBy;

    return {
      lastView: validView,
      activeBookId: typeof parsed.activeBookId === 'string' ? parsed.activeBookId : null,
      defaultFormat: parsed.defaultFormat ?? DEFAULT_SETTINGS.defaultFormat,
      lastBackupAt: typeof parsed.lastBackupAt === 'string' ? parsed.lastBackupAt : null,
      sortBooksBy: validSort,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveLocalSettings(settings: LocalSettings): boolean {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    return true;
  } catch {
    return false;
  }
}

export function hasBeenSeeded(): boolean {
  try {
    return localStorage.getItem(SEEDED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function markAsSeeded(): boolean {
  try {
    localStorage.setItem(SEEDED_KEY, 'true');
    return true;
  } catch {
    return false;
  }
}
