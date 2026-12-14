# Site AYasmine Translation — conception

## Intention

Site vitrine de Yasmine, traductrice freelance EN⇄FR (traduction, sous-titrage, post-édition).
Base : la maquette « Lexique » (`maquettes/04-lexique/`), choisie par Yasmine, avec ses retours du 14/12
(paires FR → EN, « & FR » à la ligne en post-édition, tarifs alignés, logo « AYASMINE TRADUCTION » en FR).
Objectifs : rendu identique à la maquette, bon référencement en FR et en EN, Yasmine autonome sur ses textes et tarifs.

## Objectifs / non-objectifs

- **Objectifs** : charte stricte (couleurs, polices, logo, sections), transitions partout, FR/EN,
  formulaire avec 4 types de demande vers `ayasminetranslation@gmail.com`, CGU en PDF ouvert dans le navigateur,
  mentions légales sur page à part, SEO complet, interface d'édition pour Yasmine.
- **Non-objectifs** : blog, espace client, paiement, statistiques de visite.
- **Anti-objectifs** : site qui « fait IA » ; bandeau cookies (aucun cookie de suivi) ; dépendance payante.

## Approches considérées

| Approche | Verdict |
|---|---|
| **Astro statique** + Sveltia CMS + Netlify | **Retenue** : HTML complet par langue, réutilise le HTML/CSS/JS vanilla de la maquette, zéro JS imposé |
| Next.js | Écartée : React + hydratation inutiles pour 4 pages, réécriture complète de la maquette |
| Garder la maquette telle quelle | Écartée : textes injectés en JS, FR/EN sur une seule adresse → SEO faible |

CMS : Sveltia (gratuit, sans service tiers, connexion GitHub via l'OAuth intégré de Netlify) préféré à Keystatic Cloud (compte tiers, rendu partiellement serveur).

## Décisions

- **Stack** : Astro (dernière version stable), sortie 100 % statique, TypeScript, aucune librairie UI.
- **Langues** : FR à la racine (`/`, `/services/`, `/contact/`, `/mentions-legales/`), EN sous `/en/…`.
  Bascule FR/EN = navigation vers la page équivalente (avec la transition de page). Pas de redirection automatique
  (mauvais pour Google) ; si le navigateur est en anglais et qu'on arrive sur une page FR, petite invite discrète « English version ».
- **Transitions** : `<ClientRouter />` d'Astro ; alphabet latéral et en-tête persistants (`transition:persist`) ;
  scripts de la maquette ré-initialisés sur `astro:page-load` ; `prefers-reduced-motion` respecté.
- **Contenus** (éditables par Yasmine) : fichiers YAML dans `src/content/`, un par page et par langue
  (accueil, services, contact, mentions légales) + fichier commun (email, téléphone, SIRET, paires, tarifs).
  Validés à la compilation (schémas Zod) : une clé manquante bloque la publication au lieu de casser le site.
  Les textes « dictionnaire » de Lexique (phonétique, n.f., équivalents) sont éditables aussi.
- **Admin** : Sveltia CMS sur `/admin/`, backend GitHub, OAuth Netlify. Yasmine = compte GitHub ajouté au dépôt privé.
  Champs FR et EN côte à côte. Upload d'images (photo, CGU PDF) possible.
- **Formulaire** : Netlify Forms (HTML statique détecté au déploiement), champ caché anti-spam, type de demande
  dans l'objet du mail, présélection via `?type=…` depuis les boutons « Demander un devis », page de confirmation FR/EN.
  Notifications configurées dans Netlify vers son Gmail.
- **CGU** : PDF dans `public/`, lien direct (s'ouvre dans le navigateur), remplaçable via l'admin.
- **SEO** : titre + description par page et langue, `canonical`, `hreflang` (fr, en, x-default), Open Graph + image
  de partage, `sitemap.xml` (@astrojs/sitemap avec i18n), `robots.txt`, JSON-LD `ProfessionalService`
  (services, tarifs, langues, contact). H1 texte sur l'accueil (le logo reste visuel, le H1 contient
  « AYasmine Translation — traductrice anglais-français »). Domaine dans une seule variable (`site` de `astro.config`), provisoire en attendant.
- **Performances** : polices auto-hébergées (Playfair via Fontsource, Glacial en local), images via `<Image />`
  (AVIF/WebP, tailles adaptées, chargement différé).
- **Visuels** : logos/outils/clients découpés existants ; image des livres remplacée par une photo HD libre de droits
  proche (Unsplash/Pexels, licence vérifiée et notée dans le dépôt) ; logo FR « TRADUCTION » déjà produit.
- **Contenus manquants** : provisoires visibles + liste `CONTENUS-A-FOURNIR.md` (traductions FR « À propos » et
  témoignage, photo, nom complet et adresse pour les mentions, PDF CGU, domaine, hébergeur final).
- **Code** : projet Astro à la racine du dossier projet ; `maquettes/` conservé comme référence, hors build.
- **Git** : dépôt local initialisé ; dépôt GitHub privé créé et poussé seulement après feu vert du captain.

## Laissé au constructeur

Découpage en composants, nommage, structure exacte des YAML, détails d'adaptation du CSS/JS de la maquette.

## Vérification

`astro check` + build sans erreur ; captures FR/EN à 1440 / 1024 / 390 px comparées à la maquette ;
aucun débordement horizontal ; zéro erreur console ; HTML brut contenant tous les textes ; liens hreflang/canonical/sitemap
cohérents ; formulaire testé en local (soumission simulée) ; Lighthouse ≥ 95 en SEO et accessibilité.
