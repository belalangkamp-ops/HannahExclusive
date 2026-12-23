/**
 * Creates a clean, minimal 2-page PDF data URL locally without external network calls
 * so the built-in PDF viewer works immediately in the seeded demo book.
 */
function buildPdfBytes(pagesText: Array<{ title: string; lines: string[] }>): Uint8Array {
  const escapePdf = (value: string) =>
    value
      .replace(/\\/g, '\\\\')
      .replace(/\(/g, '\\(')
      .replace(/\)/g, '\\)')
      .replace(/[^\x20-\x7E]/g, (ch) => {
        const map: Record<string, string> = {
          ä: 'ae',
          ö: 'oe',
          ü: 'ue',
          Ä: 'Ae',
          Ö: 'Oe',
          Ü: 'Ue',
          ß: 'ss',
          '–': '-',
          '—': '-',
          '·': '-',
        };
        return map[ch] ?? '';
      });

  const objects: string[] = [];
  const pageIds: number[] = [];

  // 1: Catalog, 2: Pages, 3: Font
  objects.push(''); // placeholder 1
  objects.push(''); // placeholder 2
  objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'); // 3

  for (const page of pagesText) {
    const contentLines: string[] = [
      '0.97 0.97 0.98 rg',
      '0 0 420 595 re f',
      '0.84 0.20 0.42 rg',
      '36 530 348 4 re f',
      '0.10 0.11 0.13 rg',
      'BT',
      '/F1 22 Tf',
      '36 490 Td',
      `(${escapePdf(page.title)}) Tj`,
      'ET',
      '0.35 0.38 0.43 rg',
    ];

    let y = 445;
    for (const line of page.lines) {
      contentLines.push('BT');
      contentLines.push('/F1 12 Tf');
      contentLines.push(`36 ${y} Td`);
      contentLines.push(`(${escapePdf(line)}) Tj`);
      contentLines.push('ET');
      y -= 22;
    }

    contentLines.push('0.55 0.58 0.63 rg');
    contentLines.push('BT /F1 9 Tf 36 32 Td (HannahExclusive - DIN A5 Beispiel-PDF) Tj ET');

    const stream = contentLines.join('\n');
    const contentId = objects.length + 1;
    objects.push(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);

    const pageId = objects.length + 1;
    pageIds.push(pageId);
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 420 595] /Resources << /Font << /F1 3 0 R >> >> /Contents ${contentId} 0 R >>`,
    );
  }

  objects[0] = '<< /Type /Catalog /Pages 2 0 R >>';
  objects[1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];

  for (let i = 0; i < objects.length; i += 1) {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const bytes = new Uint8Array(pdf.length);
  for (let i = 0; i < pdf.length; i += 1) {
    bytes[i] = pdf.charCodeAt(i);
  }
  return bytes;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function createSamplePdfDataUrl(): string {
  const bytes = buildPdfBytes([
    {
      title: 'Ideen fuer mein Bilderbuch',
      lines: [
        'Willkommen bei HannahExclusive!',
        '',
        'Dieses Beispiel-PDF zeigt dir, wie du eigene PDF-Dateien',
        'direkt in deinem Bilderbuch sammeln und Seite fuer Seite',
        'im Browser durchblaettern kannst.',
        '',
        'Klicke unten auf "Naechste Seite", um umzublaettern.',
      ],
    },
    {
      title: 'Tipps fuer schoene DIN-A5-Seiten',
      lines: [
        '1. Waehle im Seiten-Editor das Format DIN A5 Hochformat.',
        '2. Lasse "Ohne Verzerrung" eingeschaltet, damit Fotos',
        '   ihre natuerliche Form behalten.',
        '3. Fuege Textfelder hinzu und probiere Schriftgroesse,',
        '   Farbe und Ausrichtung aus.',
        '4. Speichere deine fertige Seite als PNG oder drucke sie.',
      ],
    },
  ]);

  return `data:application/pdf;base64,${bytesToBase64(bytes)}`;
}
