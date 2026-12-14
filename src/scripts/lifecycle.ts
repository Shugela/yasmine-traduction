export type Cleanup = void | (() => void);

/**
 * Lance `init` à chaque page affichée (1er chargement et navigations du ClientRouter)
 * et appelle son nettoyage juste avant le remplacement de la page :
 * aucun observateur ni écouteur ne s'empile d'une page à l'autre.
 */
export function onPage(init: () => Cleanup): void {
  let cleanup: Cleanup;
  document.addEventListener('astro:page-load', () => {
    cleanup = init();
  });
  document.addEventListener('astro:before-swap', () => {
    if (typeof cleanup === 'function') cleanup();
    cleanup = undefined;
  });
}
