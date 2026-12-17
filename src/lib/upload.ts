/**
 * Donne l'adresse publiée d'un fichier envoyé depuis l'admin (chemin « /src/assets/uploads/… »).
 * Toute autre adresse (ex. « /cgu.pdf » dans public/) est gardée telle quelle.
 */
export function resolveUpload(value: string, urls: Record<string, string>): string {
  const key = value.startsWith('/') ? value : `/${value}`;
  return urls[key] ?? value;
}
