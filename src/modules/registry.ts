import type { AppView } from '../types/studio';

export interface StudioModuleDefinition {
  id: Exclude<AppView, 'home' | 'book-detail'>;
  title: string;
  subtitle: string;
  description: string;
  accentHex: string;
  kindLabel: string;
}

export const STUDIO_MODULES: StudioModuleDefinition[] = [
  {
    id: 'books',
    title: 'Bilderbücher',
    subtitle: 'Sammeln, Blättern & Gestalten',
    description:
      'Erstelle eigene Bilderbücher, sammle Bilder und PDFs, suche Motive im Fenster oder füge Screenshots aus der Zwischenablage ein und gestalte DIN-A5-Seiten.',
    accentHex: '#D6336C',
    kindLabel: 'Hauptmodul',
  },
  {
    id: 'ideas',
    title: 'Ideen-Notizen',
    subtitle: 'Gedanken & Geschichten',
    description:
      'Halte spontane Buchideen, kurze Texte, Überschriften oder Aufgaben für dein nächstes Projekt direkt lokal auf deinem Gerät fest.',
    accentHex: '#1C7ED6',
    kindLabel: 'Kreativ-Werkzeug',
  },
  {
    id: 'colors',
    title: 'Farb-Atelier',
    subtitle: 'Paletten & Farbcodes',
    description:
      'Stelle deine eigenen Farbkombinationen für Cover, Hintergründe und Schriften zusammen und kopiere jeden Farbcode mit einem Klick.',
    accentHex: '#2F9E44',
    kindLabel: 'Kreativ-Werkzeug',
  },
];
