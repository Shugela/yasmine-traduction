import { describe, expect, it } from 'vitest';
import { resolveUpload } from '../../src/lib/upload';

const urls = { '/src/assets/uploads/CGV.pdf': '/_astro/CGV.abc123.pdf' };

describe('resolveUpload', () => {
  it('turns a file uploaded through the admin into its published URL', () => {
    expect(resolveUpload('/src/assets/uploads/CGV.pdf', urls)).toBe('/_astro/CGV.abc123.pdf');
    expect(resolveUpload('src/assets/uploads/CGV.pdf', urls)).toBe('/_astro/CGV.abc123.pdf');
  });
  it('keeps any other address as it is', () => {
    expect(resolveUpload('/cgu.pdf', urls)).toBe('/cgu.pdf');
  });
});
