# Notes produit des partenaires

Le fichier JSON d’entrée représente l’ensemble des notes à publier. Conserver les autorisations de republication hors du dépôt. Utiliser uniquement des statistiques par produit et par vendeur, sans texte d’avis, identifiant client ni adresse e-mail.

| Champ | Valeur attendue |
| --- | --- |
| id | Identifiant produit de Paramini |
| shop | Identifiant de la parapharmacie dans le catalogue |
| ean | Code-barres exact du produit, en texte |
| average | Note moyenne sur cinq, en nombre |
| count | Nombre entier d’avis ayant servi à la moyenne |
| date | Date du relevé au format AAAA-MM-JJ |
| authorized | Booléen vrai uniquement après vérification de l’autorisation |

Depuis le dossier paramin, valider le tableau JSON avec `node scripts/import-ratings.mjs chemin-export.json`. Le contrôle vérifie la cohérence avec le catalogue. Il ne vérifie pas les droits auprès du partenaire.

Après validation, `node scripts/import-ratings.mjs chemin-export.json --publish` remplace le fichier local `src/content/partner-ratings.json`. Vérifier le diff avant de livrer. Les notes retirées de l’export disparaissent à la prochaine publication. Pour retirer toutes les notes, remplacer ce fichier par un objet JSON vide et redéployer.

Chaque moyenne reste associée à son vendeur, à sa date et à la page produit source. Ne pas inclure ces notes externes dans les données structurées Review ou AggregateRating de Paramini.
