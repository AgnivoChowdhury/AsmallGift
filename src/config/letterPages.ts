export interface LetterPage {
  id: string;
  src: string;
  name: string;
  source: 'bundled' | 'uploaded';
  addedAt: number;
}

/**
 * Generated visual assets for the romantic stationery environment.
 * The actual handwritten letter pages are never generated or altered.
 */
export const SCENE_ASSETS = {
  floralCorner: '/src/assets/images/floral_corner_blush_1798267742807.jpg',
  waxSeal: '/src/assets/images/wax_seal_rose_1798267744725.jpg',
  woodenDesk: '/src/assets/images/wooden_desk_backdrop_1798267744996.jpg',
  vintagePaper: '/src/assets/images/vintage_paper_texture_1798267742764.jpg',
} as const;

/**
 * Add bundled handwritten letter images here when ready
 * (e.g. `{ id: 'page-1', src: '/src/assets/letter/page-1.jpg', name: 'Page 1', source: 'bundled', addedAt: 0 }`).
 */
export const DEFAULT_LETTER_PAGES: LetterPage[] = [
  {
    id: 'handwritten-letter-page-1',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-26_at_4.56.09_PM_75273c10.jpeg',
    name: 'Handwritten letter',
    source: 'bundled',
    addedAt: 0,
  },
];
