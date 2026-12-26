import { Menu, Plus, X } from 'lucide-react';
import { useState } from 'react';
import type { AppView } from '../types/studio';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onCreateBook: () => void;
}

const NAV_ITEMS: Array<{ id: Exclude<AppView, 'book-detail'>; label: string }> = [
  { id: 'home', label: 'Sammlung' },
  { id: 'books', label: 'Bilderbücher' },
  { id: 'ideas', label: 'Ideen' },
  { id: 'colors', label: 'Farben' },
];

export function Header({ activeView, onNavigate, onCreateBook }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isNavActive = (id: Exclude<AppView, 'book-detail'>) => {
    if (id === 'books' && activeView === 'book-detail') return true;
    return activeView === id;
  };

  return (
    <header className="no-print sticky top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-4">
      <div className="rgb-flow-header neon-glow-soft mx-auto flex max-w-6xl items-center justify-between gap-6 rounded-2xl px-4 py-2.5 backdrop-blur-md sm:gap-8 sm:px-6">
        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            onNavigate('home');
          }}
          className="font-display inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap text-xl font-light italic tracking-tight text-white transition-colors hover:text-[#F9A8D4]"
        >
          <img
            src={`${import.meta.env.BASE_URL}favicon.svg`}
            alt=""
            aria-hidden="true"
            className="h-7 w-7 shrink-0 rounded-lg shadow-[0_0_12px_rgba(232,69,191,0.45)]"
          />
          <span>HannahExclusive</span>
        </button>

        <nav
          aria-label="Hauptnavigation"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-colors ${
                  active
                    ? 'text-white'
                    : 'text-[#C5CAD8] hover:text-white'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute right-0 -bottom-1 left-0 h-[2px] rounded-full bg-gradient-to-r from-[#e845bf] via-[#e2983d] to-[#d7266e] shadow-[0_0_8px_#e845bf]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onCreateBook}
            className="y2k-gloss-btn inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-1.5 text-sm font-semibold text-white transition-transform hover:-translate-y-[1px]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Neues Bilderbuch</span>
            <span className="sm:hidden">Neu</span>
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Menü schließen' : 'Menü öffnen'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border border-[#454965] bg-[#25283A] text-white md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="rgb-flow-surface neon-glow-soft mx-auto mt-2 max-w-6xl rounded-2xl p-2 backdrop-blur-md md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigate(item.id);
                  }}
                  className={`flex min-h-[44px] items-center rounded-xl px-3.5 text-left text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#DB2777]/28 text-white shadow-[inset_0_0_0_1px_rgba(232,69,191,0.5)]'
                      : 'text-[#D1D5E0] hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
