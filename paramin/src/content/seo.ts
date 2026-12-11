export type Faq = { q: string; a: string };
export type CategorySeo = { title: string; h1: string; description: string; intro: string; faq: Faq[] };

export const categorySeo: Record<"fr" | "ar", Record<string, CategorySeo>> = {
  fr: {
    visage: {
      title: "Soins visage en Tunisie : comparez les prix en parapharmacie",
      h1: "Soins du visage : comparez les prix",
      description: "Comparez les prix des soins visage La Roche-Posay, Avène, Bioderma, Vichy ou CeraVe chez {shops} parapharmacies en Tunisie et repérez l'offre la plus basse.",
      intro: "Comparez {count} soins du visage (crèmes hydratantes, sérums, nettoyants, soins anti-âge) proposés par {shops} parapharmacies tunisiennes en ligne, chez des marques comme La Roche-Posay, Avène, Bioderma, Vichy, Uriage, SVR, Nuxe, CeraVe ou Filorga. Avant de choisir, vérifiez la contenance (30 ml, 50 ml…) pour comparer à format égal et prenez une formule adaptée à votre type de peau : sèche, mixte, grasse ou sensible.",
      faq: [
        { q: "Où acheter un soin visage moins cher en Tunisie ?", a: "Chaque fiche produit de Paramini regroupe les prix affichés par {shops} parapharmacies en ligne tunisiennes pour le même soin. Vous repérez ainsi la para qui propose le tarif le plus bas, puis vous commandez directement sur son site." },
        { q: "Les prix sont-ils à jour ?", a: "Les prix sont relevés automatiquement et régulièrement sur les sites des parapharmacies, et la date du dernier relevé est affichée sur chaque fiche. Le prix qui fait foi reste celui du site de la para au moment de la commande." },
        { q: "Paramini vend-il les produits ?", a: "Non. Paramini est un comparateur de prix : il ne vend rien et ne prend aucune commande. Vous achetez chez la parapharmacie de votre choix, selon ses conditions de livraison et de paiement." },
        { q: "Comment choisir un soin adapté à ma peau ?", a: "Identifiez d'abord votre type de peau (sèche, mixte, grasse, sensible), puis lisez la description et la composition du produit sur le site de la para. En cas de doute ou de problème de peau, demandez conseil à un pharmacien ou à un dermatologue." },
      ],
    },
    solaire: {
      title: "Crème solaire Tunisie : prix comparés dans {shops} parapharmacies ({year})",
      h1: "Crème solaire : comparez les prix",
      description: "Crèmes solaires La Roche-Posay Anthelios, Avène, Bioderma Photoderm, Uriage ou SVR : comparez les prix en DT chez {shops} parapharmacies en ligne en Tunisie.",
      intro: "Comparez {count} protections solaires (crèmes, fluides, sprays, sticks, après-soleil) vendues par {shops} parapharmacies tunisiennes : La Roche-Posay Anthelios, Avène, Bioderma Photoderm, Vichy Capital Soleil, Uriage Bariésun, SVR Sun Secure ou ISDIN. Comparez à indice SPF et contenance identiques, choisissez une texture adaptée à votre type de peau et vérifiez la date de péremption, surtout pour un produit que vous garderez tout l'été.",
      faq: [
        { q: "Où acheter une crème solaire moins chère en Tunisie ?", a: "Sur Paramini, chaque crème solaire affiche les prix relevés chez {shops} parapharmacies en ligne tunisiennes. Comparez les offres pour le même produit, le même SPF et la même contenance, puis achetez sur le site de la para qui affiche le prix le plus bas." },
        { q: "Les prix sont-ils à jour ?", a: "Ils sont relevés automatiquement et régulièrement, et la date du dernier relevé figure sur chaque fiche. Les prix peuvent changer, notamment pendant les promotions d'été : le prix final est celui affiché sur le site de la para." },
        { q: "Puis-je acheter ma crème solaire sur Paramini ?", a: "Non, Paramini ne vend aucun produit. Le lien de chaque offre vous mène au site de la parapharmacie, où vous passez commande directement." },
        { q: "Quel indice SPF choisir ?", a: "L'indice dépend de votre peau et de votre exposition : un SPF 50 ou 50+ est généralement conseillé pour les peaux claires, les enfants et les fortes expositions au soleil. Pensez à renouveler l'application régulièrement et demandez conseil à un pharmacien en cas de doute." },
      ],
    },
    cheveux: {
      title: "Soins cheveux en Tunisie : comparez les prix en para",
      h1: "Soins capillaires : comparez les prix",
      description: "Shampoings et soins cheveux Klorane, Ducray, Vichy Dercos, Phyto ou René Furterer : comparez les prix chez {shops} parapharmacies en ligne en Tunisie.",
      intro: "Comparez {count} produits capillaires (shampoings, après-shampoings, masques, sérums, soins antichute et antipelliculaires) chez {shops} parapharmacies tunisiennes en ligne : Klorane, Ducray, Vichy Dercos, Phyto, René Furterer, Bioderma Nodé ou SVR. Choisissez selon votre type de cheveux et de cuir chevelu, et comparez à contenance égale : un flacon de 400 ml ne se compare pas au prix d'un format de 200 ml.",
      faq: [
        { q: "Où acheter un shampoing de parapharmacie moins cher en Tunisie ?", a: "Paramini compare, pour chaque shampoing ou soin capillaire, les prix publics de {shops} parapharmacies en ligne tunisiennes. Vous voyez immédiatement quelle para affiche le prix le plus bas et vous achetez sur son site." },
        { q: "D'où viennent les prix affichés ?", a: "Ils sont relevés automatiquement et régulièrement sur les sites des parapharmacies, et la date du relevé est indiquée sur chaque fiche. En cas d'écart, c'est le prix du site de la para qui s'applique." },
        { q: "Paramini vend-il des produits capillaires ?", a: "Non, Paramini ne vend rien. C'est un outil de comparaison : la commande, la livraison et le paiement se font directement avec la parapharmacie." },
        { q: "Quel shampoing choisir contre la chute ou les pellicules ?", a: "Lisez la description de chaque produit pour vérifier à quel besoin il répond (chute, pellicules, cuir chevelu sensible, cheveux colorés…). Si le problème persiste, demandez l'avis d'un pharmacien ou d'un dermatologue." },
      ],
    },
    corps: {
      title: "Soins corps et hygiène en Tunisie : prix en parapharmacie",
      h1: "Corps & hygiène : comparez les prix",
      description: "Laits, baumes, huiles et gels douche CeraVe, La Roche-Posay Lipikar, Bioderma Atoderm, Nuxe ou Avène : comparez les prix chez {shops} parapharmacies en Tunisie.",
      intro: "Comparez {count} soins du corps et produits d'hygiène (laits et baumes hydratants, huiles sèches, gels lavants, déodorants, soins des mains) vendus par {shops} parapharmacies tunisiennes en ligne : CeraVe, La Roche-Posay Lipikar, Bioderma Atoderm, Avène, Uriage, Nuxe ou SVR. Les grands formats et les lots sont fréquents dans ce rayon : rapportez le prix à la contenance avant de comparer.",
      faq: [
        { q: "Où acheter un lait corps ou un gel douche moins cher en Tunisie ?", a: "Paramini affiche sur chaque fiche les prix du même produit chez {shops} parapharmacies en ligne tunisiennes. Comparez à contenance égale, puis commandez sur le site de la para la moins chère." },
        { q: "À quelle fréquence les prix sont-ils mis à jour ?", a: "Les prix sont mis à jour automatiquement à intervalles réguliers et la date du relevé figure sur chaque fiche. Une para peut modifier un prix entre deux relevés : c'est alors le prix de son site qui s'applique." },
        { q: "Paramini est-il une parapharmacie ?", a: "Non. Paramini affiche les prix publics des parapharmacies et vous redirige vers leur site ; la vente, la livraison et le service client relèvent de la para." },
        { q: "Comment comparer deux formats différents ?", a: "Divisez le prix par la contenance (par exemple en DT pour 100 ml) : un grand format est souvent plus avantageux, mais pas toujours. Vérifiez aussi qu'il s'agit exactement de la même référence." },
      ],
    },
    "bebe-maman": {
      title: "Bébé et maman en Tunisie : comparez les prix en para",
      h1: "Bébé & maman : comparez les prix",
      description: "Soins bébé Mustela, Bioderma ABCDerm, Uriage Bébé, Klorane Bébé ou Avène et soins maman : comparez les prix chez {shops} parapharmacies en ligne en Tunisie.",
      intro: "Comparez {count} produits pour bébé et maman (gels lavants, crèmes pour le change, laits de toilette, eaux nettoyantes, soins anti-vergetures, accessoires) chez {shops} parapharmacies tunisiennes : Mustela, Bioderma ABCDerm, Uriage Bébé, Klorane Bébé, Avène, Biolane ou Dexeryl. Privilégiez des formules conçues pour la peau des bébés, vérifiez l'âge indiqué sur l'emballage et comparez à contenance égale.",
      faq: [
        { q: "Où acheter des produits bébé moins chers en Tunisie ?", a: "Pour chaque produit Mustela, Bioderma, Uriage ou autre, Paramini regroupe les prix relevés chez {shops} parapharmacies en ligne tunisiennes. Vous identifiez la para la moins chère et vous achetez directement sur son site." },
        { q: "Les prix sont-ils à jour ?", a: "Oui, dans la mesure du possible : ils sont relevés automatiquement et régulièrement, et chaque fiche indique la date du dernier relevé. Le prix final est toujours celui affiché sur le site de la parapharmacie." },
        { q: "Paramini vend-il les produits ?", a: "Non. Paramini compare les prix mais ne vend rien. La commande, la livraison et le paiement se font auprès de la parapharmacie que vous choisissez." },
        { q: "Comment choisir un produit pour mon bébé ?", a: "Vérifiez que le produit est conçu pour les nourrissons ou les enfants et regardez l'âge minimum indiqué. Pour une peau irritée, un eczéma ou toute question de santé, demandez conseil à votre pédiatre ou à un pharmacien." },
      ],
    },
    complements: {
      title: "Compléments alimentaires en Tunisie : comparez les prix",
      h1: "Compléments alimentaires : comparez les prix",
      description: "Vitamines, magnésium, oméga 3 ou probiotiques Arkopharma, Forté Pharma, Granions : comparez les prix des compléments chez {shops} parapharmacies en Tunisie.",
      intro: "Comparez {count} compléments alimentaires (vitamines, minéraux, magnésium, oméga 3, probiotiques, produits pour les cheveux et les ongles) vendus par {shops} parapharmacies tunisiennes en ligne, chez Arkopharma, Forté Pharma ou Granions. Pour comparer, regardez le nombre de gélules ou de comprimés et la durée de la cure, et vérifiez la date de péremption. Un complément alimentaire ne remplace pas une alimentation variée.",
      faq: [
        { q: "Où acheter des compléments alimentaires moins chers en Tunisie ?", a: "Paramini compare les prix d'un même complément chez {shops} parapharmacies en ligne tunisiennes. Vérifiez que le conditionnement est identique (nombre de gélules, dosage), puis achetez sur le site de la para qui affiche le prix le plus bas." },
        { q: "Les prix sont-ils à jour ?", a: "Paramini relève les prix automatiquement et régulièrement ; la date du dernier relevé est visible sur chaque fiche produit. Le montant à payer est celui indiqué par la parapharmacie sur son site." },
        { q: "Puis-je commander directement sur Paramini ?", a: "Non, Paramini ne vend aucun produit. Chaque offre renvoie vers le site de la parapharmacie, où se font la commande et le paiement." },
        { q: "Comment choisir un complément alimentaire ?", a: "Lisez la composition, le dosage et le mode d'emploi, et comparez le prix rapporté au nombre de jours de cure. Demandez l'avis d'un médecin ou d'un pharmacien avant d'en prendre, surtout en cas de grossesse, de traitement en cours ou pour un enfant." },
      ],
    },
    maquillage: {
      title: "Maquillage de parapharmacie en Tunisie : comparez les prix",
      h1: "Maquillage : comparez les prix",
      description: "Fonds de teint, correcteurs, mascaras et démaquillants Avène Couvrance, Vichy Dermablend ou La Roche-Posay : comparez les prix chez {shops} paras en Tunisie.",
      intro: "Comparez {count} produits de maquillage et de démaquillage (fonds de teint, BB et CC crèmes, correcteurs, poudres, mascaras, rouges à lèvres, eaux micellaires) vendus par {shops} parapharmacies tunisiennes : Avène Couvrance, Vichy Dermablend, La Roche-Posay Toleriane, Eye Care, T.LeClerc ou Bioderma Sensibio. Vérifiez que l'offre correspond exactement à la teinte cherchée (numéro ou nom de la nuance) et comparez à contenance égale.",
      faq: [
        { q: "Où acheter du maquillage de parapharmacie moins cher en Tunisie ?", a: "Paramini regroupe sur chaque fiche les prix d'un même produit chez {shops} parapharmacies en ligne tunisiennes. Vous voyez quelle para affiche le tarif le plus bas, puis vous commandez sur son site." },
        { q: "Les prix sont-ils à jour ?", a: "Les prix sont relevés automatiquement et régulièrement, et la date du dernier relevé est affichée sur chaque fiche. Le prix final est celui du site de la para au moment de l'achat." },
        { q: "Paramini vend-il les produits ?", a: "Non. Paramini est un comparateur et ne vend rien : vous achetez directement chez la parapharmacie, selon ses conditions de livraison, de paiement et de retour." },
        { q: "Comment être sûr de commander la bonne teinte ?", a: "Notez le nom ou le numéro de la nuance et vérifiez-le sur la page de la parapharmacie avant de commander. Toutes les paras ne proposent pas toutes les teintes : la disponibilité se confirme sur leur site." },
      ],
    },
    homme: {
      title: "Soins homme en Tunisie : comparez les prix en parapharmacie",
      h1: "Soins homme : comparez les prix",
      description: "Soins visage, rasage et déodorants pour homme Vichy Homme, Nuxe Men, Avène, Uriage ou Nivea Men : comparez les prix chez {shops} parapharmacies en Tunisie.",
      intro: "Comparez {count} soins pour homme (hydratants visage, mousses et gels de rasage, après-rasages, déodorants, soins de la barbe) vendus par {shops} parapharmacies tunisiennes en ligne : Vichy Homme, Nuxe Men, Avène, Uriage Homme, La Roche-Posay, Bioderma ou Nivea Men. Choisissez selon votre type de peau, en particulier si elle réagit au rasage, et comparez les prix à contenance égale.",
      faq: [
        { q: "Où acheter des soins homme moins chers en Tunisie ?", a: "Sur Paramini, chaque soin homme affiche les prix relevés chez {shops} parapharmacies en ligne tunisiennes. Comparez les offres pour la même référence et achetez sur le site de la para la moins chère." },
        { q: "D'où viennent les prix ?", a: "Ils sont relevés automatiquement et régulièrement sur les sites des parapharmacies ; la date du relevé figure sur chaque fiche. Le prix final est toujours celui affiché par la para." },
        { q: "Paramini vend-il les produits ?", a: "Non, Paramini ne vend aucun produit. Le lien de chaque offre vous mène au site de la parapharmacie, où vous passez commande." },
        { q: "Quel soin choisir pour une peau qui réagit au rasage ?", a: "Orientez-vous vers des produits présentés pour les peaux sensibles ou pour l'après-rasage, et lisez leur description sur le site de la para. Si les irritations persistent, demandez conseil à un pharmacien ou à un dermatologue." },
      ],
    },
    minceur: {
      title: "Minceur en Tunisie : comparez les prix en parapharmacie",
      h1: "Minceur : comparez les prix",
      description: "Gels, crèmes et huiles minceur ou anti-cellulite Elancyl, Somatoline, Lierac, Nuxe Body ou Vichy : comparez les prix chez {shops} parapharmacies en Tunisie.",
      intro: "Comparez {count} produits du rayon minceur (gels et crèmes pour le corps, huiles, soins anti-cellulite, compléments, substituts de repas) vendus par {shops} parapharmacies tunisiennes : Elancyl, Somatoline Cosmetic, Lierac, Nuxe Body, Vichy ou Forté Pharma. Comparez à contenance ou à durée de cure égales, et gardez en tête qu'aucun produit ne remplace une alimentation équilibrée et une activité physique régulière.",
      faq: [
        { q: "Où acheter des produits minceur moins chers en Tunisie ?", a: "Paramini compare les prix publics d'un même produit minceur chez {shops} parapharmacies en ligne tunisiennes. Vous repérez la para qui affiche le prix le plus bas et vous achetez sur son site." },
        { q: "Les prix sont-ils à jour ?", a: "Les prix sont relevés automatiquement et régulièrement, et la date du dernier relevé est indiquée sur chaque fiche. Une para peut changer ses prix entre deux relevés : le prix de son site fait foi." },
        { q: "Paramini vend-il les produits ?", a: "Non. Paramini ne vend rien et ne prend pas de commande : vous achetez directement auprès de la parapharmacie de votre choix." },
        { q: "Paramini recommande-t-il un produit minceur ?", a: "Non. Paramini compare uniquement les prix et ne juge pas l'efficacité des produits. Pour un objectif de perte de poids, demandez conseil à un médecin, à un nutritionniste ou à un pharmacien." },
      ],
    },
    "bucco-dentaire": {
      title: "Hygiène bucco-dentaire en Tunisie : prix en parapharmacie",
      h1: "Bucco-dentaire : comparez les prix",
      description: "Dentifrices, brosses à dents et bains de bouche Elgydium, Parodontax, Sensodyne, GUM, Oral-B ou Curaprox : comparez les prix chez {shops} paras en Tunisie.",
      intro: "Comparez {count} produits d'hygiène bucco-dentaire (dentifrices, brosses à dents manuelles et électriques, brossettes, fils dentaires, bains de bouche) vendus par {shops} parapharmacies tunisiennes en ligne : Elgydium, Parodontax, Sensodyne, GUM, Oral-B, Curaprox ou Inava. Pour les dentifrices et bains de bouche, comparez à contenance égale ; pour les brosses, vérifiez la souplesse des poils et le nombre d'unités du lot.",
      faq: [
        { q: "Où acheter un dentifrice ou une brosse à dents moins chers en Tunisie ?", a: "Paramini affiche, pour chaque produit bucco-dentaire, les prix relevés chez {shops} parapharmacies en ligne tunisiennes. Comparez la même référence et le même conditionnement, puis achetez sur le site de la para choisie." },
        { q: "Les prix sont-ils à jour ?", a: "Ils sont relevés automatiquement et régulièrement, et chaque fiche indique la date du dernier relevé. Le prix final est celui affiché sur le site de la parapharmacie au moment de la commande." },
        { q: "Paramini vend-il les produits ?", a: "Non. Paramini est un comparateur de prix : la vente, la livraison et le paiement sont assurés par la parapharmacie." },
        { q: "Quel dentifrice choisir pour des dents sensibles ?", a: "Plusieurs marques proposent des gammes dédiées aux dents sensibles ou aux gencives fragiles ; lisez la description pour vérifier l'usage prévu. En cas de douleur ou de saignement des gencives, consultez un dentiste." },
      ],
    },
    parfum: {
      title: "Parfums en parapharmacie en Tunisie : comparez les prix",
      h1: "Parfums : comparez les prix",
      description: "Eaux de toilette, eaux parfumées et brumes Nuxe, Roger & Gallet, Caudalie ou Mustela : comparez les prix des parfums chez {shops} parapharmacies en Tunisie.",
      intro: "Comparez {count} parfums et produits parfumés (eaux de toilette, eaux fraîches, brumes pour le corps, coffrets) proposés par {shops} parapharmacies tunisiennes en ligne, chez Nuxe, Roger & Gallet, Caudalie ou Mustela. Comparez toujours à contenance égale (30 ml, 50 ml, 100 ml) et vérifiez s'il s'agit d'un flacon seul ou d'un coffret.",
      faq: [
        { q: "Où acheter un parfum de parapharmacie moins cher en Tunisie ?", a: "Paramini regroupe les prix d'un même parfum chez {shops} parapharmacies en ligne tunisiennes. Comparez à contenance égale, puis commandez sur le site de la para qui affiche le prix le plus bas." },
        { q: "Les prix sont-ils à jour ?", a: "Les prix sont relevés automatiquement et régulièrement, et la date du dernier relevé est affichée sur chaque fiche. Le prix qui fait foi est celui du site de la para." },
        { q: "Paramini vend-il les produits ?", a: "Non, Paramini ne vend rien. Vous achetez directement chez la parapharmacie, qui gère la commande, la livraison et le paiement." },
        { q: "Pourquoi le prix d'un même parfum varie-t-il ?", a: "Chaque parapharmacie fixe ses propres prix et promotions, et la contenance ou le format (flacon, recharge, coffret) change aussi le prix. Vérifiez ces détails avant de comparer deux offres." },
      ],
    },
    materiel: {
      title: "Matériel médical en Tunisie : comparez les prix en para",
      h1: "Matériel médical : comparez les prix",
      description: "Tensiomètres, thermomètres, oxymètres et nébuliseurs Omron, Beurer ou Microlife : comparez les prix du matériel médical chez {shops} parapharmacies en Tunisie.",
      intro: "Comparez {count} articles de matériel médical et d'autosurveillance (tensiomètres, thermomètres, oxymètres, nébuliseurs, pèse-personnes, tire-lait, ceintures et orthèses) vendus par {shops} parapharmacies tunisiennes : Omron, Beurer, Microlife ou Medela. Avant de comparer les prix, vérifiez le modèle exact, la garantie et les accessoires inclus (brassard, piles, embouts).",
      faq: [
        { q: "Où acheter un tensiomètre ou un thermomètre moins cher en Tunisie ?", a: "Paramini compare, pour chaque appareil, les prix relevés chez {shops} parapharmacies en ligne tunisiennes. Vérifiez qu'il s'agit bien du même modèle, puis achetez sur le site de la para qui affiche le prix le plus bas." },
        { q: "Les prix sont-ils à jour ?", a: "Paramini relève les prix automatiquement et régulièrement ; la date du dernier relevé est visible sur chaque fiche. Le prix final est celui indiqué par la parapharmacie sur son site." },
        { q: "Paramini vend-il les produits ?", a: "Non. Paramini ne vend aucun appareil : la vente, la livraison et le service après-vente relèvent de la parapharmacie." },
        { q: "Qui contacter pour la garantie d'un appareil ?", a: "La garantie et le service après-vente dépendent de la parapharmacie qui vous a vendu l'appareil et du fabricant : consultez leurs conditions avant d'acheter. Pour choisir un appareil médical, demandez conseil à un professionnel de santé." },
      ],
    },
    autres: {
      title: "Autres produits de parapharmacie en Tunisie : prix",
      h1: "Autres produits de parapharmacie",
      description: "Hygiène intime, soins des pieds et des mains, premiers soins et autres produits de parapharmacie : comparez les prix en DT chez {shops} paras en Tunisie.",
      intro: "Ce rayon regroupe {count} produits de parapharmacie qui n'entrent pas dans les autres catégories : hygiène intime, soins des pieds et des mains, pansements et premiers soins, accessoires ou produits de saison. Les prix proviennent de {shops} parapharmacies tunisiennes en ligne ; comparez toujours la même référence et la même contenance, et vérifiez la date de péremption sur le site de la para.",
      faq: [
        { q: "Où acheter des produits de parapharmacie moins chers en Tunisie ?", a: "Paramini regroupe sur chaque fiche les prix d'un même produit chez {shops} parapharmacies en ligne tunisiennes. Vous repérez la para la moins chère et vous achetez directement sur son site." },
        { q: "Les prix sont-ils à jour ?", a: "Oui, dans la mesure du possible : les prix sont relevés automatiquement et régulièrement, et la date du dernier relevé figure sur chaque fiche. Le prix final est celui du site de la parapharmacie." },
        { q: "Paramini vend-il les produits ?", a: "Non. Paramini est un comparateur de prix et ne prend aucune commande : vous achetez auprès de la parapharmacie de votre choix." },
        { q: "Je ne trouve pas un produit, que faire ?", a: "Utilisez la recherche par nom ou par marque : le produit est peut-être classé dans une autre catégorie. S'il n'apparaît pas, c'est qu'aucune des parapharmacies comparées ne le propose en ligne pour le moment ou qu'il n'a pas encore été relevé." },
      ],
    },
  },
  ar: {
    visage: {
      title: "العناية بالوجه في تونس: قارن أسعار البارافارماسي",
      h1: "العناية بالوجه: مقارنة الأسعار",
      description: "قارن أسعار كريمات وسيرومات الوجه من La Roche-Posay، Avène، Bioderma، Vichy أو CeraVe لدى {shops} بارافارماسي على الإنترنت في تونس واعثر على أقل سعر معروض.",
      intro: "قارن أسعار {count} منتج للعناية بالوجه، من كريمات الترطيب والسيرومات والغسولات إلى منتجات مكافحة علامات التقدم في السن، لدى {shops} بارافارماسي تونسية على الإنترنت، من علامات مثل La Roche-Posay، Avène، Bioderma، Vichy، Uriage، SVR، Nuxe، CeraVe وFilorga. قبل الشراء، تحقّق من الحجم (30 مل، 50 مل…) لتقارن بين عبوات متساوية، واختر تركيبة تناسب نوع بشرتك: جافة أو مختلطة أو دهنية أو حساسة.",
      faq: [
        { q: "أين أشتري منتجات العناية بالوجه بسعر أقل في تونس؟", a: "تجمع كل صفحة منتج في Paramini الأسعار المعروضة لدى {shops} بارافارماسي تونسية على الإنترنت للمنتج نفسه، فتعرف بسرعة أيّها يعرض السعر الأقل، ثم تطلب مباشرة من موقعها." },
        { q: "هل الأسعار محدّثة؟", a: "تُجمع الأسعار آلياً وبانتظام من مواقع البارافارماسي، ويظهر تاريخ آخر تحديث في كل صفحة منتج. ويبقى السعر المعتمد هو السعر المعروض على موقع البارافارماسي عند الطلب." },
        { q: "هل يبيع Paramini المنتجات؟", a: "لا. Paramini موقع لمقارنة الأسعار فقط، لا يبيع شيئاً ولا يستقبل طلبات. تشتري من البارافارماسي التي تختارها وفق شروط التوصيل والدفع الخاصة بها." },
        { q: "كيف أختار منتجاً يناسب بشرتي؟", a: "حدّد أولاً نوع بشرتك (جافة، مختلطة، دهنية، حساسة)، ثم اقرأ وصف المنتج ومكوّناته على موقع البارافارماسي. عند الشك أو في حال وجود مشكلة جلدية، استشر صيدلانياً أو طبيب جلد." },
      ],
    },
    solaire: {
      title: "كريم واقي الشمس تونس: مقارنة الأسعار في {shops} بارافارماسي ({year})",
      h1: "واقي الشمس: مقارنة الأسعار",
      description: "واقيات الشمس من La Roche-Posay Anthelios، Avène، Bioderma Photoderm، Uriage وSVR: قارن الأسعار بالدينار (د.ت) لدى {shops} بارافارماسي على الإنترنت في تونس.",
      intro: "قارن أسعار {count} منتج للحماية من الشمس، من الكريمات والسوائل والبخاخات والأصابع الواقية إلى منتجات ما بعد التعرض للشمس، لدى {shops} بارافارماسي تونسية: La Roche-Posay Anthelios، Avène، Bioderma Photoderm، Vichy Capital Soleil، Uriage Bariésun، SVR Sun Secure وISDIN. قارن بين منتجات بنفس مؤشر الحماية SPF ونفس الحجم، واختر قواماً يناسب بشرتك، وتحقق من تاريخ انتهاء الصلاحية خاصة إن كنت ستستعمل المنتج طوال الصيف.",
      faq: [
        { q: "أين أشتري واقي شمس بسعر أقل في تونس؟", a: "في Paramini، تعرض كل صفحة واقي شمس الأسعار المسجّلة لدى {shops} بارافارماسي تونسية على الإنترنت. قارن العروض لنفس المنتج ونفس مؤشر SPF ونفس الحجم، ثم اشترِ من موقع البارافارماسي صاحبة السعر الأقل." },
        { q: "هل الأسعار محدّثة؟", a: "تُجمع الأسعار آلياً وبانتظام، وتُظهر كل صفحة تاريخ آخر تحديث. قد تتغيّر الأسعار خاصة خلال تخفيضات الصيف، والسعر النهائي هو المعروض على موقع البارافارماسي." },
        { q: "هل يمكنني شراء واقي الشمس من Paramini؟", a: "لا، Paramini لا يبيع أي منتج. يأخذك رابط كل عرض إلى موقع البارافارماسي حيث تُكمل طلبك مباشرة." },
        { q: "أي مؤشر SPF أختار؟", a: "يتوقف ذلك على نوع بشرتك ومدة تعرّضك للشمس، ويُنصح عادة بمؤشر SPF 50 أو 50+ للبشرة الفاتحة وللأطفال وعند التعرض القوي للشمس. جدّد وضع المنتج بانتظام، واستشر صيدلانياً عند الشك." },
      ],
    },
    cheveux: {
      title: "العناية بالشعر في تونس: قارن أسعار البارافارماسي",
      h1: "العناية بالشعر: مقارنة الأسعار",
      description: "شامبو ومنتجات العناية بالشعر من Klorane، Ducray، Vichy Dercos، Phyto وRené Furterer: قارن الأسعار لدى {shops} بارافارماسي على الإنترنت في تونس بالدينار.",
      intro: "قارن أسعار {count} منتج للشعر، من الشامبو والبلسم والأقنعة والسيرومات إلى منتجات تساقط الشعر والقشرة، لدى {shops} بارافارماسي تونسية على الإنترنت: Klorane، Ducray، Vichy Dercos، Phyto، René Furterer، Bioderma Nodé وSVR. اختر حسب نوع شعرك وفروة رأسك، وقارن بين أحجام متساوية: سعر عبوة 400 مل لا يُقارن بسعر عبوة 200 مل.",
      faq: [
        { q: "أين أشتري شامبو البارافارماسي بسعر أقل في تونس؟", a: "يقارن Paramini لكل شامبو أو منتج للشعر الأسعار العمومية لدى {shops} بارافارماسي تونسية على الإنترنت، فترى مباشرة أيّها يعرض السعر الأقل وتشتري من موقعها." },
        { q: "من أين تأتي الأسعار المعروضة؟", a: "تُجمع آلياً وبانتظام من مواقع البارافارماسي، ويُذكر تاريخ آخر تحديث في كل صفحة. وفي حال وجود فرق، يُعتمد السعر المعروض على موقع البارافارماسي." },
        { q: "هل يبيع Paramini منتجات الشعر؟", a: "لا، Paramini لا يبيع شيئاً. هو أداة للمقارنة فقط، أما الطلب والتوصيل والدفع فتتم مباشرة مع البارافارماسي." },
        { q: "أي شامبو أختار لتساقط الشعر أو القشرة؟", a: "اقرأ وصف كل منتج لتعرف الحاجة التي صُمّم لها (تساقط، قشرة، فروة رأس حساسة، شعر مصبوغ…). وإذا استمرت المشكلة، استشر صيدلانياً أو طبيب جلد." },
      ],
    },
    corps: {
      title: "الجسم والنظافة في تونس: قارن أسعار البارافارماسي",
      h1: "الجسم والنظافة: مقارنة الأسعار",
      description: "مرطبات وزيوت الجسم وجل الاستحمام من CeraVe، La Roche-Posay Lipikar، Bioderma Atoderm، Nuxe وAvène: قارن الأسعار لدى {shops} بارافارماسي على الإنترنت في تونس.",
      intro: "قارن أسعار {count} منتج للعناية بالجسم والنظافة، من حليب وبلسم الترطيب والزيوت الجافة إلى جل الغسول ومزيلات العرق ومنتجات اليدين، لدى {shops} بارافارماسي تونسية على الإنترنت: CeraVe، La Roche-Posay Lipikar، Bioderma Atoderm، Avène، Uriage، Nuxe وSVR. تنتشر العبوات الكبيرة والعروض المجمّعة في هذا القسم، لذا احسب السعر حسب الحجم قبل المقارنة.",
      faq: [
        { q: "أين أشتري حليب الجسم أو جل الاستحمام بسعر أقل في تونس؟", a: "يعرض Paramini في كل صفحة أسعار المنتج نفسه لدى {shops} بارافارماسي تونسية على الإنترنت. قارن بين أحجام متساوية، ثم اطلب من موقع البارافارماسي الأقل سعراً." },
        { q: "كم مرة تُحدَّث الأسعار؟", a: "تُحدَّث الأسعار آلياً على فترات منتظمة، ويظهر تاريخ آخر تحديث في كل صفحة. قد تغيّر البارافارماسي سعراً بين تحديثين، وعندها يُعتمد السعر المعروض على موقعها." },
        { q: "هل Paramini بارافارماسي؟", a: "لا. يعرض Paramini الأسعار العمومية للبارافارماسي ويوجّهك إلى مواقعها، أما البيع والتوصيل وخدمة العملاء فهي من مسؤولية البارافارماسي." },
        { q: "كيف أقارن بين عبوتين بحجمين مختلفين؟", a: "اقسم السعر على الحجم (مثلاً بالدينار د.ت لكل 100 مل): العبوة الكبيرة أوفر في الغالب لكن ليس دائماً. وتأكد أيضاً أن المرجع هو نفسه تماماً." },
      ],
    },
    "bebe-maman": {
      title: "الأم والطفل في تونس: قارن أسعار البارافارماسي",
      h1: "الأم والطفل: مقارنة الأسعار",
      description: "منتجات العناية بالرضيع من Mustela، Bioderma ABCDerm، Uriage Bébé، Klorane Bébé وAvène ومنتجات الأم: قارن الأسعار لدى {shops} بارافارماسي على الإنترنت في تونس.",
      intro: "قارن أسعار {count} منتج للأم والطفل، من جل الغسول وكريمات الحفاض وحليب التنظيف إلى منتجات علامات التمدد والإكسسوارات، لدى {shops} بارافارماسي تونسية: Mustela، Bioderma ABCDerm، Uriage Bébé، Klorane Bébé، Avène، Biolane وDexeryl. اختر تركيبات مخصصة لبشرة الرضّع، وتحقق من السن المذكور على العبوة، وقارن بين أحجام متساوية.",
      faq: [
        { q: "أين أشتري منتجات الرضّع بسعر أقل في تونس؟", a: "لكل منتج من Mustela أو Bioderma أو Uriage أو غيرها، يجمع Paramini الأسعار المسجّلة لدى {shops} بارافارماسي تونسية على الإنترنت، فتعرف أيّها الأقل سعراً وتشتري مباشرة من موقعها." },
        { q: "هل الأسعار محدّثة؟", a: "نعم قدر الإمكان: تُجمع الأسعار آلياً وبانتظام، وتُظهر كل صفحة تاريخ آخر تحديث. ويبقى السعر النهائي هو المعروض على موقع البارافارماسي." },
        { q: "هل يبيع Paramini المنتجات؟", a: "لا. يقارن Paramini الأسعار ولا يبيع شيئاً، أما الطلب والتوصيل والدفع فتتم لدى البارافارماسي التي تختارها." },
        { q: "كيف أختار منتجاً لطفلي؟", a: "تأكد أن المنتج مخصص للرضّع أو الأطفال وانتبه إلى السن الأدنى المذكور. في حال تهيّج البشرة أو الإكزيما أو أي سؤال صحي، استشر طبيب الأطفال أو الصيدلاني." },
      ],
    },
    complements: {
      title: "المكملات الغذائية في تونس: قارن أسعار البارافارماسي",
      h1: "المكملات الغذائية: مقارنة الأسعار",
      description: "فيتامينات ومغنيزيوم وأوميغا 3 وبروبيوتيك من Arkopharma، Forté Pharma وGranions: قارن أسعار المكملات الغذائية لدى {shops} بارافارماسي على الإنترنت في تونس.",
      intro: "قارن أسعار {count} مكمل غذائي، من الفيتامينات والمعادن والمغنيزيوم وأوميغا 3 والبروبيوتيك إلى منتجات الشعر والأظافر، لدى {shops} بارافارماسي تونسية على الإنترنت، من علامات مثل Arkopharma، Forté Pharma وGranions. عند المقارنة، انظر إلى عدد الكبسولات أو الأقراص ومدة الاستعمال، وتحقق من تاريخ انتهاء الصلاحية. المكمل الغذائي لا يعوّض نظاماً غذائياً متنوعاً.",
      faq: [
        { q: "أين أشتري المكملات الغذائية بسعر أقل في تونس؟", a: "يقارن Paramini أسعار المكمل نفسه لدى {shops} بارافارماسي تونسية على الإنترنت. تأكد من تطابق العبوة (عدد الكبسولات والجرعة)، ثم اشترِ من موقع البارافارماسي التي تعرض السعر الأقل." },
        { q: "هل الأسعار محدّثة؟", a: "يجمع Paramini الأسعار آلياً وبانتظام، ويظهر تاريخ آخر تحديث في كل صفحة منتج. والمبلغ الذي تدفعه هو المعروض لدى البارافارماسي على موقعها." },
        { q: "هل يمكنني الطلب مباشرة من Paramini؟", a: "لا، Paramini لا يبيع أي منتج. كل عرض يوجّهك إلى موقع البارافارماسي حيث يتم الطلب والدفع." },
        { q: "كيف أختار مكملاً غذائياً؟", a: "اقرأ التركيبة والجرعة وطريقة الاستعمال، وقارن السعر حسب عدد أيام الاستعمال. واستشر طبيباً أو صيدلانياً قبل تناوله، خاصة أثناء الحمل أو مع علاج قائم أو بالنسبة للأطفال." },
      ],
    },
    maquillage: {
      title: "مكياج البارافارماسي في تونس: قارن الأسعار",
      h1: "المكياج: مقارنة الأسعار",
      description: "كريم الأساس والكونسيلر والماسكارا ومزيلات المكياج من Avène Couvrance، Vichy Dermablend وLa Roche-Posay: قارن الأسعار لدى {shops} بارافارماسي في تونس.",
      intro: "قارن أسعار {count} منتج للمكياج وإزالته، من كريم الأساس وكريمات BB وCC والكونسيلر والبودرة إلى الماسكارا وأحمر الشفاه والماء الميسيلاري، لدى {shops} بارافارماسي تونسية: Avène Couvrance، Vichy Dermablend، La Roche-Posay Toleriane، Eye Care، T.LeClerc وBioderma Sensibio. تأكد أن العرض يخص الدرجة التي تبحث عنها بالضبط (رقمها أو اسمها)، وقارن بين أحجام متساوية.",
      faq: [
        { q: "أين أشتري مكياج البارافارماسي بسعر أقل في تونس؟", a: "يجمع Paramini في كل صفحة أسعار المنتج نفسه لدى {shops} بارافارماسي تونسية على الإنترنت، فترى أيّها يعرض السعر الأقل ثم تطلب من موقعها." },
        { q: "هل الأسعار محدّثة؟", a: "تُجمع الأسعار آلياً وبانتظام، ويظهر تاريخ آخر تحديث في كل صفحة. والسعر النهائي هو المعروض على موقع البارافارماسي عند الشراء." },
        { q: "هل يبيع Paramini المنتجات؟", a: "لا. Paramini موقع مقارنة ولا يبيع شيئاً: تشتري مباشرة من البارافارماسي وفق شروطها في التوصيل والدفع والإرجاع." },
        { q: "كيف أتأكد من طلب الدرجة الصحيحة؟", a: "دوّن اسم الدرجة أو رقمها وتحقق منه في صفحة البارافارماسي قبل الطلب. لا توفّر كل البارافارماسي جميع الدرجات، لذا تأكد من التوفر على موقعها." },
      ],
    },
    homme: {
      title: "منتجات الرجل في تونس: قارن أسعار البارافارماسي",
      h1: "منتجات الرجل: مقارنة الأسعار",
      description: "منتجات الوجه والحلاقة ومزيلات العرق للرجل من Vichy Homme، Nuxe Men، Avène، Uriage وNivea Men: قارن الأسعار لدى {shops} بارافارماسي على الإنترنت في تونس.",
      intro: "قارن أسعار {count} منتج للرجل، من مرطبات الوجه ورغوة وجل الحلاقة ومنتجات ما بعد الحلاقة إلى مزيلات العرق ومنتجات اللحية، لدى {shops} بارافارماسي تونسية على الإنترنت: Vichy Homme، Nuxe Men، Avène، Uriage Homme، La Roche-Posay، Bioderma وNivea Men. اختر حسب نوع بشرتك، خاصة إذا كانت تتهيّج بعد الحلاقة، وقارن الأسعار بين أحجام متساوية.",
      faq: [
        { q: "أين أشتري منتجات العناية بالرجل بسعر أقل في تونس؟", a: "في Paramini، تعرض كل صفحة منتج للرجل الأسعار المسجّلة لدى {shops} بارافارماسي تونسية على الإنترنت. قارن العروض للمرجع نفسه واشترِ من موقع البارافارماسي الأقل سعراً." },
        { q: "من أين تأتي الأسعار؟", a: "تُجمع آلياً وبانتظام من مواقع البارافارماسي، ويظهر تاريخ آخر تحديث في كل صفحة. والسعر النهائي هو دائماً المعروض لدى البارافارماسي." },
        { q: "هل يبيع Paramini المنتجات؟", a: "لا، Paramini لا يبيع أي منتج. يأخذك رابط كل عرض إلى موقع البارافارماسي حيث تُكمل طلبك." },
        { q: "أي منتج أختار لبشرة تتهيّج بعد الحلاقة؟", a: "ابحث عن منتجات مخصصة للبشرة الحساسة أو لما بعد الحلاقة واقرأ وصفها على موقع البارافارماسي. وإذا استمر التهيّج، استشر صيدلانياً أو طبيب جلد." },
      ],
    },
    minceur: {
      title: "منتجات التنحيف في تونس: قارن أسعار البارافارماسي",
      h1: "التنحيف: مقارنة الأسعار",
      description: "جل وكريمات وزيوت التنحيف ومنتجات السيلوليت من Elancyl، Somatoline، Lierac، Nuxe Body وVichy: قارن الأسعار لدى {shops} بارافارماسي على الإنترنت في تونس.",
      intro: "قارن أسعار {count} منتج من قسم التنحيف، من جل وكريمات الجسم والزيوت ومنتجات السيلوليت إلى المكملات وبدائل الوجبات، لدى {shops} بارافارماسي تونسية: Elancyl، Somatoline Cosmetic، Lierac، Nuxe Body، Vichy وForté Pharma. قارن بين أحجام أو مدد استعمال متساوية، وتذكّر أن أي منتج لا يعوّض التغذية المتوازنة والنشاط البدني المنتظم.",
      faq: [
        { q: "أين أشتري منتجات التنحيف بسعر أقل في تونس؟", a: "يقارن Paramini الأسعار العمومية للمنتج نفسه لدى {shops} بارافارماسي تونسية على الإنترنت، فتعرف أيّها يعرض السعر الأقل وتشتري من موقعها." },
        { q: "هل الأسعار محدّثة؟", a: "تُجمع الأسعار آلياً وبانتظام، ويُذكر تاريخ آخر تحديث في كل صفحة. قد تغيّر البارافارماسي أسعارها بين تحديثين، والسعر المعتمد هو المعروض على موقعها." },
        { q: "هل يبيع Paramini المنتجات؟", a: "لا. Paramini لا يبيع شيئاً ولا يستقبل طلبات: تشتري مباشرة من البارافارماسي التي تختارها." },
        { q: "هل ينصح Paramini بمنتج تنحيف معيّن؟", a: "لا. يقارن Paramini الأسعار فقط ولا يقيّم فعالية المنتجات. إذا كان هدفك إنقاص الوزن، استشر طبيباً أو أخصائي تغذية أو صيدلانياً." },
      ],
    },
    "bucco-dentaire": {
      title: "الفم والأسنان في تونس: قارن أسعار البارافارماسي",
      h1: "الفم والأسنان: مقارنة الأسعار",
      description: "معاجين وفرش الأسنان وغسول الفم من Elgydium، Parodontax، Sensodyne، GUM، Oral-B وCuraprox: قارن الأسعار لدى {shops} بارافارماسي على الإنترنت في تونس.",
      intro: "قارن أسعار {count} منتج للعناية بالفم والأسنان، من معاجين الأسنان والفرش اليدوية والكهربائية إلى فرش ما بين الأسنان والخيط وغسول الفم، لدى {shops} بارافارماسي تونسية على الإنترنت: Elgydium، Parodontax، Sensodyne، GUM، Oral-B، Curaprox وInava. بالنسبة للمعاجين وغسول الفم قارن بين أحجام متساوية، وبالنسبة للفرش تحقق من نعومة الشعيرات وعدد القطع في العبوة.",
      faq: [
        { q: "أين أشتري معجون أو فرشاة أسنان بسعر أقل في تونس؟", a: "يعرض Paramini لكل منتج للفم والأسنان الأسعار المسجّلة لدى {shops} بارافارماسي تونسية على الإنترنت. قارن المرجع نفسه والعبوة نفسها، ثم اشترِ من موقع البارافارماسي التي تختارها." },
        { q: "هل الأسعار محدّثة؟", a: "تُجمع الأسعار آلياً وبانتظام، وتُظهر كل صفحة تاريخ آخر تحديث. والسعر النهائي هو المعروض على موقع البارافارماسي عند الطلب." },
        { q: "هل يبيع Paramini المنتجات؟", a: "لا. Paramini موقع لمقارنة الأسعار، أما البيع والتوصيل والدفع فتتولاها البارافارماسي." },
        { q: "أي معجون أختار للأسنان الحساسة؟", a: "تقدّم عدة علامات تشكيلات مخصصة للأسنان الحساسة أو اللثة الضعيفة، فاقرأ الوصف لتتأكد من الاستعمال المقصود. وفي حال الألم أو نزيف اللثة، استشر طبيب أسنان." },
      ],
    },
    parfum: {
      title: "عطور البارافارماسي في تونس: قارن الأسعار",
      h1: "العطور: مقارنة الأسعار",
      description: "ماء التواليت والمياه المعطّرة ورذاذ الجسم من Nuxe، Roger & Gallet، Caudalie وMustela: قارن أسعار العطور لدى {shops} بارافارماسي على الإنترنت في تونس.",
      intro: "قارن أسعار {count} عطر ومنتج معطّر، من ماء التواليت والمياه المنعشة إلى رذاذ الجسم وعلب الهدايا، لدى {shops} بارافارماسي تونسية على الإنترنت، من علامات مثل Nuxe، Roger & Gallet، Caudalie وMustela. قارن دائماً بين أحجام متساوية (30 مل، 50 مل، 100 مل)، وتحقق إن كان العرض لقارورة وحدها أو لعلبة هدايا.",
      faq: [
        { q: "أين أشتري عطور البارافارماسي بسعر أقل في تونس؟", a: "يجمع Paramini أسعار العطر نفسه لدى {shops} بارافارماسي تونسية على الإنترنت. قارن بين أحجام متساوية، ثم اطلب من موقع البارافارماسي التي تعرض السعر الأقل." },
        { q: "هل الأسعار محدّثة؟", a: "تُجمع الأسعار آلياً وبانتظام، ويظهر تاريخ آخر تحديث في كل صفحة. والسعر المعتمد هو المعروض على موقع البارافارماسي." },
        { q: "هل يبيع Paramini المنتجات؟", a: "لا، Paramini لا يبيع شيئاً. تشتري مباشرة من البارافارماسي التي تتولى الطلب والتوصيل والدفع." },
        { q: "لماذا يختلف سعر العطر نفسه من موقع لآخر؟", a: "تحدّد كل بارافارماسي أسعارها وتخفيضاتها، كما أن الحجم والشكل (قارورة، عبوة تعبئة، علبة هدايا) يغيّران السعر. تحقق من هذه التفاصيل قبل المقارنة بين عرضين." },
      ],
    },
    materiel: {
      title: "المعدات الطبية في تونس: قارن أسعار البارافارماسي",
      h1: "المعدات الطبية: مقارنة الأسعار",
      description: "أجهزة قياس الضغط والحرارة والأكسجين وأجهزة الاستنشاق من Omron، Beurer وMicrolife: قارن أسعار المعدات الطبية لدى {shops} بارافارماسي على الإنترنت في تونس.",
      intro: "قارن أسعار {count} منتج من المعدات الطبية وأجهزة المراقبة الذاتية، من أجهزة قياس الضغط وموازين الحرارة وأجهزة قياس الأكسجين إلى أجهزة الاستنشاق والموازين ومضخات الحليب والأحزمة والدعامات، لدى {shops} بارافارماسي تونسية: Omron، Beurer، Microlife وMedela. قبل مقارنة الأسعار، تحقق من الطراز بالضبط ومن وجود ضمان ومن الملحقات المرفقة (سوار، بطاريات، أطراف).",
      faq: [
        { q: "أين أشتري جهاز قياس الضغط أو ميزان الحرارة بسعر أقل في تونس؟", a: "يقارن Paramini لكل جهاز الأسعار المسجّلة لدى {shops} بارافارماسي تونسية على الإنترنت. تأكد أنه الطراز نفسه، ثم اشترِ من موقع البارافارماسي التي تعرض السعر الأقل." },
        { q: "هل الأسعار محدّثة؟", a: "يجمع Paramini الأسعار آلياً وبانتظام، ويظهر تاريخ آخر تحديث في كل صفحة. والسعر النهائي هو المعروض لدى البارافارماسي على موقعها." },
        { q: "هل يبيع Paramini المنتجات؟", a: "لا. Paramini لا يبيع أي جهاز، فالبيع والتوصيل وخدمة ما بعد البيع من مسؤولية البارافارماسي." },
        { q: "بمن أتصل بخصوص ضمان الجهاز؟", a: "يرتبط الضمان وخدمة ما بعد البيع بالبارافارماسي التي باعتك الجهاز وبالشركة المصنّعة، فاطّلع على شروطهما قبل الشراء. ولاختيار جهاز طبي، استشر مختصاً في الصحة." },
      ],
    },
    autres: {
      title: "منتجات بارافارماسي أخرى في تونس: قارن الأسعار",
      h1: "منتجات بارافارماسي أخرى",
      description: "النظافة الحميمة والعناية بالقدمين واليدين والإسعافات الأولية ومنتجات أخرى: قارن الأسعار بالدينار (د.ت) لدى {shops} بارافارماسي على الإنترنت في تونس.",
      intro: "يضم هذا القسم {count} منتج بارافارماسي لا تندرج ضمن الأقسام الأخرى: النظافة الحميمة، والعناية بالقدمين واليدين، والضمادات والإسعافات الأولية، والإكسسوارات والمنتجات الموسمية. تأتي الأسعار من {shops} بارافارماسي تونسية على الإنترنت؛ قارن دائماً المرجع نفسه والحجم نفسه، وتحقق من تاريخ انتهاء الصلاحية على موقع البارافارماسي.",
      faq: [
        { q: "أين أشتري منتجات البارافارماسي بسعر أقل في تونس؟", a: "يجمع Paramini في كل صفحة أسعار المنتج نفسه لدى {shops} بارافارماسي تونسية على الإنترنت، فتعرف أيّها الأقل سعراً وتشتري مباشرة من موقعها." },
        { q: "هل الأسعار محدّثة؟", a: "نعم قدر الإمكان: تُجمع الأسعار آلياً وبانتظام، ويظهر تاريخ آخر تحديث في كل صفحة. والسعر النهائي هو المعروض على موقع البارافارماسي." },
        { q: "هل يبيع Paramini المنتجات؟", a: "لا. Paramini موقع لمقارنة الأسعار ولا يستقبل أي طلب: تشتري من البارافارماسي التي تختارها." },
        { q: "لم أجد منتجاً، ماذا أفعل؟", a: "استعمل البحث بالاسم أو بالعلامة، فقد يكون المنتج مصنّفاً في قسم آخر. وإذا لم يظهر، فذلك يعني أن أياً من البارافارماسي المقارنة لا تعرضه على الإنترنت حالياً أو أنه لم يُسجَّل بعد." },
      ],
    },
  },
};

export const homeSeo: Record<"fr" | "ar", { title: string; description: string; blocks: { h2: string; text: string }[]; faq: Faq[] }> = {
  fr: {
    title: "Paramini : comparateur de prix parapharmacie en Tunisie",
    description: "Comparez les prix des produits de parapharmacie chez {shops} paras en ligne en Tunisie : soins visage, solaires, bébé, cheveux. Repérez où acheter moins cher.",
    blocks: [
      { h2: "Comparer les prix de parapharmacie en Tunisie", text: "Un même soin peut être vendu à des prix différents d'une parapharmacie en ligne à l'autre. Paramini regroupe les prix publics de {shops} paras tunisiennes, comme ParaHealth, Paraexpert, Parapharmacie.tn, Tunisiepara, Mapara, Belybox ou La Para du Lac, pour vous montrer sur une seule page qui affiche le prix le plus bas." },
      { h2: "Comment fonctionne Paramini ?", text: "Les prix sont relevés automatiquement et régulièrement sur les sites des parapharmacies, puis rattachés au bon produit selon la marque, le nom et la contenance. Chaque fiche affiche les offres disponibles et la date du dernier relevé, et un clic vous mène sur le site de la para pour acheter." },
      { h2: "Un comparateur, pas une boutique", text: "Paramini ne vend aucun produit et ne prend pas de commande : vous achetez directement chez la parapharmacie, aux conditions de son site (livraison, paiement, retours). Le prix final est toujours celui affiché par la para au moment de l'achat." },
    ],
    faq: [
      { q: "Qu'est-ce que Paramini ?", a: "Paramini est un comparateur de prix dédié aux parapharmacies tunisiennes en ligne. Pour chaque produit, il affiche les prix relevés chez plusieurs paras afin que vous sachiez où l'acheter moins cher." },
      { q: "Quelles parapharmacies sont comparées ?", a: "Paramini compare {shops} parapharmacies tunisiennes en ligne, dont ParaHealth, Paraexpert, Parapharmacie.tn, Tunisiepara, Mapara, Belybox et La Para du Lac. La liste complète est disponible sur la page des paras." },
      { q: "Les prix sont-ils à jour ?", a: "Les prix sont relevés automatiquement et régulièrement, et la date du dernier relevé est affichée sur chaque fiche produit. Le prix final est celui du site de la parapharmacie au moment de la commande." },
      { q: "Paramini vend-il les produits ?", a: "Non. Paramini ne vend rien : vous cliquez sur l'offre qui vous intéresse et vous achetez directement sur le site de la parapharmacie, qui gère la livraison et le paiement." },
      { q: "Pourquoi un même produit n'a-t-il pas le même prix partout ?", a: "Chaque parapharmacie fixe ses propres prix et promotions, et le prix varie aussi selon la contenance ou le format. Vérifiez toujours la contenance avant de comparer deux offres." },
    ],
  },
  ar: {
    title: "Paramini: مقارنة أسعار البارافارماسي في تونس",
    description: "قارن أسعار منتجات البارافارماسي لدى {shops} بارافارماسي على الإنترنت في تونس: العناية بالوجه، واقي الشمس، منتجات الرضّع والشعر. اعرف أين تشتري بسعر أقل.",
    blocks: [
      { h2: "قارن أسعار البارافارماسي في تونس", text: "قد يُباع المنتج نفسه بأسعار مختلفة من بارافارماسي إلى أخرى على الإنترنت. يجمع Paramini الأسعار العمومية لدى {shops} بارافارماسي تونسية مثل ParaHealth، Paraexpert، Parapharmacie.tn، Tunisiepara، Mapara، Belybox وLa Para du Lac، ليُظهر لك في صفحة واحدة من يعرض السعر الأقل." },
      { h2: "كيف يعمل Paramini؟", text: "تُجمع الأسعار آلياً وبانتظام من مواقع البارافارماسي، ثم تُربط بالمنتج الصحيح حسب العلامة والاسم والحجم. في كل صفحة منتج تجد العروض المتوفرة وتاريخ آخر تحديث، وبنقرة واحدة تنتقل إلى موقع البارافارماسي لإتمام الشراء." },
      { h2: "موقع مقارنة وليس متجراً", text: "لا يبيع Paramini أي منتج ولا يستقبل طلبات: تشتري مباشرة من البارافارماسي وفق شروط موقعها في التوصيل والدفع والإرجاع. والسعر النهائي هو دائماً السعر المعروض لدى البارافارماسي عند الشراء." },
    ],
    faq: [
      { q: "ما هو Paramini؟", a: "Paramini موقع لمقارنة أسعار البارافارماسي التونسية على الإنترنت. يعرض لكل منتج الأسعار المسجّلة لدى عدة بارافارماسي ليساعدك على معرفة أين تشتريه بسعر أقل." },
      { q: "ما هي البارافارماسي التي يقارنها Paramini؟", a: "يقارن Paramini {shops} بارافارماسي تونسية على الإنترنت، من بينها ParaHealth، Paraexpert، Parapharmacie.tn، Tunisiepara، Mapara، Belybox وLa Para du Lac. والقائمة الكاملة متاحة في صفحة البارافارماسي." },
      { q: "هل الأسعار محدّثة؟", a: "تُجمع الأسعار آلياً وبانتظام، ويظهر تاريخ آخر تحديث في كل صفحة منتج. والسعر النهائي هو المعروض على موقع البارافارماسي عند الطلب." },
      { q: "هل يبيع Paramini المنتجات؟", a: "لا. Paramini لا يبيع شيئاً: تنقر على العرض الذي يهمّك وتشتري مباشرة من موقع البارافارماسي التي تتولى التوصيل والدفع." },
      { q: "لماذا لا يكون للمنتج نفسه السعر نفسه في كل مكان؟", a: "تحدّد كل بارافارماسي أسعارها وتخفيضاتها الخاصة، وقد يختلف السعر أيضاً حسب الحجم أو العبوة. تحقق دائماً من الحجم قبل المقارنة بين عرضين." },
    ],
  },
};

export const brandSeo: Record<"fr" | "ar", { title: string; description: string; intro: string }> = {
  fr: {
    title: "Prix {brand} en Tunisie : comparateur parapharmacie",
    description: "Comparez les prix des produits {brand} chez {shops} parapharmacies en Tunisie et repérez où acheter moins cher, produit par produit et format par format.",
    intro: "Retrouvez les produits {brand} référencés sur Paramini, avec les prix relevés chez {shops} parapharmacies tunisiennes en ligne. Comparez les offres pour une même référence en vérifiant la contenance, puis achetez directement sur le site de la para de votre choix. Les prix sont relevés régulièrement et la date du dernier relevé figure sur chaque fiche.",
  },
  ar: {
    title: "أسعار {brand} في تونس: قارن عروض البارافارماسي",
    description: "قارن أسعار منتجات {brand} لدى {shops} بارافارماسي على الإنترنت في تونس، واعرف أين تشتري بسعر أقل حسب المنتج والحجم، مع الأسعار بالدينار (د.ت).",
    intro: "اعثر على منتجات {brand} المتوفرة على Paramini مع الأسعار المسجّلة لدى {shops} بارافارماسي تونسية على الإنترنت. قارن العروض للمرجع نفسه مع الانتباه إلى الحجم، ثم اشترِ مباشرة من موقع البارافارماسي التي تناسبك. تُجمع الأسعار بانتظام ويظهر تاريخ آخر تحديث في كل صفحة منتج.",
  },
};
