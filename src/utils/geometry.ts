import type {
  PageElement,
  PaperFormatId,
  PaperFormatSpec,
} from '../types/studio';

export const PAPER_FORMATS: PaperFormatSpec[] = [
  {
    id: 'a5-portrait',
    label: 'DIN A5 Hochformat (148 × 210 mm)',
    shortLabel: 'DIN A5 Hoch',
    widthMm: 148,
    heightMm: 210,
    widthPx: 592,
    heightPx: 840,
  },
  {
    id: 'a5-landscape',
    label: 'DIN A5 Querformat (210 × 148 mm)',
    shortLabel: 'DIN A5 Quer',
    widthMm: 210,
    heightMm: 148,
    widthPx: 840,
    heightPx: 592,
  },
  {
    id: 'a4-portrait',
    label: 'DIN A4 Hochformat (210 × 297 mm)',
    shortLabel: 'DIN A4 Hoch',
    widthMm: 210,
    heightMm: 297,
    widthPx: 630,
    heightPx: 891,
  },
  {
    id: 'square',
    label: 'Quadrat (200 × 200 mm)',
    shortLabel: 'Quadrat',
    widthMm: 200,
    heightMm: 200,
    widthPx: 680,
    heightPx: 680,
  },
  {
    id: 'postcard',
    label: 'Postkarte (148 × 105 mm)',
    shortLabel: 'Postkarte',
    widthMm: 148,
    heightMm: 105,
    widthPx: 740,
    heightPx: 525,
  },
];

export type ResizeHandle = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function getPaperFormat(id: PaperFormatId): PaperFormatSpec {
  return PAPER_FORMATS.find((format) => format.id === id) ?? PAPER_FORMATS[0];
}

export function normalizeRotation(deg: number): number {
  const rounded = Math.round(deg * 10) / 10;
  const mod = ((rounded % 360) + 360) % 360;
  return mod > 180 ? mod - 360 : mod;
}

export function clampNumber(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function fitDimensionsInside(
  naturalWidth: number,
  naturalHeight: number,
  maxWidth: number,
  maxHeight: number,
): { width: number; height: number } {
  const safeW = Math.max(1, naturalWidth || 1);
  const safeH = Math.max(1, naturalHeight || 1);
  const ratio = Math.min(maxWidth / safeW, maxHeight / safeH);
  return {
    width: Math.max(40, Math.round(safeW * ratio)),
    height: Math.max(40, Math.round(safeH * ratio)),
  };
}

export function resizeRect(
  start: Rect,
  handle: ResizeHandle,
  dx: number,
  dy: number,
  options: {
    keepAspectRatio: boolean;
    aspectRatio?: number;
    minSize?: number;
  },
): Rect {
  const minSize = options.minSize ?? 36;
  const ratio =
    options.aspectRatio && options.aspectRatio > 0
      ? options.aspectRatio
      : start.width / Math.max(1, start.height);

  let x = start.x;
  let y = start.y;
  let width = start.width;
  let height = start.height;

  const isEast = handle.includes('e');
  const isWest = handle.includes('w');
  const isSouth = handle.includes('s');
  const isNorth = handle.includes('n');

  if (isEast) {
    width = start.width + dx;
  }
  if (isWest) {
    width = start.width - dx;
    x = start.x + dx;
  }
  if (isSouth) {
    height = start.height + dy;
  }
  if (isNorth) {
    height = start.height - dy;
    y = start.y + dy;
  }

  if (options.keepAspectRatio) {
    const isHorizontalEdge = handle === 'e' || handle === 'w';
    const isVerticalEdge = handle === 'n' || handle === 's';

    if (isHorizontalEdge) {
      width = Math.max(minSize, width);
      height = width / ratio;
      y = start.y + (start.height - height) / 2;
      if (isWest) {
        x = start.x + (start.width - width);
      }
    } else if (isVerticalEdge) {
      height = Math.max(minSize, height);
      width = height * ratio;
      x = start.x + (start.width - width) / 2;
      if (isNorth) {
        y = start.y + (start.height - height);
      }
    } else {
      const candidateW = Math.max(minSize, width);
      const candidateH = Math.max(minSize, height);
      const scaleW = candidateW / start.width;
      const scaleH = candidateH / start.height;
      const scale =
        Math.abs(scaleW - 1) >= Math.abs(scaleH - 1) ? scaleW : scaleH;

      width = Math.max(minSize, start.width * scale);
      height = width / ratio;

      if (height < minSize) {
        height = minSize;
        width = height * ratio;
      }

      if (isWest) {
        x = start.x + (start.width - width);
      }
      if (isNorth) {
        y = start.y + (start.height - height);
      }
    }
  } else {
    if (width < minSize) {
      if (isWest) {
        x = start.x + (start.width - minSize);
      }
      width = minSize;
    }
    if (height < minSize) {
      if (isNorth) {
        y = start.y + (start.height - minSize);
      }
      height = minSize;
    }
  }

  return {
    x: Math.round(x),
    y: Math.round(y),
    width: Math.round(width),
    height: Math.round(height),
  };
}

export type ImageSizePresetId =
  | 'small'
  | 'medium'
  | 'large'
  | 'half-page'
  | 'full-page';

export interface ImageSizePreset {
  id: ImageSizePresetId;
  label: string;
  description: string;
}

export const IMAGE_SIZE_PRESETS: ImageSizePreset[] = [
  { id: 'small', label: 'Klein', description: 'ca. 30 % Breite' },
  { id: 'medium', label: 'Mittel', description: 'ca. 55 % Breite' },
  { id: 'large', label: 'Groß', description: 'ca. 82 % Breite' },
  { id: 'half-page', label: 'Halbe Seite', description: 'obere Hälfte' },
  { id: 'full-page', label: 'Ganze Seite', description: 'randnah einpassen' },
];

export function applyImageSizePreset(
  preset: ImageSizePresetId,
  page: PaperFormatSpec,
  naturalWidth: number,
  naturalHeight: number,
  keepAspectRatio: boolean,
): Rect {
  const margin = 32;
  const innerW = page.widthPx - margin * 2;
  const innerH = page.heightPx - margin * 2;

  let targetMaxW = innerW * 0.55;
  let targetMaxH = innerH * 0.55;

  if (preset === 'small') {
    targetMaxW = innerW * 0.32;
    targetMaxH = innerH * 0.32;
  } else if (preset === 'medium') {
    targetMaxW = innerW * 0.56;
    targetMaxH = innerH * 0.56;
  } else if (preset === 'large') {
    targetMaxW = innerW * 0.84;
    targetMaxH = innerH * 0.72;
  } else if (preset === 'half-page') {
    targetMaxW = innerW;
    targetMaxH = innerH * 0.46;
  } else if (preset === 'full-page') {
    targetMaxW = innerW;
    targetMaxH = innerH;
  }

  const size = keepAspectRatio
    ? fitDimensionsInside(naturalWidth, naturalHeight, targetMaxW, targetMaxH)
    : {
        width: Math.round(targetMaxW),
        height: Math.round(targetMaxH),
      };

  return {
    x: Math.round((page.widthPx - size.width) / 2),
    y:
      preset === 'half-page'
        ? margin
        : Math.round((page.heightPx - size.height) / 2),
    width: size.width,
    height: size.height,
  };
}

export function reorderZIndices<T extends PageElement>(
  elements: T[],
  elementId: string,
  direction: 'front' | 'back' | 'forward' | 'backward',
): T[] {
  const sorted = [...elements].sort((a, b) => a.zIndex - b.zIndex);
  const idx = sorted.findIndex((el) => el.id === elementId);
  if (idx === -1) return elements;

  const [item] = sorted.splice(idx, 1);

  if (direction === 'front') {
    sorted.push(item);
  } else if (direction === 'back') {
    sorted.unshift(item);
  } else if (direction === 'forward') {
    sorted.splice(Math.min(sorted.length, idx + 1), 0, item);
  } else {
    sorted.splice(Math.max(0, idx - 1), 0, item);
  }

  return sorted.map((el, index) => ({
    ...el,
    zIndex: index + 1,
  }));
}
