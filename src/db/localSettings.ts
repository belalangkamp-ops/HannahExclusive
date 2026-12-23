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
    return {
      lastView: parsed.lastView ?? DEFAULT_SETTINGS.lastView,
      activeBookId: parsed.activeBookId ?? null,
      defaultFormat: parsed.defaultFormat ?? DEFAULT_SETTINGS.defaultFormat,
      lastBackupAt: parsed.lastBackupAt ?? null,
      sortBooksBy: parsed.sortBooksBy ?? 'updated',
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveLocalSettings(settings: LocalSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota issues for lightweight UI preferences
  }
}

export function hasBeenSeeded(): boolean {
  try {
    return localStorage.getItem(SEEDED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function markAsSeeded(): void {
  try {
    localStorage.setItem(SEEDED_KEY, 'true');
  } catch {
    // Ignore
  }
}
