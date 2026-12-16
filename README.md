# Ritournelle & Rivet

**L’utile, en ritournelle.** Une boutique vitrine de démonstration qui réunit douze petits objets utiles, tous à moins de 10 €.

> **Démonstration non marchande.** Aucun paiement n’est demandé, aucune commande réelle n’est transmise, aucun article n’est livré. Les produits, prix et illustrations sont fictifs et originaux. Aucun contenu Amazon n’est copié ou importé.

La vitrine est publiée avec GitHub Pages : **https://dev75008.github.io/shop_ia/**

![Aperçu de l’accueil desktop](docs/screenshots/desktop.png)

## Ce que contient la démonstration

- **Un catalogue original de 12 produits** répartis dans 5 rayons : maison, bureau, cuisine, accessoires, voyage.
- **Douze illustrations vectorielles sur mesure**, sans photo ni logo de tiers.
- **Recherche sans accents**, filtres par rayon, tri par prix ou par nom, compteur de résultats.
- **Fiches produits** dans un dialogue natif `<dialog>`, accessibles au clavier.
- **Panier persistant** dans `localStorage`, quantités plafonnées au stock, sous-total calculé en centimes entiers.
- **Parcours de commande simulé** : vérification du panier, confirmation, numéro `RR-DEMO-…`, puis vidage du panier. Aucun paiement ni aucune donnée personnelle.
- **Informations de démonstration** intégrées : mentions, confidentialité, conditions non marchandes.
- **Import CSV contrôlé** pour remplacer le catalogue par des données que vous avez le droit d’utiliser.
- **Livraison continue** : tests unitaires et composants, Playwright, audit axe WCAG A/AA, build et déploiement.

## Démarrage local

Prérequis : Node.js 24 ou plus récent, npm.

```powershell
npm ci
npm run dev
```

Le serveur Vite écoute sur `http://127.0.0.1:5173/shop_ia/`.

Pour la version de production :

```powershell
npm run build
npm run preview
```

## Vérifications

```powershell
npm run lint
npm run typecheck
npm test
npm run test:coverage
npm run test:e2e
```

Le détail de la démarche rouge → vert est conservé dans [docs/TDD_EVIDENCE.md](docs/TDD_EVIDENCE.md).

## Catalogue et import

Le catalogue livré est **entièrement original**. Il est décrit dans [data/demo-catalog.csv](data/demo-catalog.csv), puis compilé vers [src/data/catalog.json](src/data/catalog.json) :

```powershell
npm run import:catalog
```

Le script accepte un CSV UTF-8 avec les colonnes suivantes :

```text
id,name,category,price,short,description,details,badge,art,palette,stock,featured
```

- `category` : `maison`, `bureau`, `cuisine`, `accessoires` ou `voyage`.
- `price` : montant en euros avec au plus deux décimales. Le script refuse **10,00 € et plus**.
- `details` : plusieurs valeurs séparées par `|`.
- `palette` : trois couleurs hexadécimales `papier|accent|détail`, par exemple `#F3DCA5|#AE3B28|#211B18`.
- `featured` : `true`/`false`, `1`/`0` ou `oui`/`non`.
- `id` vaut le slug du nom s’il est vide.

Exemple avec un autre fichier :

```powershell
npm run import:catalog -- --input data/mon-catalogue.csv --output src/data/catalog.json
```

Le parseur gère les guillemets, les virgules et les retours ligne dans les champs. Il supprime les balises HTML, refuse les catégories inconnues, les couleurs invalides, les doublons d’identifiant ou de slug et les prix hors limites. Un import en erreur n’écrit rien.

### Pourquoi aucun scraper Amazon

Le dépôt ne contacte aucun site marchand et n’embarque aucun collecteur Amazon. La revue documentaire menée avec **BRANCO** et les vérifications associées sont résumées dans [docs/COMPLIANCE.md](docs/COMPLIANCE.md).

Pour un catalogue réel, utilisez une source autorisée : export fournisseur, flux partenaire, API officielle avec les droits nécessaires, ou vos propres fiches. Ne copiez ni photos, ni textes, ni avis, ni logos de tiers sans autorisation.

## Déploiement

Le workflow [.github/workflows/deploy.yml](.github/workflows/deploy.yml) construit le site et le publie sur GitHub Pages à chaque poussée sur `main`. Le workflow [.github/workflows/ci.yml](.github/workflows/ci.yml) rejoue lint, types, couverture, build et Playwright sur chaque poussée et chaque pull request.

Le site utilise le sous-chemin `/shop_ia/` défini dans [vite.config.ts](vite.config.ts). Pour un domaine personnalisé ou une Page utilisateur, adaptez `base` et le `baseURL` de [playwright.config.ts](playwright.config.ts).

## Pourquoi la caisse reste une simulation

GitHub Pages interdit d’exploiter une boutique en ligne dont l’activité principale est commerciale et déconseille les transactions sensibles. La [documentation GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) le précise explicitement.

Pour une vraie boutique, il faudra :

1. Héberger le site ailleurs que sur GitHub Pages (Netlify, Cloudflare Pages, Vercel, serveur dédié…).
2. Ajouter un backend de paiement et de commande (Stripe Checkout + webhook vérifié, Shopify, WooCommerce…). Aucune clé secrète ne doit être mise dans le code du navigateur.
3. Valider les prix, stocks et totaux côté serveur ; le navigateur n’est jamais une source de vérité.
4. Décrire l’identité réelle de l’éditeur, les CGV, la livraison, les retours, la rétractation et la médiation, et collecter uniquement les données nécessaires.
5. Importer uniquement des produits et médias dont la commercialisation et la réutilisation sont autorisées.

## Structure

```text
src/
  App.tsx                  Page, filtres, sections et orchestration
  components/              Cartes, illustrations SVG, dialogues natifs
  data/                    Catégories et catalogue compilé
  hooks/                   Panier persistant, pilotage des dialogues
  lib/                     Panier, filtres, formatage, import CSV
  styles.css               Direction artistique et responsive
scripts/
  import-catalog.ts        CLI d’import CSV
data/
  demo-catalog.csv         Source originale des 12 produits
e2e/                       Parcours Playwright et axe
docs/                      Preuves TDD, conformité, captures
```

## Accessibilité et vie privée

- Structure sémantique, lien d’évitement, titres hiérarchisés, noms accessibles.
- Dialogues natifs `<dialog>` : focus géré par le navigateur, fermeture par Échap ou clic sur le fond.
- Contraste, focus visible et cibles tactiles contrôlés ; animations désactivées avec `prefers-reduced-motion`.
- Aucun cookie, aucune mesure d’audience, aucune requête vers un service tiers.
- Le panier reste dans le stockage local du navigateur.

## Crédits

- Conception et développement : agents DeepSeek Harness, avec revue juridique documentaire BRANCO.
- Polices : **Fraunces** et **Karla**, auto-hébergées via `@fontsource-variable` (licences OFL).
- Illustrations : SVG originaux créés pour ce prototype.
- Code : licence non définie à ce stade ; ajoutez un fichier `LICENSE` avant toute réutilisation publique.
