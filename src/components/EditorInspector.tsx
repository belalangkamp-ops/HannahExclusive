import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  Bold,
  Copy,
  Italic,
  Lock,
  Maximize2,
  RotateCcw,
  Trash2,
  Underline,
  Unlock,
} from 'lucide-react';
import type {
  BookPage,
  PageElement,
  PaperFormatId,
  PaperPattern,
  TextFontId,
} from '../types/studio';
import {
  applyImageSizePreset,
  getPaperFormat,
  IMAGE_SIZE_PRESETS,
  PAPER_FORMATS,
  type ImageSizePresetId,
} from '../utils/geometry';

interface EditorInspectorProps {
  page: BookPage;
  selectedElement: PageElement | null;
  onUpdatePage: (patch: Partial<BookPage>) => void;
  onUpdateElement: (id: string, patch: Partial<PageElement>) => void;
  onDuplicateElement: (id: string) => void;
  onDeleteElement: (id: string) => void;
  onReorderElement: (id: string, direction: 'front' | 'back') => void;
  onStartEditText: (id: string) => void;
}

const PAPER_BG_SWATCHES = [
  { label: 'Weiß', hex: '#FFFFFF' },
  { label: 'Elfenbein', hex: '#FFFDF7' },
  { label: 'Rosé', hex: '#FFF0F6' },
  { label: 'Himmelblau', hex: '#F3FAFF' },
  { label: 'Salbei', hex: '#F3FAF4' },
  { label: 'Lavendel', hex: '#F6F3FF' },
];

const TEXT_COLOR_SWATCHES = [
  '#181B22',
  '#495057',
  '#DB2777',
  '#1C7ED6',
  '#2F9E44',
  '#D97706',
  '#6741D9',
  '#FFFFFF',
];

const TEXT_BG_SWATCHES = [
  { label: 'Ohne', hex: 'transparent' },
  { label: 'Weiß', hex: '#FFFFFF' },
  { label: 'Rosé', hex: '#FFF0F6' },
  { label: 'Blau', hex: '#E7F5FF' },
  { label: 'Gelb', hex: '#FFF9DB' },
  { label: 'Grün', hex: '#EBFBEE' },
];

export function EditorInspector({
  page,
  selectedElement,
  onUpdatePage,
  onUpdateElement,
  onDuplicateElement,
  onDeleteElement,
  onReorderElement,
  onStartEditText,
}: EditorInspectorProps) {
  const spec = getPaperFormat(page.format);

  const handleSizePreset = (presetId: ImageSizePresetId) => {
    if (!selectedElement || selectedElement.type !== 'image') return;
    const rect = applyImageSizePreset(
      presetId,
      spec,
      selectedElement.naturalWidth,
      selectedElement.naturalHeight,
      selectedElement.keepAspectRatio,
    );
    onUpdateElement(selectedElement.id, rect);
  };

  const handleRestoreRatio = () => {
    if (!selectedElement || selectedElement.type !== 'image') return;
    const ratio =
      selectedElement.naturalWidth / Math.max(1, selectedElement.naturalHeight);
    onUpdateElement(selectedElement.id, {
      keepAspectRatio: true,
      height: Math.max(36, Math.round(selectedElement.width / ratio)),
    });
  };

  return (
    <aside className="no-print flex w-full flex-col gap-5 border-t border-white/12 bg-[#171926] p-4 text-white lg:w-[304px] lg:shrink-0 lg:overflow-y-auto lg:border-t-0 lg:border-l">
      <div>
        <h3 className="font-sans text-xs font-semibold text-[#C2C8D6]">
          Seitenformat
        </h3>
        <select
          aria-label="Seitenformat wählen"
          value={page.format}
          onChange={(e) =>
            onUpdatePage({ format: e.target.value as PaperFormatId })
          }
          className="mt-1.5 w-full rounded-lg border border-[#454965] bg-[#202334] py-2 pr-8 pl-3 text-xs font-medium text-white focus:border-[#E845BF] focus:outline-none"
        >
          {PAPER_FORMATS.map((f) => (
            <option key={f.id} value={f.id}>
              {f.label}
            </option>
          ))}
        </select>

        <div className="mt-3">
          <span className="block font-sans text-xs font-semibold text-[#C2C8D6]">
            Papierfarbe & Muster
          </span>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {PAPER_BG_SWATCHES.map((swatch) => (
              <button
                key={swatch.hex}
                type="button"
                aria-label={`Papierfarbe ${swatch.label}`}
                title={swatch.label}
                onClick={() => onUpdatePage({ backgroundColor: swatch.hex })}
                style={{ backgroundColor: swatch.hex }}
                className={`h-7 w-7 rounded-md border ${
                  page.backgroundColor === swatch.hex
                    ? 'border-[#E845BF] ring-2 ring-[#E845BF]/50'
                    : 'border-white/25'
                }`}
              />
            ))}
          </div>

          <div className="mt-2 grid grid-cols-3 gap-1 rounded-lg border border-[#34384E] bg-[#121420] p-1">
            {(
              [
                { id: 'plain', label: 'Blanko' },
                { id: 'dots', label: 'Punkte' },
                { id: 'lined', label: 'Liniert' },
              ] as Array<{ id: PaperPattern; label: string }>
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onUpdatePage({ pattern: opt.id })}
                className={`min-h-[30px] rounded-md text-xs font-medium transition-colors ${
                  page.pattern === opt.id
                    ? 'bg-[#DB2777] text-white'
                    : 'text-[#C2C8D6] hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {!selectedElement ? (
        <div className="rounded-xl border border-dashed border-[#454965] bg-[#202334] p-4 font-sans text-xs leading-relaxed text-[#C2C8D6]">
          Klicke ein Bild oder Textfeld auf der Seite an, um Größe, Drehung,
          „Ohne Verzerrung“ oder Schriftformat zu ändern.
        </div>
      ) : (
        <div className="space-y-4 border-t border-white/12 pt-4">
          <div className="flex items-center justify-between">
            <h3 className="font-sans text-sm font-bold text-white">
              {selectedElement.type === 'image' ? 'Bild anpassen' : 'Text anpassen'}
            </h3>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onReorderElement(selectedElement.id, 'back')}
                aria-label="Nach hinten"
                title="Nach hinten"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#454965] bg-[#25283A] text-[#C2C8D6] hover:text-white"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onReorderElement(selectedElement.id, 'front')}
                aria-label="Nach vorne"
                title="Nach vorne"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#454965] bg-[#25283A] text-[#C2C8D6] hover:text-white"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDuplicateElement(selectedElement.id)}
                aria-label="Element duplizieren"
                title="Duplizieren"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#454965] bg-[#25283A] text-[#C2C8D6] hover:text-white"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDeleteElement(selectedElement.id)}
                aria-label="Element löschen"
                title="Löschen"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#454965] bg-[#25283A] text-[#C2C8D6] hover:bg-[#C92A2A]/35 hover:text-[#FFA8A8]"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {selectedElement.type === 'image' && (
            <>
              <div className="space-y-2">
                <button
                  type="button"
                  role="switch"
                  aria-checked={selectedElement.keepAspectRatio}
                  onClick={() =>
                    onUpdateElement(selectedElement.id, {
                      keepAspectRatio: !selectedElement.keepAspectRatio,
                    })
                  }
                  className={`flex w-full items-center justify-between rounded-lg border px-3 py-2.5 text-left text-xs font-semibold transition-colors ${
                    selectedElement.keepAspectRatio
                      ? 'border-[#E845BF] bg-[#DB2777]/30 text-white'
                      : 'border-[#454965] bg-[#202334] text-[#C2C8D6]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    {selectedElement.keepAspectRatio ? (
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    Ohne Verzerrung
                  </span>
                  <span>{selectedElement.keepAspectRatio ? 'An' : 'Aus'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleRestoreRatio}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#454965] bg-[#25283A] px-3 py-1.5 text-xs font-medium text-white hover:border-[#E845BF]"
                >
                  <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Originalverhältnis herstellen</span>
                </button>
              </div>

              <div>
                <span className="block font-sans text-xs font-semibold text-[#C2C8D6]">
                  Bildgröße-Vorgaben ({spec.shortLabel})
                </span>
                <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                  {IMAGE_SIZE_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSizePreset(preset.id)}
                      className={`rounded-lg border border-[#3E425D] bg-[#202334] px-2.5 py-2 text-left text-xs font-medium text-white transition-colors hover:border-[#E845BF] hover:bg-[#DB2777]/25 ${
                        preset.id === 'full-page' ? 'col-span-2' : ''
                      }`}
                    >
                      <span className="block font-semibold">{preset.label}</span>
                      <span className="block text-[10px] text-[#B4BBCB]">
                        {preset.description}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="img-radius-range"
                  className="flex items-center justify-between font-sans text-xs font-semibold text-[#C2C8D6]"
                >
                  <span>Runde Ecken</span>
                  <span className="font-mono tabular-nums">{selectedElement.borderRadius} px</span>
                </label>
                <input
                  id="img-radius-range"
                  type="range"
                  min={0}
                  max={64}
                  value={selectedElement.borderRadius}
                  onChange={(e) =>
                    onUpdateElement(selectedElement.id, {
                      borderRadius: Number(e.target.value),
                    })
                  }
                  className="mt-1.5 w-full accent-[#E845BF]"
                />
              </div>
            </>
          )}

          {selectedElement.type === 'text' && (
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => onStartEditText(selectedElement.id)}
                className="w-full rounded-lg border border-[#454965] bg-[#25283A] px-3 py-2 text-xs font-semibold text-white hover:border-[#E845BF]"
              >
                Text direkt auf Seite schreiben
              </button>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label
                    htmlFor="txt-font-select"
                    className="block font-sans text-[11px] font-semibold text-[#C2C8D6]"
                  >
                    Schriftart
                  </label>
                  <select
                    id="txt-font-select"
                    value={selectedElement.fontFamily}
                    onChange={(e) =>
                      onUpdateElement(selectedElement.id, {
                        fontFamily: e.target.value as TextFontId,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#454965] bg-[#202334] px-2 py-1.5 text-xs text-white"
                  >
                    <option value="sans">Druckschrift</option>
                    <option value="serif">Buch-Schrift</option>
                    <option value="mono">Schreibmaschine</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="txt-size-input"
                    className="block font-sans text-[11px] font-semibold text-[#C2C8D6]"
                  >
                    Größe (pt)
                  </label>
                  <input
                    id="txt-size-input"
                    type="number"
                    min={10}
                    max={84}
                    value={selectedElement.fontSize}
                    onChange={(e) =>
                      onUpdateElement(selectedElement.id, {
                        fontSize: Math.min(84, Math.max(10, Number(e.target.value) || 16)),
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#454965] bg-[#202334] px-2.5 py-1.5 font-mono text-xs tabular-nums text-white"
                  />
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Fett"
                  aria-pressed={selectedElement.bold}
                  onClick={() =>
                    onUpdateElement(selectedElement.id, { bold: !selectedElement.bold })
                  }
                  className={`flex h-9 flex-1 items-center justify-center rounded-lg border ${
                    selectedElement.bold
                      ? 'border-[#E845BF] bg-[#DB2777] text-white'
                      : 'border-[#454965] bg-[#202334] text-[#C2C8D6]'
                  }`}
                >
                  <Bold className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Kursiv"
                  aria-pressed={selectedElement.italic}
                  onClick={() =>
                    onUpdateElement(selectedElement.id, { italic: !selectedElement.italic })
                  }
                  className={`flex h-9 flex-1 items-center justify-center rounded-lg border ${
                    selectedElement.italic
                      ? 'border-[#E845BF] bg-[#DB2777] text-white'
                      : 'border-[#454965] bg-[#202334] text-[#C2C8D6]'
                  }`}
                >
                  <Italic className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Unterstrichen"
                  aria-pressed={selectedElement.underline}
                  onClick={() =>
                    onUpdateElement(selectedElement.id, {
                      underline: !selectedElement.underline,
                    })
                  }
                  className={`flex h-9 flex-1 items-center justify-center rounded-lg border ${
                    selectedElement.underline
                      ? 'border-[#E845BF] bg-[#DB2777] text-white'
                      : 'border-[#454965] bg-[#202334] text-[#C2C8D6]'
                  }`}
                >
                  <Underline className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Linksbündig"
                  aria-pressed={selectedElement.align === 'left'}
                  onClick={() => onUpdateElement(selectedElement.id, { align: 'left' })}
                  className={`flex h-9 flex-1 items-center justify-center rounded-lg border ${
                    selectedElement.align === 'left'
                      ? 'border-[#E845BF] bg-[#DB2777] text-white'
                      : 'border-[#454965] bg-[#202334] text-[#C2C8D6]'
                  }`}
                >
                  <AlignLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Zentriert"
                  aria-pressed={selectedElement.align === 'center'}
                  onClick={() => onUpdateElement(selectedElement.id, { align: 'center' })}
                  className={`flex h-9 flex-1 items-center justify-center rounded-lg border ${
                    selectedElement.align === 'center'
                      ? 'border-[#E845BF] bg-[#DB2777] text-white'
                      : 'border-[#454965] bg-[#202334] text-[#C2C8D6]'
                  }`}
                >
                  <AlignCenter className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Rechtsbündig"
                  aria-pressed={selectedElement.align === 'right'}
                  onClick={() => onUpdateElement(selectedElement.id, { align: 'right' })}
                  className={`flex h-9 flex-1 items-center justify-center rounded-lg border ${
                    selectedElement.align === 'right'
                      ? 'border-[#E845BF] bg-[#DB2777] text-white'
                      : 'border-[#454965] bg-[#202334] text-[#C2C8D6]'
                  }`}
                >
                  <AlignRight className="h-4 w-4" />
                </button>
              </div>

              <div>
                <span className="block font-sans text-[11px] font-semibold text-[#C2C8D6]">
                  Schriftfarbe
                </span>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  {TEXT_COLOR_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      aria-label={`Schriftfarbe ${hex}`}
                      onClick={() => onUpdateElement(selectedElement.id, { color: hex })}
                      style={{ backgroundColor: hex }}
                      className={`h-6 w-6 rounded-md border ${
                        selectedElement.color.toLowerCase() === hex.toLowerCase()
                          ? 'border-[#E845BF] ring-2 ring-[#E845BF]/50'
                          : 'border-white/25'
                      }`}
                    />
                  ))}
                  <input
                    type="color"
                    aria-label="Eigene Schriftfarbe wählen"
                    value={selectedElement.color}
                    onChange={(e) =>
                      onUpdateElement(selectedElement.id, { color: e.target.value })
                    }
                    className="h-6 w-7 cursor-pointer rounded border border-[#454965] bg-transparent p-0"
                  />
                </div>
              </div>

              <div>
                <span className="block font-sans text-[11px] font-semibold text-[#C2C8D6]">
                  Feld-Hintergrund
                </span>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {TEXT_BG_SWATCHES.map((bg) => (
                    <button
                      key={bg.hex}
                      type="button"
                      title={bg.label}
                      aria-label={`Hintergrund ${bg.label}`}
                      onClick={() =>
                        onUpdateElement(selectedElement.id, { backgroundColor: bg.hex })
                      }
                      style={{
                        backgroundColor:
                          bg.hex === 'transparent' ? '#FFFFFF' : bg.hex,
                        backgroundImage:
                          bg.hex === 'transparent'
                            ? 'linear-gradient(135deg, transparent 44%, #C92A2A 46%, #C92A2A 54%, transparent 56%)'
                            : undefined,
                      }}
                      className={`h-6 w-6 rounded-md border ${
                        selectedElement.backgroundColor === bg.hex
                          ? 'border-[#E845BF] ring-2 ring-[#E845BF]/50'
                          : 'border-white/25'
                      }`}
                    />
                  ))}
                </div>
                <label className="mt-2 inline-flex cursor-pointer items-center gap-2 font-sans text-xs text-[#C2C8D6]">
                  <input
                    type="checkbox"
                    checked={selectedElement.showBorder}
                    onChange={(e) =>
                      onUpdateElement(selectedElement.id, {
                        showBorder: e.target.checked,
                      })
                    }
                    className="accent-[#E845BF]"
                  />
                  <span>Feinen Rahmen zeigen</span>
                </label>
              </div>
            </div>
          )}

          <div className="space-y-2.5 border-t border-white/10 pt-3">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label
                  htmlFor="el-width-input"
                  className="block font-sans text-[11px] font-semibold text-[#C2C8D6]"
                >
                  Breite (px)
                </label>
                <input
                  id="el-width-input"
                  type="number"
                  min={36}
                  max={1600}
                  value={Math.round(selectedElement.width)}
                  onChange={(e) => {
                    const nextW = Math.max(36, Number(e.target.value) || 36);
                    if (
                      selectedElement.type === 'image' &&
                      selectedElement.keepAspectRatio
                    ) {
                      const ratio =
                        selectedElement.naturalWidth /
                        Math.max(1, selectedElement.naturalHeight);
                      onUpdateElement(selectedElement.id, {
                        width: nextW,
                        height: Math.max(36, Math.round(nextW / ratio)),
                      });
                    } else {
                      onUpdateElement(selectedElement.id, { width: nextW });
                    }
                  }}
                  className="mt-1 w-full rounded-lg border border-[#454965] bg-[#202334] px-2.5 py-1.5 font-mono text-xs tabular-nums text-white"
                />
              </div>
              <div>
                <label
                  htmlFor="el-height-input"
                  className="block font-sans text-[11px] font-semibold text-[#C2C8D6]"
                >
                  Höhe (px)
                </label>
                <input
                  id="el-height-input"
                  type="number"
                  min={36}
                  max={1600}
                  value={Math.round(selectedElement.height)}
                  onChange={(e) => {
                    const nextH = Math.max(36, Number(e.target.value) || 36);
                    if (
                      selectedElement.type === 'image' &&
                      selectedElement.keepAspectRatio
                    ) {
                      const ratio =
                        selectedElement.naturalWidth /
                        Math.max(1, selectedElement.naturalHeight);
                      onUpdateElement(selectedElement.id, {
                        height: nextH,
                        width: Math.max(36, Math.round(nextH * ratio)),
                      });
                    } else {
                      onUpdateElement(selectedElement.id, { height: nextH });
                    }
                  }}
                  className="mt-1 w-full rounded-lg border border-[#454965] bg-[#202334] px-2.5 py-1.5 font-mono text-xs tabular-nums text-white"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="el-rotate-range"
                  className="font-sans text-[11px] font-semibold text-[#C2C8D6]"
                >
                  Drehung
                </label>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-[11px] tabular-nums text-[#C2C8D6]">
                    {selectedElement.rotation}°
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateElement(selectedElement.id, { rotation: 0 })
                    }
                    aria-label="Drehung auf 0 Grad zurücksetzen"
                    title="Gerade ausrichten"
                    className="rounded p-0.5 text-[#C2C8D6] hover:bg-white/10 hover:text-white"
                  >
                    <RotateCcw className="h-3 w-3" />
                  </button>
                </div>
              </div>
              <input
                id="el-rotate-range"
                type="range"
                min={-180}
                max={180}
                value={selectedElement.rotation}
                onChange={(e) =>
                  onUpdateElement(selectedElement.id, {
                    rotation: Number(e.target.value),
                  })
                }
                className="mt-1 w-full accent-[#E845BF]"
              />
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
