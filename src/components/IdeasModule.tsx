import { Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { IdeaNote } from '../types/studio';
import { createId, formatGermanDate } from '../utils/ids';
import { normalizeGermanText } from '../utils/search';

interface IdeasModuleProps {
  ideas: IdeaNote[];
  onSaveIdea: (idea: IdeaNote) => void;
  onDeleteIdea: (id: string) => void;
}

const NOTE_COLORS = ['#FFFFFF', '#FFF0F6', '#E7F5FF', '#EBFBEE', '#FFF9DB', '#F3F0FF'];

export function IdeasModule({ ideas, onSaveIdea, onDeleteIdea }: IdeasModuleProps) {
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(ideas[0]?.id ?? null);

  const filtered = useMemo(() => {
    const q = normalizeGermanText(query);
    return [...ideas]
      .filter((note) =>
        q
          ? normalizeGermanText(note.title).includes(q) ||
            normalizeGermanText(note.content).includes(q)
          : true,
      )
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [ideas, query]);

  const activeNote = ideas.find((n) => n.id === selectedId) ?? filtered[0] ?? null;

  const handleNewIdea = () => {
    const now = new Date().toISOString();
    const note: IdeaNote = {
      id: createId('idea'),
      title: 'Neue Idee',
      content: '',
      color: '#FFF0F6',
      createdAt: now,
      updatedAt: now,
    };
    onSaveIdea(note);
    setSelectedId(note.id);
  };

  return (
    <main className="mx-auto max-w-6xl px-4 pt-8 pb-20 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="headline-editorial-italic text-3xl text-white sm:text-5xl">
            Ideen-Notizen
          </h1>
          <p className="mt-2 text-sm text-[#C2C8D6]">
            Halte Geschichten, Buchtitel und kreative Ideen direkt hier fest.
          </p>
        </div>

        <button
          type="button"
          onClick={handleNewIdea}
          className="y2k-gloss-btn inline-flex min-h-[42px] shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-5 py-2 text-sm font-semibold text-white"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Neue Notiz</span>
        </button>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9CA3B4]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Notizen durchsuchen…"
              aria-label="Notizen durchsuchen"
              className="w-full rounded-xl border border-[#3E425D] bg-[#1B1D2B] py-2.5 pr-3.5 pl-10 text-sm text-white placeholder:text-[#8E95A8] focus:border-[#E845BF] focus:outline-none"
            />
          </div>

          <div className="mt-4 space-y-2.5">
            {filtered.length === 0 ? (
              <div className="rgb-flow-surface rounded-xl p-6 text-center text-sm text-[#C2C8D6]">
                Keine Notizen gefunden.
              </div>
            ) : (
              filtered.map((note) => {
                const active = activeNote?.id === note.id;
                return (
                  <button
                    key={note.id}
                    type="button"
                    onClick={() => setSelectedId(note.id)}
                    style={{ backgroundColor: note.color }}
                    className={`w-full rounded-xl border p-4 text-left transition-all ${
                      active
                        ? 'border-2 border-[#E845BF] shadow-[4px_4px_0_rgba(215,38,110,0.6),0_0_16px_rgba(232,69,191,0.3)]'
                        : 'border-white/20 hover:border-[#E845BF]'
                    }`}
                  >
                    <p className="truncate font-sans text-sm font-bold text-[#181B22]">
                      {note.title || 'Ohne Titel'}
                    </p>
                    <p className="mt-1 line-clamp-2 font-sans text-xs text-[#495057]">
                      {note.content || 'Noch kein Text geschrieben…'}
                    </p>
                    <p className="mt-2 font-sans text-[11px] text-[#5C6370]">
                      {formatGermanDate(note.updatedAt)}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </div>

        <div className="lg:col-span-8">
          {!activeNote ? (
            <div className="rgb-flow-surface flex min-h-[360px] flex-col items-center justify-center rounded-2xl p-10 text-center">
              <p className="font-display text-2xl font-light italic text-white">
                Wähle oder erstelle eine Notiz
              </p>
              <button
                type="button"
                onClick={handleNewIdea}
                className="y2k-gloss-btn mt-4 min-h-[40px] rounded-xl px-5 py-2 text-sm font-semibold text-white"
              >
                Erste Notiz anlegen
              </button>
            </div>
          ) : (
            <div
              style={{ backgroundColor: activeNote.color }}
              className="neon-brutalist-card flex min-h-[440px] flex-col rounded-2xl border-2 border-[#E845BF] p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 pb-4">
                <div className="flex items-center gap-1.5">
                  {NOTE_COLORS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      aria-label={`Notizfarbe ${hex}`}
                      onClick={() =>
                        onSaveIdea({
                          ...activeNote,
                          color: hex,
                          updatedAt: new Date().toISOString(),
                        })
                      }
                      style={{ backgroundColor: hex }}
                      className={`h-7 w-7 rounded-full border ${
                        activeNote.color === hex
                          ? 'border-[#181B22] ring-2 ring-[#DB2777]'
                          : 'border-black/20'
                      }`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => onDeleteIdea(activeNote.id)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-black/15 bg-white/85 px-3 text-xs font-semibold text-[#C92A2A] hover:bg-[#FFF5F5]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Löschen</span>
                </button>
              </div>

              <input
                type="text"
                aria-label="Notiztitel"
                value={activeNote.title}
                onChange={(e) =>
                  onSaveIdea({
                    ...activeNote,
                    title: e.target.value,
                    updatedAt: new Date().toISOString(),
                  })
                }
                placeholder="Überschrift…"
                className="font-display mt-5 bg-transparent text-2xl font-medium italic text-[#181B22] placeholder:text-[#868E96] focus:outline-none"
              />

              <textarea
                aria-label="Notiztext"
                value={activeNote.content}
                onChange={(e) =>
                  onSaveIdea({
                    ...activeNote,
                    content: e.target.value,
                    updatedAt: new Date().toISOString(),
                  })
                }
                placeholder="Schreibe hier deine Idee, eine kleine Geschichte oder Notizen für ein Bilderbuch auf…"
                className="mt-4 flex-1 resize-none bg-transparent text-sm leading-relaxed text-[#181B22] placeholder:text-[#6C757D] focus:outline-none"
              />
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
