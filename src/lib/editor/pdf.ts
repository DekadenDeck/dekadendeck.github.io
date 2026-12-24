import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import type { Card, DeckMeta, Stroke } from './types';
import { cardLink } from './link';

export type Paper = 'a4' | 'letter';
export interface PdfOptions { paper: Paper; deckCode: boolean; sketch: boolean }
const SIZE = 65, COLS = 3, ROWS = 4; // mm; passt auf A4 und Letter
export const PER_PAGE = COLS * ROWS;
export const plan = (cards: number) => ({ cards, sheets: Math.ceil(cards / PER_PAGE), pages: 2 * Math.ceil(cards / PER_PAGE) });
/** Die PDF-Standardschrift kann nur westeuropäische Zeichen. */
export const hasUnsupported = (c: Card) => /[^\x20-\x7E\xA0-\xFF€‚„‘’“”–—…Œœ]/.test(c.title + c.artist);

function drawQr(pdf: jsPDF, text: string, x: number, y: number, size: number) {
  const { modules } = QRCode.create(text, { errorCorrectionLevel: 'M' });
  const m = size / (modules.size + 8); // 4 Module Ruhezone je Seite
  pdf.setFillColor(0, 0, 0);
  for (let r = 0; r < modules.size; r++)
    for (let c = 0; c < modules.size; c++)
      if (modules.get(r, c)) pdf.rect(x + (c + 4) * m, y + (r + 4) * m, m, m, 'F');
}

function drawSketch(pdf: jsPDF, strokes: Stroke[], x: number, y: number, size: number) {
  const pos = (v: number) => (Math.min(1000, Math.max(0, v)) / 1000) * size;
  pdf.setDrawColor(27, 42, 65);
  pdf.setLineCap('round');
  for (const s of strokes)
    for (let i = 0; i < s.length; i++) {
      const a = s[Math.max(0, i - 1)], b = s[i];
      pdf.setLineWidth(Math.max(0.1, (b.w / 1000) * size));
      pdf.line(x + pos(a.x), y + pos(a.y), x + pos(b.x), y + pos(b.y));
    }
}

/** Zentrierter Text, der so lange verkleinert wird, bis er in die Höhe passt. */
function fitText(pdf: jsPDF, text: string, cx: number, cy: number, maxH: number, start: number) {
  let size = start, lines: string[];
  do {
    pdf.setFontSize(size);
    lines = pdf.splitTextToSize(text, SIZE - 8);
  } while (lines.length * size * 0.4 > maxH && --size > 4);
  pdf.text(lines, cx, cy, { align: 'center', baseline: 'middle' });
}

export function buildPdf(cards: Card[], deck: DeckMeta, opt: PdfOptions): Blob {
  const pdf = new jsPDF({ unit: 'mm', format: opt.paper });
  const W = pdf.internal.pageSize.getWidth(), H = pdf.internal.pageSize.getHeight();
  const left = (W - COLS * SIZE) / 2, top = (H - ROWS * SIZE) / 2;
  const note = (text: string) => {
    pdf.setFont('helvetica', 'normal').setFontSize(7).setTextColor(90);
    pdf.text(text, W / 2, top - 4, { align: 'center' });
  };

  for (let start = 0; start < cards.length; start += PER_PAGE) {
    const page = cards.slice(start, start + PER_PAGE);
    const sheet = start / PER_PAGE + 1;
    if (start) pdf.addPage();

    note(`Blatt ${sheet} vorne. 100 % drucken, beidseitig, an der langen Kante wenden.`);
    page.forEach((card, i) => {
      const x = left + (i % COLS) * SIZE, y = top + Math.floor(i / COLS) * SIZE;
      const sketch = opt.sketch && !!card.drawing?.length;
      const q = sketch ? 46 : 52;
      drawQr(pdf, cardLink(card.qrId), x + (SIZE - q) / 2, y + (sketch ? 2 : 5), q);
      if (sketch) drawSketch(pdf, card.drawing!, x + 4, y + 48, 14);
      if (opt.deckCode) {
        pdf.setFontSize(6).setTextColor(90);
        pdf.text(deck.deckId.slice(0, 4), x + SIZE - 4, y + SIZE - 4, { align: 'right' });
      }
    });
    // Schnittlinien über das ganze Raster, mit Überstand als Schnittmarken
    const rows = Math.ceil(page.length / COLS);
    pdf.setDrawColor(150).setLineWidth(0.1);
    for (let c = 0; c <= COLS; c++) pdf.line(left + c * SIZE, top - 3, left + c * SIZE, top + rows * SIZE + 3);
    for (let r = 0; r <= rows; r++) pdf.line(left - 3, top + r * SIZE, left + COLS * SIZE + 3, top + r * SIZE);

    pdf.addPage();
    note(`Blatt ${sheet} hinten (Lösungen)`);
    page.forEach((card, i) => {
      // Spalten gespiegelt, damit die Lösung hinter dem richtigen QR-Code liegt
      const x = left + (COLS - 1 - (i % COLS)) * SIZE, y = top + Math.floor(i / COLS) * SIZE;
      const cx = x + SIZE / 2;
      pdf.setTextColor(0).setFont('helvetica', 'normal');
      fitText(pdf, card.artist, cx, y + 13, 16, 13);
      pdf.setFont('helvetica', 'bold').setFontSize(36);
      pdf.text(String(card.year), cx, y + SIZE / 2, { align: 'center', baseline: 'middle' });
      pdf.setFont('helvetica', 'italic');
      fitText(pdf, card.title, cx, y + 51, 16, 12);
    });
  }
  return pdf.output('blob');
}
