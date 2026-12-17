import type { ShareCaptionId } from '../types/exhibit';

export const SHARE_CAPTIONS: { id: ShareCaptionId; label: string; text: string }[] = [
  { id: 'i-had-one', label: 'I HAD ONE!', text: 'I HAD ONE!' },
  { id: 'i-remember', label: 'I REMEMBER THIS!', text: 'I REMEMBER THIS!' },
  { id: 'do-you-remember', label: 'DO YOU REMEMBER YOURS?', text: 'DO YOU REMEMBER YOURS?' },
  { id: 'my-childhood', label: 'THIS WAS MY CHILDHOOD!', text: 'THIS WAS MY CHILDHOOD!' },
  { id: 'only-gen-x', label: 'ONLY GEN X WILL UNDERSTAND', text: 'ONLY GEN X WILL UNDERSTAND' },
  { id: 'grew-up', label: 'WE GREW UP WITH THIS', text: 'WE GREW UP WITH THIS' },
  { id: 'custom', label: 'Custom caption', text: '' },
];

export const SITE_URL = 'https://denislopdev.github.io/genx-museum/';
export const SITE_TITLE = 'GEN X — WE REMEMBER';
export const SITE_SUBTITLE = 'Museum of Our Childhood';
export const SITE_TAGLINE = 'Before Wi-Fi. Before Smartphones. We Remember.';
export const AUTHOR = 'Denis Lop';
export const BASE_PATH = '/genx-museum/';
