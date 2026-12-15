export const SHEET_ORDER = [5, 4, 3, 2, 6, 7, 8, 1];
export function sheetPanels(pages) {
  if (!Array.isArray(pages) || pages.length !== 8) throw new Error('Pocket Zine needs exactly eight pages.');
  return SHEET_ORDER.map((page, slot) => ({ page, text: String(pages[page - 1] ?? ''), upsideDown: slot < 4 }));
}
export function pageLabel(page) {
  if (page === 1) return 'front · 1';
  if (page === 8) return 'back · 8';
  return `page ${page}`;
}
