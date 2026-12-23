import type { StudioBackup } from '../types/studio';

export function sanitizeFilename(name: string, fallback = 'hannah-exclusive'): string {
  const cleaned = name
    .trim()
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || fallback;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1).replace('.', ',')} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2).replace('.', ',')} MB`;
}

export function estimateDataUrlBytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return dataUrl.length;
  const header = dataUrl.slice(0, commaIdx);
  const payload = dataUrl.slice(commaIdx + 1);
  if (header.includes(';base64')) {
    return Math.round((payload.length * 3) / 4);
  }
  return payload.length;
}

export function validateBackupPayload(raw: unknown): {
  valid: boolean;
  error?: string;
  backup?: StudioBackup;
} {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, error: 'Die Datei enthält kein gültiges Backup-Format.' };
  }

  const candidate = raw as Partial<StudioBackup>;

  if (candidate.app !== 'HannahExclusive') {
    return {
      valid: false,
      error: 'Diese Datei gehört nicht zu HannahExclusive.',
    };
  }

  if (candidate.schemaVersion !== 1) {
    return {
      valid: false,
      error: 'Die Backup-Version wird von dieser App-Version nicht unterstützt.',
    };
  }

  if (
    !Array.isArray(candidate.books) ||
    !Array.isArray(candidate.media) ||
    !Array.isArray(candidate.pages)
  ) {
    return {
      valid: false,
      error: 'Im Backup fehlen Bilderbücher, Medien oder Seiten.',
    };
  }

  return {
    valid: true,
    backup: {
      app: 'HannahExclusive',
      schemaVersion: 1,
      exportedAt:
        typeof candidate.exportedAt === 'string'
          ? candidate.exportedAt
          : new Date().toISOString(),
      books: candidate.books,
      media: candidate.media,
      pages: candidate.pages,
      ideas: Array.isArray(candidate.ideas) ? candidate.ideas : [],
      palettes: Array.isArray(candidate.palettes) ? candidate.palettes : [],
    },
  };
}
