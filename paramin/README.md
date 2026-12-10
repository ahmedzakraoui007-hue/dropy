# Paramin

Comparateur de prix des parapharmacies tunisiennes en ligne (français et arabe). Application Next.js séparée de Dropy.

## Données

- `scripts/shops.mjs` : paras lues par l'API publique WooCommerce ou Shopify (`scripts/crawl.mjs`).
- `scripts/shops-html.mjs` : paras PrestaShop/OpenCart lues par sitemap et fiches produits (`scripts/crawl-html.mjs`).
- `scripts/build-catalog.mjs` : regroupe les offres par code-barres (EAN), contenance et indice SPF, puis écrit `data/catalog.json`.
- Le catalogue n'est pas dans Git. Il est stocké, compressé, dans le bucket public Supabase `paramin` (`catalog.json.gz`, et `raw.json.gz` pour les données brutes par para).

Chaque nuit, le workflow `.github/workflows/paramin-refresh.yml` relit les paras (collecte HTML progressive, avec un budget de temps plus long le dimanche), reconstruit le catalogue, l'envoie dans Supabase et redéploie le site. Une para en échec garde ses données de la veille.

Secrets GitHub requis : `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `PARAMIN_DEPLOY_HOOK` (hook de déploiement Vercel).

## Commandes

```
npm run dev        # http://localhost:3100
npm run refresh    # relire les paras WooCommerce/Shopify et reconstruire le catalogue
npm run crawl:html # relire les paras PrestaShop/OpenCart
npm run upload     # envoyer le catalogue dans Supabase
```

## Variables d'environnement (Vercel)

- `PARAMIN_STORAGE_URL` : URL publique du bucket, utilisée au build pour télécharger le catalogue.
- `NEXT_PUBLIC_SITE_URL` : domaine public (URL canoniques, sitemap).
- `NEXT_PUBLIC_NOINDEX=1` : cache le site aux moteurs de recherche (domaine provisoire).

## Contrôles avant publication

- `npm test` vérifie la recherche, les favoris et le calcul du panier.
- `npm run audit:catalog` contrôle le catalogue local, les références, les prix, les URL et la couverture des dates par boutique. Le seuil de vigilance est de 72 heures.
- `npx next build` compile le catalogue présent localement. Le script npm de build télécharge auparavant les données distantes.

Publier ensemble le catalogue reconstruit et la version compatible avec les identifiants de 16 caractères. Les préfixes historiques 3a3575d4 et 42af2833 désignaient chacun deux produits. Le slug complet permet de retrouver la fiche. Pour les alertes, exclusions, statistiques et historiques anciens, ne réattribuer une donnée que si une autre information identifie le produit sans ambiguïté.

Avant diffusion du plugin 1.0.2, vérifier sur WooCommerce une commande, une panne de transmission, une annulation et une reprise. Les nouvelles tentatives dépendent de WP-Cron.

## Vérifications complémentaires

- `php -d zend.assertions=1 -d assert.exception=1 scripts/conversions.test.php` simule les transmissions WooCommerce, les reprises, le remboursement partiel et les changements de statut.
- `scripts/check-partner-isolation.sql` vérifie en lecture seule les accès de deux partenaires distincts. Lancer depuis une session PostgreSQL autorisée à changer de rôle sur une base de test contenant deux boutiques avec abonnements et conversions.
- Le panier recherche la meilleure répartition entre deux boutiques jusqu’à dix produits, à raison d’une unité par référence. Il compare les totaux connus avec les seuils de livraison de chaque commande.
- Le catalogue est validé avant remplacement du fichier local. Une collecte ancienne doit être renouvelée avant publication. Vérifier les dates avec `npm run audit:catalog`.
