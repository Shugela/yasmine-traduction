# Site AYasmine Translation

Site vitrine bilingue (FR/EN) de Yasmine, traductrice anglais-français. Construit avec Astro, hébergé sur Netlify, modifiable par Yasmine sur `/admin/`.

## 1. Commandes (développement)

Prérequis : Node.js 22.23 ou plus récent.

| Commande | Rôle |
|---|---|
| `npm install` | Installer les dépendances |
| `npm run dev` | Site en local sur http://localhost:4321 avec rechargement automatique |
| `npm run build` | Vérifier le code puis produire le site dans `dist/` |
| `npx astro preview` | Servir `dist/` en local |
| `npm test` | Tests unitaires (tarifs, glossaire, formulaire, config de l'admin) |
| `npm run test:dist` | Tests du site compilé (SEO, sitemap, formulaire) — lancer `npm run build` avant |

Le dossier `maquettes/` contient les maquettes d'origine (référence) ; il ne fait pas partie du site.

## 2. Mise en ligne sur Netlify (pas à pas)

1. **Dépôt GitHub** : créer un dépôt privé et y pousser ce projet.
2. **Compte Netlify de Yasmine** : *Add new project → Import an existing project → GitHub*, choisir le dépôt. Les réglages de build sont lus dans `netlify.toml` (commande `npm run build`, dossier `dist`).
3. **Variable du domaine** : *Project configuration → Environment variables* → ajouter `SITE_URL` = `https://son-domaine.fr` (sans barre finale). C'est le seul endroit où vit le domaine (balises Google, sitemap, robots.txt). Relancer un déploiement.
4. **Domaine** : *Domain management → Add a domain* → suivre les instructions DNS de Netlify chez le registraire du domaine. Le HTTPS s'active tout seul.
5. **Formulaire** (sans cette étape, les messages sont perdus) :
   1. *Forms → Enable form detection*, puis *Deploys → Trigger deploy* : la détection est désactivée par défaut sur les nouveaux sites, et elle ne s'applique qu'aux déploiements suivants.
   2. Vérifier que *Forms* liste bien le formulaire « contact ».
   3. *Forms → Form notifications → Add notification → Email notification* : saisir `ayasminetranslation@gmail.com`. L'objet de chaque message contient le type de demande, ex. « [Site] Devis sous-titrage — Ana ».
   4. Envoyer un message de test depuis la page Contact et vérifier qu'il arrive dans la boîte Gmail (et pas dans les spams).
6. **Alerte en cas d'échec de mise à jour** : *Project configuration → Notifications → Deploy notifications → Add notification → Email* → événement « Deploy failed » vers l'adresse de Yasmine. Si une modification faite dans l'admin est refusée, elle reçoit ainsi un e-mail.
7. **Connexion à l'admin (GitHub)** :
   1. Sur GitHub (compte qui possède le dépôt) : *Settings → Developer settings → OAuth Apps → New OAuth App*. Homepage URL : l'adresse du site. Authorization callback URL : `https://api.netlify.com/auth/done`. Noter le *Client ID* et générer un *Client secret*.
   2. Sur Netlify : *Project configuration → Security → OAuth → Install provider → GitHub* (pas « Identity »), coller l'ID et le secret.
   3. Dans `public/admin/config.yml`, remplacer `OWNER/REPO` par le dépôt (ex. `ayasmine/site`), puis pousser.
8. **Mentions légales** : compléter les crochets (voir `CONTENUS-A-FOURNIR.md`).

## 3. Yasmine : modifier le site toute seule

1. Créer un compte GitHub gratuit, puis se faire ajouter comme collaboratrice du dépôt (*Settings → Collaborators*).
2. Aller sur `https://son-domaine.fr/admin/` → *Se connecter avec GitHub*.
3. Choisir une rubrique, modifier le texte — **FR et EN sont côte à côte** — puis *Enregistrer*. Le site se met à jour tout seul en 1 à 2 minutes.
4. Si une modification est invalide (texte obligatoire vidé…), la mise à jour est refusée, l'ancienne version reste en ligne et un e-mail d'alerte part (étape 6 ci-dessus) : il suffit de corriger le champ et d'enregistrer à nouveau.

## 4. Où modifier quoi

| Je veux changer… | Dans l'admin | Fichier |
|---|---|---|
| Tarifs, paires de langues, e-mail, téléphone, SIRET | Infos & tarifs | `src/content/business/info.yaml` |
| PDF des CGU | Infos & tarifs | `public/uploads/` |
| Photo portrait (compressée automatiquement) | Infos & tarifs | `src/assets/uploads/` |
| Textes de l'accueil, à propos, témoignage, mots du glossaire | Textes du site → Accueil | `src/content/home/{fr,en}.yaml` |
| Textes des services | Textes du site → Services | `src/content/services/{fr,en}.yaml` |
| Formulaire, page de remerciement | Textes du site → Contact | `src/content/contact/{fr,en}.yaml` |
| Mentions légales | Textes du site → Mentions légales | `src/content/legal/{fr,en}.yaml` |
| Menu, pied de page, page 404 | Textes du site → Éléments communs | `src/content/site/{fr,en}.yaml` |
| Titres et descriptions Google | Bloc « Référencement Google » de chaque page | idem |

Côté code : pages dans `src/pages/`, mise en page dans `src/views/` et `src/components/`, style dans `src/styles/lexique.css` (couleurs de la charte dans `tokens.css`, à ne pas modifier), animations dans `src/scripts/`.
