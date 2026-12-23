import { RotateCw } from 'lucide-react';
import { useRef, useState } from 'react';
import type {
  BookPage,
  MediaItem,
  PageElement,
  PaperFormatSpec,
  TextPageElement,
} from '../types/studio';
import {
  normalizeRotation,
  resizeRect,
  type ResizeHandle,
} from '../utils/geometry';

interface EditorCanvasProps {
  page: BookPage;
  spec: PaperFormatSpec;
  zoom: number;
  mediaItems: MediaItem[];
  selectedId: string | null;
  editingTextId: string | null;
  onSelect: (id: string | null) => void;
  onStartEditText: (id: string | null) => void;
  onUpdateElement: (id: string, patch: Partial<PageElement>) => void;
  onCommitInteraction: (nextElements: PageElement[]) => void;
}

const HANDLES: Array<{ id: ResizeHandle; className: string; cursor: string }> = [
  { id: 'nw', className: '-top-2 -left-2', cursor: 'nwse-resize' },
  { id: 'n', className: '-top-2 left-1/2 -translate-x-1/2', cursor: 'ns-resize' },
  { id: 'ne', className: '-top-2 -right-2', cursor: 'nesw-resize' },
  { id: 'e', className: 'top-1/2 -right-2 -translate-y-1/2', cursor: 'ew-resize' },
  { id: 'se', className: '-right-2 -bottom-2', cursor: 'nwse-resize' },
  { id: 's', className: '-bottom-2 left-1/2 -translate-x-1/2', cursor: 'ns-resize' },
  { id: 'sw', className: '-bottom-2 -left-2', cursor: 'nesw-resize' },
  { id: 'w', className: 'top-1/2 -left-2 -translate-y-1/2', cursor: 'ew-resize' },
];

function getFontCss(family: TextPageElement['fontFamily']): string {
  if (family === 'serif') return '"Fraunces", Georgia, serif';
  if (family === 'mono') return '"JetBrains Mono", ui-monospace, monospace';
  return '"Plus Jakarta Sans", system-ui, sans-serif';
}

export function EditorCanvas({
  page,
  spec,
  zoom,
  mediaItems,
  selectedId,
  editingTextId,
  onSelect,
  onStartEditText,
  onUpdateElement,
  onCommitInteraction,
}: EditorCanvasProps) {
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const [liveElements, setLiveElements] = useState<PageElement[] | null>(null);

  const displayElements = [...(liveElements ?? page.elements)].sort(
    (a, b) => a.zIndex - b.zIndex,
  );

  const startDrag = (
    e: React.PointerEvent,
    el: PageElement,
    mode: 'move' | 'resize' | 'rotate',
    handle?: ResizeHandle,
  ) => {
    if (editingTextId === el.id && mode === 'move') return;
    e.stopPropagation();
    e.preventDefault();

    onSelect(el.id);
    if (mode !== 'move') onStartEditText(null);

    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const startRect = { x: el.x, y: el.y, width: el.width, height: el.height };
    const startElements = page.elements;

    const sheetBounds = sheetRef.current?.getBoundingClientRect();
    const centerClientX = sheetBounds
      ? sheetBounds.left + (el.x + el.width / 2) * zoom
      : startClientX;
    const centerClientY = sheetBounds
      ? sheetBounds.top + (el.y + el.height / 2) * zoom
      : startClientY;
    const startAngle = Math.atan2(
      startClientY - centerClientY,
      startClientX - centerClientX,
    );
    const startRotation = el.rotation;

    let latestElements = startElements;

    const handleMove = (moveEvent: PointerEvent) => {
      const dx = (moveEvent.clientX - startClientX) / zoom;
      const dy = (moveEvent.clientY - startClientY) / zoom;

      if (mode === 'move') {
        latestElements = startElements.map((item) =>
          item.id === el.id
            ? {
                ...item,
                x: Math.round(startRect.x + dx),
                y: Math.round(startRect.y + dy),
              }
            : item,
        );
      } else if (mode === 'resize' && handle) {
        // Rotate pointer delta back into the element's local axes
        const rad = (-el.rotation * Math.PI) / 180;
        const localDx = dx * Math.cos(rad) - dy * Math.sin(rad);
        const localDy = dx * Math.sin(rad) + dy * Math.cos(rad);

        const keepRatio = el.type === 'image' ? el.keepAspectRatio : false;
        const aspect =
          el.type === 'image'
            ? (el.naturalWidth || startRect.width) /
              Math.max(1, el.naturalHeight || startRect.height)
            : undefined;

        const nextRect = resizeRect(startRect, handle, localDx, localDy, {
          keepAspectRatio: keepRatio,
          aspectRatio: aspect,
          minSize: el.type === 'text' ? 48 : 36,
        });

        latestElements = startElements.map((item) =>
          item.id === el.id ? { ...item, ...nextRect } : item,
        );
      } else if (mode === 'rotate') {
        const currentAngle = Math.atan2(
          moveEvent.clientY - centerClientY,
          moveEvent.clientX - centerClientX,
        );
        const deltaDeg = ((currentAngle - startAngle) * 180) / Math.PI;
        let nextRotation = normalizeRotation(startRotation + deltaDeg);
        // Gentle snap to 0, ±45, ±90, ±180 when holding Shift
        if (moveEvent.shiftKey) {
          nextRotation = Math.round(nextRotation / 15) * 15;
        }
        latestElements = startElements.map((item) =>
          item.id === el.id ? { ...item, rotation: nextRotation } : item,
        );
      }

      setLiveElements(latestElements);
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      setLiveElements(null);
      if (latestElements !== startElements) {
        onCommitInteraction(latestElements);
      }
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const patternClass =
    page.pattern === 'dots'
      ? 'paper-dots'
      : page.pattern === 'lined'
        ? 'paper-lined'
        : '';

  return (
    <div
      className="flex items-start justify-center p-4 sm:p-8"
      onPointerDown={() => {
        onSelect(null);
        onStartEditText(null);
      }}
    >
      <div
        style={{
          width: Math.round(spec.widthPx * zoom),
          height: Math.round(spec.heightPx * zoom),
        }}
        className="relative shrink-0"
      >
        <div
          ref={sheetRef}
          data-testid="editor-paper-sheet"
          style={{
            width: spec.widthPx,
            height: spec.heightPx,
            backgroundColor: page.backgroundColor || '#FFFFFF',
            transform: `scale(${zoom})`,
            transformOrigin: 'top left',
          }}
          className={`print-page-sheet relative overflow-hidden rounded-sm border border-[#D4DAE2] shadow-lg ${patternClass}`}
        >
          {displayElements.map((el) => {
            const isSelected = selectedId === el.id;
            const isEditing = editingTextId === el.id && el.type === 'text';

            return (
              <div
                key={el.id}
                data-element-id={el.id}
                onPointerDown={(e) => {
                  if (isEditing) {
                    e.stopPropagation();
                    return;
                  }
                  startDrag(e, el, 'move');
                }}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  if (el.type === 'text') {
                    onSelect(el.id);
                    onStartEditText(el.id);
                  }
                }}
                style={{
                  left: el.x,
                  top: el.y,
                  width: el.width,
                  height: el.height,
                  zIndex: el.zIndex,
                  transform: `rotate(${el.rotation}deg)`,
                  touchAction: 'none',
                }}
                className={`absolute select-none ${
                  isSelected
                    ? 'ring-2 ring-[#D6336C]'
                    : 'hover:ring-1 hover:ring-[#D6336C]/50'
                } ${isEditing ? 'cursor-text' : 'cursor-move'}`}
              >
                {el.type === 'image' ? (
                  (() => {
                    const media = mediaItems.find((m) => m.id === el.mediaId);
                    if (!media) {
                      return (
                        <div className="flex h-full w-full items-center justify-center bg-[#EAECEF] p-2 text-center text-xs text-[#5C6370]">
                          Bild entfernt
                        </div>
                      );
                    }
                    return (
                      <img
                        src={media.dataUrl}
                        alt={media.name}
                        draggable={false}
                        referrerPolicy="no-referrer"
                        style={{ borderRadius: el.borderRadius || 0 }}
                        className="pointer-events-none h-full w-full object-fill"
                      />
                    );
                  })()
                ) : (
                  <div
                    style={{
                      backgroundColor: el.backgroundColor || 'transparent',
                      border: el.showBorder
                        ? '1.5px solid rgba(24, 27, 34, 0.2)'
                        : 'none',
                      fontFamily: getFontCss(el.fontFamily),
                      fontSize: el.fontSize,
                      color: el.color,
                      textAlign: el.align,
                      fontWeight: el.bold ? 700 : 400,
                      fontStyle: el.italic ? 'italic' : 'normal',
                      textDecoration: el.underline ? 'underline' : 'none',
                      lineHeight: 1.32,
                    }}
                    className="h-full w-full overflow-hidden rounded-lg p-3"
                  >
                    {isEditing ? (
                      <textarea
                        autoFocus
                        value={el.text}
                        aria-label="Textfeld bearbeiten"
                        onChange={(e) =>
                          onUpdateElement(el.id, { text: e.target.value })
                        }
                        onBlur={() => onStartEditText(null)}
                        onKeyDown={(e) => e.stopPropagation()}
                        style={{
                          fontFamily: 'inherit',
                          fontSize: 'inherit',
                          color: 'inherit',
                          textAlign: 'inherit',
                          fontWeight: 'inherit',
                          fontStyle: 'inherit',
                          textDecoration: 'inherit',
                          lineHeight: 'inherit',
                        }}
                        className="h-full w-full resize-none bg-transparent focus:outline-none"
                      />
                    ) : (
                      <div className="h-full w-full whitespace-pre-wrap break-words">
                        {el.text || 'Doppelklick zum Schreiben…'}
                      </div>
                    )}
                  </div>
                )}

                {/* Selection Handles (hidden on print) */}
                {isSelected && !isEditing && (
                  <>
                    {/* Rotation Handle */}
                    <button
                      type="button"
                      aria-label="Element drehen"
                      title="Ziehen zum Drehen (Umschalt für 15°-Schritte)"
                      onPointerDown={(e) => startDrag(e, el, 'rotate')}
                      className="no-print absolute -top-9 left-1/2 flex h-7 w-7 -translate-x-1/2 cursor-grab items-center justify-center rounded-full border border-[#D6336C] bg-white text-[#D6336C] shadow-sm active:cursor-grabbing"
                    >
                      <RotateCw className="h-3.5 w-3.5" />
                    </button>
                    <span
                      aria-hidden="true"
                      className="no-print pointer-events-none absolute -top-2 left-1/2 h-2 w-px -translate-x-1/2 bg-[#D6336C]"
                    />

                    {/* 8 Resize Handles */}
                    {HANDLES.map((h) => (
                      <span
                        key={h.id}
                        role="presentation"
                        onPointerDown={(e) => startDrag(e, el, 'resize', h.id)}
                        style={{ cursor: h.cursor }}
                        className={`no-print absolute h-3.5 w-3.5 rounded-full border-2 border-[#D6336C] bg-white shadow-sm ${h.className}`}
                      />
                    ))}
                  </>
                )}
              </div>
            );
          })}

          {displayElements.length === 0 && (
            <div className="no-print pointer-events-none flex h-full w-full items-center justify-center p-10 text-center">
              <p className="max-w-xs text-sm text-[#868E96]">
                Klicke links auf ein Bild aus deinem Buch oder füge oben ein Textfeld hinzu.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
