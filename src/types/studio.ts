export type AppView = 'home' | 'books' | 'book-detail' | 'ideas' | 'colors';

export type BookDetailTab = 'media' | 'editor';

export type MediaKind = 'image' | 'pdf';

export type PaperFormatId =
  | 'a5-portrait'
  | 'a5-landscape'
  | 'a4-portrait'
  | 'square'
  | 'postcard';

export type PaperPattern = 'plain' | 'dots' | 'lined';

export type TextFontId = 'sans' | 'serif' | 'mono';

export type TextAlign = 'left' | 'center' | 'right';

export interface PaperFormatSpec {
  id: PaperFormatId;
  label: string;
  shortLabel: string;
  widthMm: number;
  heightMm: number;
  widthPx: number;
  heightPx: number;
}

export interface BookColorOption {
  id: string;
  label: string;
  hex: string;
  softHex: string;
  inkHex: string;
}

export const BOOK_COLORS: BookColorOption[] = [
  { id: 'berry', label: 'Kirschrot', hex: '#D6336C', softHex: '#FFF0F6', inkHex: '#8C1D47' },
  { id: 'sea', label: 'Meerblau', hex: '#1C7ED6', softHex: '#E7F5FF', inkHex: '#12508A' },
  { id: 'sage', label: 'Salbeigrün', hex: '#2F9E44', softHex: '#EBFBEE', inkHex: '#1D6B2E' },
  { id: 'amber', label: 'Sonnengelb', hex: '#D97706', softHex: '#FFF8EB', inkHex: '#8F4E04' },
  { id: 'plum', label: 'Lavendel', hex: '#6741D9', softHex: '#F3F0FF', inkHex: '#432A91' },
  { id: 'teal', label: 'Petrol', hex: '#0C8599', softHex: '#E3FAFC', inkHex: '#075461' },
  { id: 'rose', label: 'Rosé', hex: '#C2255C', softHex: '#FFF0F5', inkHex: '#7D173B' },
  { id: 'slate', label: 'Schiefer', hex: '#495057', softHex: '#F1F3F5', inkHex: '#2B3035' },
];

export interface PictureBook {
  id: string;
  title: string;
  color: string;
  note: string;
  coverMediaId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MediaItem {
  id: string;
  bookId: string;
  kind: MediaKind;
  name: string;
  mimeType: string;
  dataUrl: string;
  width?: number;
  height?: number;
  sizeBytes: number;
  source: 'search' | 'clipboard' | 'upload' | 'seed';
  tags?: string[];
  createdAt: string;
}

interface BasePageElement {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
}

export interface ImagePageElement extends BasePageElement {
  type: 'image';
  mediaId: string;
  keepAspectRatio: boolean;
  naturalWidth: number;
  naturalHeight: number;
  borderRadius: number;
}

export interface TextPageElement extends BasePageElement {
  type: 'text';
  text: string;
  fontSize: number;
  fontFamily: TextFontId;
  color: string;
  align: TextAlign;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  backgroundColor: string;
  showBorder: boolean;
}

export type PageElement = ImagePageElement | TextPageElement;

export interface BookPage {
  id: string;
  bookId: string;
  title: string;
  order: number;
  format: PaperFormatId;
  backgroundColor: string;
  pattern: PaperPattern;
  elements: PageElement[];
  createdAt: string;
  updatedAt: string;
}

export interface IdeaNote {
  id: string;
  title: string;
  content: string;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface ColorPalette {
  id: string;
  name: string;
  colors: string[];
  note: string;
  createdAt: string;
}

export interface CatalogImage {
  id: string;
  title: string;
  category: string;
  tags: string[];
  width: number;
  height: number;
  dataUrl: string;
  isSvg: boolean;
  creditLabel: string;
}

export interface StudioBackup {
  app: 'HannahExclusive';
  schemaVersion: 1;
  exportedAt: string;
  books: PictureBook[];
  media: MediaItem[];
  pages: BookPage[];
  ideas: IdeaNote[];
  palettes: ColorPalette[];
}

export interface LocalSettings {
  lastView: AppView;
  activeBookId: string | null;
  defaultFormat: PaperFormatId;
  lastBackupAt: string | null;
  sortBooksBy: 'updated' | 'title';
}

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'info' | 'success' | 'error';
}
