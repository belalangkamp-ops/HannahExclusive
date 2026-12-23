import { Copy, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { ColorPalette } from '../types/studio';
import { createId } from '../utils/ids';

interface ColorsModuleProps {
  palettes: ColorPalette[];
  onSavePalette: (palette: ColorPalette) => void;
  onDeletePalette: (id: string) => void;
  onNotify: (text: string, tone?: 'info' | 'success' | 'error') => void;
}

export function ColorsModule({
  palettes,
  onSavePalette,
  onDeletePalette,
  onNotify,
}: ColorsModuleProps) {
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [colors, setColors] = useState(['#DB2777', '#E845BF', '#E2204A', '#E2983D', '#1E2130']);

  const handleCopyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex.toUpperCase());
      onNotify(`Farbcode ${hex.toUpperCase()} kopiert.`, 'success');
    } catch {
      onNotify(`Farbcode: ${hex.toUpperCase()}`, 'info');
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      onNotify('Bitte gib deiner Palette einen Namen.', 'error');
      return;
    }
    onSavePalette({
      id: createId('pal'),
      name: trimmed,
      colors,
      note: note.trim(),
      createdAt: new Date().toISOString(),
    });
    setName('');
    setNote('');
    onNotify(`Palette „${trimmed}“ gespeichert.`, 'success');
  };

  return (
    <main className="mx-auto max-w-6xl px-4 pt-8 pb-20 sm:px-6 lg:px-8">
      <div>
        <h1 className="headline-editorial-italic text-3xl text-white sm:text-5xl">
          Farb-Atelier
        </h1>
        <p className="mt-2 text-sm text-[#C2C8D6]">
          Sammle Lieblingsfarben für deine Bilderbücher. Tippe auf eine Farbe, um ihren Farbcode zu kopieren.
        </p>
      </div>

      {/* Create New Palette */}
      <form
        onSubmit={handleCreate}
        className="rgb-flow-surface neon-brutalist-card mt-6 rounded-2xl p-6"
      >
        <h2 className="font-display text-2xl font-light italic text-white">
          Neue Farbpalette erstellen
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="palette-name-input"
              className="block font-sans text-xs font-semibold text-[#C5CAD8]"
            >
              Name der Palette
            </label>
            <input
              id="palette-name-input"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="z. B. Abendhimmel"
              className="mt-1.5 w-full rounded-xl border border-[#424661] bg-[#161826] px-3.5 py-2 text-sm text-white placeholder:text-[#8E95A8] focus:border-[#E845BF] focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="palette-note-input"
              className="block font-sans text-xs font-semibold text-[#C5CAD8]"
            >
              Notiz (freiwillig)
            </label>
            <input
              id="palette-note-input"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Wofür passen diese Farben gut?"
              className="mt-1.5 w-full rounded-xl border border-[#424661] bg-[#161826] px-3.5 py-2 text-sm text-white placeholder:text-[#8E95A8] focus:border-[#E845BF] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          {colors.map((hex, index) => (
            <label
              key={index}
              className="flex cursor-pointer flex-col items-center gap-1"
            >
              <input
                type="color"
                aria-label={`Farbe ${index + 1} wählen`}
                value={hex}
                onChange={(e) =>
                  setColors((prev) =>
                    prev.map((c, idx) => (idx === index ? e.target.value : c)),
                  )
                }
                className="h-12 w-16 cursor-pointer overflow-hidden rounded-lg border border-[#454965] bg-transparent p-0"
              />
              <span className="font-mono text-[11px] uppercase tabular-nums text-[#C2C8D6]">
                {hex}
              </span>
            </label>
          ))}

          <button
            type="submit"
            className="y2k-gloss-btn ml-auto inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-xl px-5 py-2 text-sm font-semibold text-white"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Palette speichern</span>
          </button>
        </div>
      </form>

      {/* Saved Palettes */}
      <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {palettes.map((palette) => (
          <article
            key={palette.id}
            className="rgb-flow-surface neon-brutalist-card flex flex-col overflow-hidden rounded-2xl"
          >
            <div className="flex h-24 w-full">
              {palette.colors.map((hex, idx) => (
                <button
                  key={`${palette.id}-${idx}`}
                  type="button"
                  onClick={() => void handleCopyHex(hex)}
                  aria-label={`Farbcode ${hex} kopieren`}
                  title={`${hex.toUpperCase()} kopieren`}
                  style={{ backgroundColor: hex }}
                  className="group relative flex-1 transition-all hover:flex-[1.35]"
                >
                  <span className="absolute inset-0 flex items-center justify-center bg-black/0 text-white opacity-0 transition-opacity group-hover:bg-black/25 group-hover:opacity-100">
                    <Copy className="h-3.5 w-3.5" />
                  </span>
                </button>
              ))}
            </div>

            <div className="flex flex-1 flex-col p-5">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-xl font-light italic text-white">
                  {palette.name}
                </h3>
                <button
                  type="button"
                  onClick={() => onDeletePalette(palette.id)}
                  aria-label={`Palette „${palette.name}“ löschen`}
                  className="rounded-lg p-1.5 text-[#B4BBCB] hover:bg-[#C92A2A]/25 hover:text-[#FFA8A8]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              {palette.note && (
                <p className="mt-1 flex-1 text-sm text-[#C5CAD8]">{palette.note}</p>
              )}
              <div className="mt-3 flex flex-wrap gap-x-2 gap-y-1 font-mono text-[11px] uppercase tabular-nums text-[#C2C8D6]">
                {palette.colors.map((hex, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => void handleCopyHex(hex)}
                    className="hover:text-[#F9A8D4] hover:underline"
                  >
                    {hex}
                  </button>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
