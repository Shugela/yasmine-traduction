import type { ImageMetadata } from 'astro';

/**
 * Retrouve la photo choisie dans l'admin (chemin « /src/assets/uploads/… »)
 * parmi les images importables, pour qu'elle passe par <Image> (WebP, tailles adaptées).
 */
export function findPhoto(value: string, modules: Record<string, { default: ImageMetadata }>): ImageMetadata | null {
  if (!value) return null;
  const key = value.startsWith('/') ? value : `/${value}`;
  return modules[key]?.default ?? null;
}
