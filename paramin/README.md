# Paramin

Comparateur de prix des parapharmacies tunisiennes en ligne (français et arabe). Application Next.js séparée de Dropy.

## Données

- `scripts/shops.mjs` : paras lues par l'API publique WooCommerce ou Shopify (`scripts/crawl.mjs`).
- `scripts/shops-html.mjs` : paras PrestaShop/OpenCart lues par sitemap et fiches produits (`scripts/crawl-html.mjs`).
- `scripts/build-catalog.mjs` : regroupe les offres par code-barres (EAN), contenance et indice SPF, puis écrit `data/catalog.json`.
- Le catalogue n'est pas dans Git. Il est stocké, compressé, dans le bucket public Supabase `paramin` (`catalog.json.gz`, et `raw.json.gz` pour les données brutes par para).

Chaque nuit, le workflow `.github/workflows/paramin-refresh.yml` relit les paras (les sites PrestaShop/OpenCart le dimanche), reconstruit le catalogue, l'envoie dans Supabase et redéploie le site. Une para en échec garde ses données de la veille.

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
