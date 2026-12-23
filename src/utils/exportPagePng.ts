import type { BookPage, MediaItem, TextPageElement } from '../types/studio';
import { getPaperFormat } from './geometry';

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Bild konnte für Export nicht geladen werden.'));
    img.src = src;
  });
}

function getCanvasFontFamily(family: TextPageElement['fontFamily']): string {
  if (family === 'serif') return '"Fraunces", Georgia, serif';
  if (family === 'mono') return '"JetBrains Mono", ui-monospace, monospace';
  return '"Plus Jakarta Sans", system-ui, sans-serif';
}

function wrapParagraph(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  lines.push(current);
  return lines;
}

export async function exportPageToPng(
  page: BookPage,
  mediaItems: MediaItem[],
  bookTitle: string,
): Promise<string> {
  const spec = getPaperFormat(page.format);
  const scale = 2; // Crisp high-resolution export
  const canvas = document.createElement('canvas');
  canvas.width = spec.widthPx * scale;
  canvas.height = spec.heightPx * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas-Export wird von diesem Browser nicht unterstützt.');

  ctx.scale(scale, scale);

  // Background
  ctx.fillStyle = page.backgroundColor || '#FFFFFF';
  ctx.fillRect(0, 0, spec.widthPx, spec.heightPx);

  if (page.pattern === 'dots') {
    ctx.fillStyle = 'rgba(24, 27, 34, 0.16)';
    for (let y = 9; y < spec.heightPx; y += 18) {
      for (let x = 9; x < spec.widthPx; x += 18) {
        ctx.beginPath();
        ctx.arc(x, y, 1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (page.pattern === 'lined') {
    ctx.strokeStyle = 'rgba(24, 27, 34, 0.1)';
    ctx.lineWidth = 1;
    for (let y = 28; y < spec.heightPx; y += 28) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(spec.widthPx, y);
      ctx.stroke();
    }
  }

  const ordered = [...page.elements].sort((a, b) => a.zIndex - b.zIndex);

  for (const el of ordered) {
    ctx.save();
    const cx = el.x + el.width / 2;
    const cy = el.y + el.height / 2;
    ctx.translate(cx, cy);
    ctx.rotate((el.rotation * Math.PI) / 180);

    if (el.type === 'image') {
      const media = mediaItems.find((m) => m.id === el.mediaId);
      if (media) {
        try {
          const img = await loadHtmlImage(media.dataUrl);
          const r = Math.min(el.borderRadius || 0, el.width / 2, el.height / 2);
          ctx.beginPath();
          if (r > 0 && typeof ctx.roundRect === 'function') {
            ctx.roundRect(-el.width / 2, -el.height / 2, el.width, el.height, r);
          } else {
            ctx.rect(-el.width / 2, -el.height / 2, el.width, el.height);
          }
          ctx.clip();
          ctx.drawImage(img, -el.width / 2, -el.height / 2, el.width, el.height);
        } catch {
          ctx.fillStyle = '#EAECEF';
          ctx.fillRect(-el.width / 2, -el.height / 2, el.width, el.height);
        }
      }
    } else {
      const left = -el.width / 2;
      const top = -el.height / 2;

      if (el.backgroundColor && el.backgroundColor !== 'transparent') {
        ctx.fillStyle = el.backgroundColor;
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') {
          ctx.roundRect(left, top, el.width, el.height, 8);
        } else {
          ctx.rect(left, top, el.width, el.height);
        }
        ctx.fill();
      }

      if (el.showBorder) {
        ctx.strokeStyle = 'rgba(24, 27, 34, 0.2)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(left, top, el.width, el.height);
      }

      const padding = 12;
      const fontStyle = `${el.italic ? 'italic ' : ''}${el.bold ? '700 ' : '400 '}${el.fontSize}px ${getCanvasFontFamily(el.fontFamily)}`;
      ctx.font = fontStyle;
      ctx.fillStyle = el.color || '#181B22';
      ctx.textBaseline = 'top';
      ctx.textAlign = el.align;

      const lineHeight = el.fontSize * 1.32;
      const paragraphs = (el.text || '').split('\n');
      let cursorY = top + padding;
      const maxWidth = Math.max(20, el.width - padding * 2);

      for (const paragraph of paragraphs) {
        const lines = wrapParagraph(ctx, paragraph, maxWidth);
        for (const line of lines) {
          let anchorX = left + padding;
          if (el.align === 'center') anchorX = 0;
          else if (el.align === 'right') anchorX = left + el.width - padding;

          ctx.fillText(line, anchorX, cursorY);

          if (el.underline && line.trim()) {
            const metrics = ctx.measureText(line);
            let ux = anchorX;
            if (el.align === 'center') ux = anchorX - metrics.width / 2;
            else if (el.align === 'right') ux = anchorX - metrics.width;
            ctx.fillRect(ux, cursorY + el.fontSize + 1, metrics.width, Math.max(1, el.fontSize / 16));
          }

          cursorY += lineHeight;
        }
      }
    }

    ctx.restore();
  }

  // Trigger download safely
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  const safeName = `${bookTitle}-${page.title}`
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9-_]+/g, '-');
  link.download = `${safeName || 'seite'}.png`;
  link.href = dataUrl;
  link.click();

  return dataUrl;
}
