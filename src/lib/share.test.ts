import { describe, expect, it } from 'vitest';
import {
  exhibitShareUrl,
  facebookShareUrl,
  resolveCaption,
  sizePixels,
  styleTheme,
} from './share';

describe('share helpers', () => {
  it('resolves preset and custom captions', () => {
    expect(resolveCaption('i-had-one')).toBe('I HAD ONE!');
    expect(resolveCaption('custom', 'Hello')).toBe('Hello');
  });

  it('maps sizes and styles', () => {
    expect(sizePixels('1080x1920')).toEqual({ w: 1080, h: 1920 });
    expect(sizePixels('1200x630')).toEqual({ w: 1200, h: 630 });
    expect(styleTheme('vintage').accent).toBeTruthy();
    expect(styleTheme('retro-neon').bg).toBeTruthy();
    expect(styleTheme('classic-museum').frame).toBeTruthy();
  });

  it('builds share URLs', () => {
    expect(exhibitShareUrl('sony-walkman')).toContain('/items/sony-walkman/');
    expect(facebookShareUrl('https://example.com')).toContain('facebook.com');
  });
});
