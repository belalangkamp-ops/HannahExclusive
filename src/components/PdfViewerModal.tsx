import {
  ChevronLeft,
  ChevronRight,
  Download,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type { MediaItem } from '../types/studio';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface PdfViewerModalProps {
  item: MediaItem | null;
  onClose: () => void;
}

function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const commaIdx = dataUrl.indexOf(',');
  const base64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function PdfViewerModal({ item, onClose }: PdfViewerModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [scale, setScale] = useState(1.25);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!item) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [item, onClose]);

  useEffect(() => {
    if (!item) {
      setPdfDoc(null);
      setNumPages(0);
      setPageNumber(1);
      setError('');
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError('');
    setPageNumber(1);
    setScale(1.25);

    let task: pdfjsLib.PDFDocumentLoadingTask | null = null;

    const load = async () => {
      try {
        const bytes = dataUrlToUint8Array(item.dataUrl);
        task = pdfjsLib.getDocument({ data: bytes });
        const doc = await task.promise;
        if (cancelled) {
          void task.destroy();
          return;
        }
        setPdfDoc(doc);
        setNumPages(doc.numPages);
      } catch {
        if (!cancelled) {
          setError(
            'Diese PDF-Datei konnte im internen Viewer nicht gerendert werden. Du kannst sie unten herunterladen.',
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [item]);

  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return;
    let cancelled = false;
    let renderTask: pdfjsLib.RenderTask | null = null;

    const renderPage = async () => {
      try {
        const page = await pdfDoc.getPage(pageNumber);
        if (cancelled || !canvasRef.current) return;
        const viewport = page.getViewport({ scale });
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const dpr = window.devicePixelRatio || 1;
        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        renderTask = page.render({
          canvasContext: ctx,
          viewport,
          canvas,
        });
        await renderTask.promise;
      } catch {
        // Ignore cancelled renders during rapid page/zoom changes
      }
    };

    void renderPage();

    return () => {
      cancelled = true;
      renderTask?.cancel();
    };
  }, [pdfDoc, pageNumber, scale]);

  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#090912]/95 text-white"
      role="dialog"
      aria-modal="true"
      aria-label={`PDF-Ansicht: ${item.name}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 bg-[#161826] px-4 py-3 sm:px-6">
        <div className="min-w-0">
          <h2 className="truncate font-display text-lg font-light italic text-white">
            {item.name}
          </h2>
          <p className="font-sans text-xs text-[#C2C8D6]">
            {numPages > 0 ? `Seite ${pageNumber} von ${numPages}` : 'PDF-Dokument'}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            disabled={scale <= 0.7}
            onClick={() => setScale((s) => Math.max(0.6, Math.round((s - 0.2) * 10) / 10))}
            aria-label="Verkleinern"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-40"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="min-w-[46px] text-center font-mono text-xs tabular-nums">
            {Math.round(scale * 100)}%
          </span>
          <button
            type="button"
            disabled={scale >= 2.4}
            onClick={() => setScale((s) => Math.min(2.4, Math.round((s + 0.2) * 10) / 10))}
            aria-label="Vergrößern"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-40"
          >
            <ZoomIn className="h-4 w-4" />
          </button>

          <a
            href={item.dataUrl}
            download={item.name.endsWith('.pdf') ? item.name : `${item.name}.pdf`}
            className="inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold hover:bg-white/25"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Herunterladen</span>
          </a>

          <button
            type="button"
            onClick={onClose}
            aria-label="PDF-Ansicht schließen"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-[#DB2777]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 items-start justify-center overflow-auto p-4 sm:p-8">
        {loading && (
          <p className="mt-16 text-sm text-[#C2C8D6]">PDF wird geladen…</p>
        )}
        {!loading && error && (
          <div className="rgb-flow-surface mt-12 max-w-md rounded-2xl p-6 text-center">
            <p className="text-sm text-white">{error}</p>
            <a
              href={item.dataUrl}
              download={item.name.endsWith('.pdf') ? item.name : `${item.name}.pdf`}
              className="y2k-gloss-btn mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-white"
            >
              <Download className="h-4 w-4" />
              <span>PDF herunterladen</span>
            </a>
          </div>
        )}
        {!loading && !error && (
          <canvas
            ref={canvasRef}
            className="rounded-lg bg-white shadow-[0_0_40px_rgba(232,69,191,0.28)]"
          />
        )}
      </div>

      {numPages > 1 && (
        <div className="flex items-center justify-center gap-4 border-t border-white/15 bg-[#161826] px-4 py-3">
          <button
            type="button"
            disabled={pageNumber <= 1}
            onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
            className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#454965] bg-[#25283A] px-3.5 py-1.5 text-sm font-medium text-white hover:border-[#E845BF] disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Vorherige Seite</span>
          </button>
          <span className="font-mono text-sm tabular-nums text-[#C2C8D6]">
            {pageNumber} / {numPages}
          </span>
          <button
            type="button"
            disabled={pageNumber >= numPages}
            onClick={() => setPageNumber((p) => Math.min(numPages, p + 1))}
            className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#454965] bg-[#25283A] px-3.5 py-1.5 text-sm font-medium text-white hover:border-[#E845BF] disabled:opacity-40"
          >
            <span>Nächste Seite</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
