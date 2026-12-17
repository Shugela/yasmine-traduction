import { describe, expect, it } from 'vitest';
import { findPhoto } from '../../src/lib/photo';

const img = { src: '/_astro/x.jpg', width: 800, height: 1120, format: 'jpg' as const };
const modules = { '/src/assets/uploads/yasmine.jpg': { default: img } };

describe('findPhoto', () => {
  it('resolves a photo uploaded through the admin to an optimisable image', () => {
    expect(findPhoto('/src/assets/uploads/yasmine.jpg', modules)).toBe(img);
    expect(findPhoto('src/assets/uploads/yasmine.jpg', modules)).toBe(img);
  });
  it('returns null when no photo is set or the file is unknown', () => {
    expect(findPhoto('', modules)).toBeNull();
    expect(findPhoto('/src/assets/uploads/other.jpg', modules)).toBeNull();
  });
  it('finds the photo by file name when the admin recorded another folder', () => {
    expect(findPhoto('/uploads/yasmine.jpg', modules)).toBe(img);
  });
});
