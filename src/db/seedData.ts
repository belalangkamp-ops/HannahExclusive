import { GENERATED_CATALOG_IMAGES } from '../data/imageCatalog';
import type {
  BookPage,
  ColorPalette,
  IdeaNote,
  MediaItem,
  PictureBook,
} from '../types/studio';
import { estimateDataUrlBytes } from '../utils/backup';
import { createSamplePdfDataUrl } from '../utils/pdfSample';

export function buildInitialSeedData(): {
  books: PictureBook[];
  media: MediaItem[];
  pages: BookPage[];
  ideas: IdeaNote[];
  palettes: ColorPalette[];
} {
  const now = new Date().toISOString();

  const cat = GENERATED_CATALOG_IMAGES.find((i) => i.id === 'gen-cat-garden')!;
  const horse = GENERATED_CATALOG_IMAGES.find((i) => i.id === 'gen-horse-meadow')!;
  const castle = GENERATED_CATALOG_IMAGES.find((i) => i.id === 'gen-castle-clouds')!;
  const space = GENERATED_CATALOG_IMAGES.find((i) => i.id === 'gen-space-planet')!;
  const turtle = GENERATED_CATALOG_IMAGES.find((i) => i.id === 'gen-ocean-turtle')!;

  const pdfDataUrl = createSamplePdfDataUrl();

  const book1Id = 'book_sommer_skizzen';
  const book2Id = 'book_traumwelten';

  const media: MediaItem[] = [
    {
      id: 'media_seed_cat',
      bookId: book1Id,
      kind: 'image',
      name: cat.title,
      mimeType: 'image/jpeg',
      dataUrl: cat.dataUrl,
      width: cat.width,
      height: cat.height,
      sizeBytes: 185000,
      source: 'seed',
      tags: cat.tags,
      createdAt: now,
    },
    {
      id: 'media_seed_horse',
      bookId: book1Id,
      kind: 'image',
      name: horse.title,
      mimeType: 'image/jpeg',
      dataUrl: horse.dataUrl,
      width: horse.width,
      height: horse.height,
      sizeBytes: 210000,
      source: 'seed',
      tags: horse.tags,
      createdAt: now,
    },
    {
      id: 'media_seed_turtle',
      bookId: book1Id,
      kind: 'image',
      name: turtle.title,
      mimeType: 'image/jpeg',
      dataUrl: turtle.dataUrl,
      width: turtle.width,
      height: turtle.height,
      sizeBytes: 205000,
      source: 'seed',
      tags: turtle.tags,
      createdAt: now,
    },
    {
      id: 'media_seed_pdf',
      bookId: book1Id,
      kind: 'pdf',
      name: 'Beispiel-Anleitung DIN A5.pdf',
      mimeType: 'application/pdf',
      dataUrl: pdfDataUrl,
      sizeBytes: estimateDataUrlBytes(pdfDataUrl),
      source: 'seed',
      tags: ['pdf', 'tipps', 'din-a5'],
      createdAt: now,
    },
    {
      id: 'media_seed_castle',
      bookId: book2Id,
      kind: 'image',
      name: castle.title,
      mimeType: 'image/jpeg',
      dataUrl: castle.dataUrl,
      width: castle.width,
      height: castle.height,
      sizeBytes: 225000,
      source: 'seed',
      tags: castle.tags,
      createdAt: now,
    },
    {
      id: 'media_seed_space',
      bookId: book2Id,
      kind: 'image',
      name: space.title,
      mimeType: 'image/jpeg',
      dataUrl: space.dataUrl,
      width: space.width,
      height: space.height,
      sizeBytes: 198000,
      source: 'seed',
      tags: space.tags,
      createdAt: now,
    },
  ];

  const books: PictureBook[] = [
    {
      id: book1Id,
      title: 'Tiere & Sommerwiese',
      color: '#D6336C',
      note: 'Lieblingsbilder von Tieren, Natur und Ideen für mein DIN-A5-Heft.',
      coverMediaId: 'media_seed_cat',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: book2Id,
      title: 'Sterne & Märchenschlösser',
      color: '#1C7ED6',
      note: 'Gesammelte Traumwelten, Nachthimmel und kleine Geschichten.',
      coverMediaId: 'media_seed_castle',
      createdAt: now,
      updatedAt: now,
    },
  ];

  const pages: BookPage[] = [
    {
      id: 'page_seed_1',
      bookId: book1Id,
      title: 'Seite 1 — Titelseite',
      order: 0,
      format: 'a5-portrait',
      backgroundColor: '#FFFFFF',
      pattern: 'dots',
      createdAt: now,
      updatedAt: now,
      elements: [
        {
          id: 'el_seed_title',
          type: 'text',
          x: 48,
          y: 52,
          width: 496,
          height: 112,
          rotation: 0,
          zIndex: 2,
          text: 'Tiere & Sommerwiese',
          fontSize: 40,
          fontFamily: 'serif',
          color: '#181B22',
          align: 'center',
          bold: true,
          italic: false,
          underline: false,
          backgroundColor: 'transparent',
          showBorder: false,
        },
        {
          id: 'el_seed_cat',
          type: 'image',
          mediaId: 'media_seed_cat',
          x: 68,
          y: 190,
          width: 456,
          height: 342,
          rotation: -1.5,
          zIndex: 1,
          keepAspectRatio: true,
          naturalWidth: cat.width,
          naturalHeight: cat.height,
          borderRadius: 12,
        },
        {
          id: 'el_seed_caption',
          type: 'text',
          x: 78,
          y: 568,
          width: 436,
          height: 144,
          rotation: 0,
          zIndex: 3,
          text: 'Mein erstes kleines Bilderbuch in DIN A5.\nHier sammle ich schöne Bilder, Ideen und Geschichten.',
          fontSize: 18,
          fontFamily: 'sans',
          color: '#495057',
          align: 'center',
          bold: false,
          italic: true,
          underline: false,
          backgroundColor: '#FFF0F6',
          showBorder: false,
        },
      ],
    },
    {
      id: 'page_seed_2',
      bookId: book1Id,
      title: 'Seite 2 — Am Meer',
      order: 1,
      format: 'a5-portrait',
      backgroundColor: '#F3FAFF',
      pattern: 'plain',
      createdAt: now,
      updatedAt: now,
      elements: [
        {
          id: 'el_seed_turtle',
          type: 'image',
          mediaId: 'media_seed_turtle',
          x: 56,
          y: 72,
          width: 480,
          height: 360,
          rotation: 0,
          zIndex: 1,
          keepAspectRatio: true,
          naturalWidth: turtle.width,
          naturalHeight: turtle.height,
          borderRadius: 10,
        },
        {
          id: 'el_seed_sea_text',
          type: 'text',
          x: 68,
          y: 472,
          width: 456,
          height: 140,
          rotation: 0,
          zIndex: 2,
          text: 'Unter Wasser ist es ganz still. Die Schildkröte schwimmt langsam durch das warme Sonnenlicht.',
          fontSize: 20,
          fontFamily: 'sans',
          color: '#0C4A6E',
          align: 'left',
          bold: false,
          italic: false,
          underline: false,
          backgroundColor: '#FFFFFF',
          showBorder: true,
        },
      ],
    },
    {
      id: 'page_seed_3',
      bookId: book2Id,
      title: 'Seite 1 — Schloss',
      order: 0,
      format: 'a5-portrait',
      backgroundColor: '#FFFFFF',
      pattern: 'plain',
      createdAt: now,
      updatedAt: now,
      elements: [
        {
          id: 'el_seed_castle',
          type: 'image',
          mediaId: 'media_seed_castle',
          x: 86,
          y: 48,
          width: 420,
          height: 560,
          rotation: 0,
          zIndex: 1,
          keepAspectRatio: true,
          naturalWidth: castle.width,
          naturalHeight: castle.height,
          borderRadius: 10,
        },
        {
          id: 'el_seed_castle_text',
          type: 'text',
          x: 86,
          y: 636,
          width: 420,
          height: 92,
          rotation: 0,
          zIndex: 2,
          text: 'Das Schloss über den Wolken',
          fontSize: 28,
          fontFamily: 'serif',
          color: '#181B22',
          align: 'center',
          bold: true,
          italic: false,
          underline: false,
          backgroundColor: 'transparent',
          showBorder: false,
        },
      ],
    },
  ];

  const ideas: IdeaNote[] = [
    {
      id: 'idea_seed_1',
      title: 'Ideen für das nächste Bilderbuch',
      content: 'Ein Buch über meine vier liebsten Jahreszeiten – für jede Jahreszeit eine eigene DIN-A5-Doppelseite mit kleinen Texten.',
      color: '#FFF0F6',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'idea_seed_2',
      title: 'Schöne Schriftfarben merken',
      content: 'Dunkelblau (#1864AB) passt super zu Meer-Bildern. Auf Elfenbein-Papier sieht Dunkelgrau (#343A40) besonders ruhig aus.',
      color: '#E7F5FF',
      createdAt: now,
      updatedAt: now,
    },
  ];

  const palettes: ColorPalette[] = [
    {
      id: 'pal_seed_1',
      name: 'Kirschblüte & Himmel',
      colors: ['#D6336C', '#FCC2D7', '#FFF0F6', '#74C0FC', '#181B22'],
      note: 'Freundliche Farben für Frühlings- und Tagebuchseiten.',
      createdAt: now,
    },
    {
      id: 'pal_seed_2',
      name: 'Korallenriff',
      colors: ['#0C8599', '#3BC9DB', '#E3FAFC', '#FF8787', '#FFE066'],
      note: 'Ideal für Urlaubs- und Meer-Bilderbücher.',
      createdAt: now,
    },
    {
      id: 'pal_seed_3',
      name: 'Waldspaziergang',
      colors: ['#2F9E44', '#8CE99A', '#D97706', '#FFF4E6', '#5C3D2E'],
      note: 'Warm und gemütlich für Herbst-Collagen.',
      createdAt: now,
    },
  ];

  return { books, media, pages, ideas, palettes };
}
