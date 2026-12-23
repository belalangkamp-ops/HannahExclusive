import type { CatalogImage, MediaItem } from '../types/studio';
import { estimateDataUrlBytes } from './backup';
import { createId } from './ids';

export function readFileAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Datei konnte nicht gelesen werden.'));
      }
    };
    reader.onerror = () =>
      reject(reader.error ?? new Error('Fehler beim Lesen der Datei.'));
    reader.readAsDataURL(file);
  });
}

export function measureImageDimensions(
  src: string,
): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      resolve({
        width: img.naturalWidth || img.width || 800,
        height: img.naturalHeight || img.height || 600,
      });
    };
    img.onerror = () => resolve({ width: 800, height: 600 });
    img.src = src;
  });
}

export async function catalogImageToMediaItem(
  item: CatalogImage,
  bookId: string,
): Promise<MediaItem> {
  let finalDataUrl = item.dataUrl;
  let mimeType = item.isSvg ? 'image/svg+xml' : 'image/jpeg';

  // Ensure bundled relative asset URLs are converted to portable data URLs
  // so JSON backups and canvas exports always remain self-contained offline.
  if (!finalDataUrl.startsWith('data:')) {
    try {
      const response = await fetch(finalDataUrl);
      const blob = await response.blob();
      mimeType = blob.type || mimeType;
      finalDataUrl = await readFileAsDataUrl(blob);
    } catch {
      // Keep original URL if fetch fails
    }
  }

  return {
    id: createId('media'),
    bookId,
    kind: 'image',
    name: item.title,
    mimeType,
    dataUrl: finalDataUrl,
    width: item.width,
    height: item.height,
    sizeBytes: estimateDataUrlBytes(finalDataUrl),
    source: 'search',
    tags: item.tags,
    createdAt: new Date().toISOString(),
  };
}

export async function blobToMediaItem(
  file: File | Blob,
  bookId: string,
  source: 'upload' | 'clipboard',
  fallbackName?: string,
): Promise<MediaItem> {
  const mime = file.type || '';
  const isPdf =
    mime === 'application/pdf' ||
    (file instanceof File && file.name.toLowerCase().endsWith('.pdf'));

  if (!isPdf && !mime.startsWith('image/')) {
    throw new Error('Bitte wähle nur Bilddateien (JPG, PNG, WebP, GIF, SVG) oder PDF-Dateien aus.');
  }

  const maxBytes = isPdf ? 25 * 1024 * 1024 : 15 * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new Error(
      isPdf
        ? 'Die PDF-Datei ist größer als 25 MB. Bitte wähle eine kleinere Datei.'
        : 'Das Bild ist größer als 15 MB. Bitte wähle ein kleineres Bild.',
    );
  }

  const dataUrl = await readFileAsDataUrl(file);
  const name =
    file instanceof File && file.name
      ? file.name.replace(/\.(png|jpe?g|webp|gif|svg)$/i, '')
      : fallbackName ?? (isPdf ? 'Dokument.pdf' : 'Eingefügtes Bild');

  if (isPdf) {
    return {
      id: createId('media'),
      bookId,
      kind: 'pdf',
      name: file instanceof File ? file.name : `${name}.pdf`,
      mimeType: 'application/pdf',
      dataUrl,
      sizeBytes: file.size || estimateDataUrlBytes(dataUrl),
      source,
      createdAt: new Date().toISOString(),
    };
  }

  const dimensions = await measureImageDimensions(dataUrl);

  return {
    id: createId('media'),
    bookId,
    kind: 'image',
    name,
    mimeType: mime || 'image/png',
    dataUrl,
    width: dimensions.width,
    height: dimensions.height,
    sizeBytes: file.size || estimateDataUrlBytes(dataUrl),
    source,
    createdAt: new Date().toISOString(),
  };
}
