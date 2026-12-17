import type { Exhibit, ShareCaptionId, ShareSize, ShareStyle } from '../types/exhibit';
import { SHARE_CAPTIONS, SITE_TITLE, SITE_URL } from '../data/captions';

export function resolveCaption(captionId: ShareCaptionId, custom?: string): string {
  if (captionId === 'custom') return (custom || '').trim() || 'WE REMEMBER';
  return SHARE_CAPTIONS.find((c) => c.id === captionId)?.text || 'WE REMEMBER';
}

export function sizePixels(size: ShareSize): { w: number; h: number } {
  if (size === '1080x1920') return { w: 1080, h: 1920 };
  if (size === '1200x630') return { w: 1200, h: 630 };
  return { w: 1080, h: 1080 };
}

export function styleTheme(style: ShareStyle): {
  bg: string;
  accent: string;
  text: string;
  muted: string;
  frame: string;
} {
  if (style === 'retro-neon') {
    return {
      bg: '#0a0612',
      accent: '#ff3d9a',
      text: '#f5e6ff',
      muted: '#a78bb8',
      frame: '#5c2d91',
    };
  }
  if (style === 'classic-museum') {
    return {
      bg: '#1a1510',
      accent: '#d4a84b',
      text: '#f3eadc',
      muted: '#a89880',
      frame: '#8b7355',
    };
  }
  return {
    bg: '#2a1f14',
    accent: '#e8a05c',
    text: '#f6e8d4',
    muted: '#c4a882',
    frame: '#6b4a2e',
  };
}

export function exhibitShareUrl(slug: string): string {
  return `${SITE_URL}items/${slug}/`;
}

export function shareText(exhibit: Exhibit, caption: string): string {
  return `${caption}\n${exhibit.name} — ${SITE_TITLE}\n${exhibitShareUrl(exhibit.slug)}`;
}

export async function canNativeShareFiles(files: File[]): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.share) return false;
  if (!navigator.canShare) return true;
  try {
    return navigator.canShare({ files });
  } catch {
    return false;
  }
}

export async function nativeShare(opts: {
  title: string;
  text: string;
  url: string;
  files?: File[];
}): Promise<'shared' | 'aborted' | 'unsupported'> {
  if (!navigator.share) return 'unsupported';
  try {
    const data: ShareData = { title: opts.title, text: opts.text, url: opts.url };
    if (opts.files?.length && (await canNativeShareFiles(opts.files))) {
      data.files = opts.files;
    }
    await navigator.share(data);
    return 'shared';
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') return 'aborted';
    return 'unsupported';
  }
}

export function facebookShareUrl(url: string): string {
  return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
}

export function whatsappShareUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function telegramShareUrl(url: string, text: string): string {
  return `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function attributionLine(exhibit: Exhibit): string {
  return `Photo: ${exhibit.imageAuthor} · ${exhibit.imageLicense}`;
}
