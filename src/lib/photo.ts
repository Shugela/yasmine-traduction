import type { ImageMetadata } from 'astro';

/**
 * Retrouve la photo choisie dans l'admin (chemin « /src/assets/uploads/… »)
 * parmi les images importables, pour qu'elle passe par <Image> (WebP, tailles adaptées).
 */
export function findPhoto(value: string, modules: Record<string, { default: ImageMetadata }>): ImageMetadata | null {
  if (!value) return null;
  const key = value.startsWith('/') ? value : `/${value}`;
  if (modules[key]) return modules[key].default;
  // L'admin a pu enregistrer un autre dossier : on retrouve l'image par son nom de fichier.
  const name = key.slice(key.lastIndexOf('/') + 1);
  const match = Object.keys(modules).find((k) => k.endsWith(`/${name}`));
  return match ? modules[match].default : null;
}
