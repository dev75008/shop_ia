# Preuve TDD

Date : 17 décembre 2026. Dépôt : `dev75008/shop_ia`.

## Parcours utilisateurs

1. En tant que visiteur, je veux parcourir un catalogue de petits objets utiles à moins de 10 €, filtrer par rayon et rechercher sans accents.
2. En tant que visiteur, je veux ouvrir le détail d’un produit, l’ajouter au panier et ajuster les quantités.
3. En tant que visiteur, je veux retrouver mon panier après rechargement.
4. En tant que visiteur, je veux tester une commande simulée sans paiement réel ni collecte de données.
5. En tant que mainteneuse, je veux importer un CSV autorisé en refusant les prix de 10 € ou plus, les doublons et le HTML.

## Rouge

Commit `23bcadc` — `test: ajoute le contrat rouge de la boutique`.

Commande : `npm test`

Résultat observé : 4 suites en échec, imports d’implémentation introuvables (`App`, `cart`, `catalog`, `catalogImport`). Aucun test d’implémentation n’était encore vert.

## Vert

Implémentation ajoutée : catalogue original, bibliothèque panier, parseur CSV, composants React, dialogues natifs, styles, configuration de test.

Commande : `npm run test:coverage`

Résultat observé :

- 4 fichiers de test, **71 tests passés** sur 71.
- Couverture globale : **88,7 % des lignes**, 88,12 % des instructions, 87,16 % des fonctions, 82,33 % des branches.
- Seuils configurés : 80 % lignes/fonctions/instructions, 75 % branches.

Commandes complémentaires :

- `npm run lint` : succès, 0 erreur.
- `npm run typecheck` : succès, 0 erreur.
- `npm run build` : succès (Vite 8.4.4), bundle produit.
- `npm run test:e2e` : 4 tests Playwright passés :
  - parcours desktop complet : recherche, rayon, aperçu, ajout, panier, rechargement, commande simulée ;
  - mobile 390 px : aucun débordement horizontal, panier utilisable ;
  - axe WCAG A/AA sur l’accueil : 0 violation ;
  - axe WCAG A/AA sur le panier ouvert : 0 violation.

## Garanties

| Garantie | Test |
|---|---|
| Les prix sont des entiers en centimes et le format français est respecté | `src/lib/catalog.test.ts` |
| Le panier fusionne, plafonne au stock et survit aux données corrompues | `src/lib/cart.test.ts` |
| Le CSV gère guillemets, prix, palettes, doublons et tente d’injecter du HTML | `src/lib/catalogImport.test.ts` |
| Le catalogue contient 12 produits originaux sous 10 € dans 5 rayons | `src/lib/catalogImport.test.ts` |
| L’interface recherche, filtre, ajoute, persiste, ouvre les dialogues et simule la commande | `src/App.test.tsx` |
| Le parcours réel fonctionne dans Chromium desktop et mobile | `e2e/shop.spec.ts` |
| L’accueil et le panier respectent les règles axe WCAG A/AA testées | `e2e/accessibility.spec.ts` |

## Limites

- La caisse est volontairement une simulation : aucune transaction réelle n’est testée.
- Aucun import Amazon réel n’est exécuté : le flux livré est un CSV autorisé et original.
- Le rendu a été observé manuellement dans Chromium aux largeurs 1280 px et 390 px ; les captures sont dans `docs/screenshots/`.
