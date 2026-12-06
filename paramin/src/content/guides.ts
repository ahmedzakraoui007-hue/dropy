type Text = { name: string; intro: string; tips: string[] };
export type Guide = { slug: string; cat: string; match: RegExp; exclude?: RegExp; fr: Text; ar: Text };

export const GUIDES: Guide[] = [
  {
    slug: "creme-solaire-visage",
    cat: "solaire",
    match: /\b(visage|face|fluide|teinte|matifiant|invisible|anthelios|photoderm|fusion)\b/,
    exclude: /\b(corps|body|enfant|kid|kids|bebe|baby)\b/,
    fr: {
      name: "crème solaire visage",
      intro: "Le soleil tunisien demande une protection quotidienne du visage, pas seulement en été. Les écrans visage existent en fluide, en crème ou en version teintée, et leur prix change beaucoup d'une parapharmacie à l'autre pour exactement le même produit.",
      tips: ["Pour une exposition forte ou une peau claire, visez un SPF 50+.", "Peau grasse ou à imperfections : préférez un fluide ou une texture matifiante.", "Comparez le prix au millilitre : les formats 50 ml et 40 ml se ressemblent, mais pas leur prix."],
    },
    ar: {
      name: "كريم واقي الشمس للوجه",
      intro: "شمس تونس تحتاج حماية للوجه كل يوم، موش كان في الصيف. واقي الوجه موجود فلويد ولا كريم ولا ملوّن، وسومو يتبدّل برشا من بارا لبارا على نفس المنتج بالضبط.",
      tips: ["للتعرض القوي ولا البشرة الفاتحة، اختار SPF 50+.", "البشرة الدهنية ولا اللي فيها حبوب: اختار فلويد ولا تركيبة مات.", "قارن السوم حسب الميليلتر: 50 مل و 40 مل يتشابهو أما سومهم لا."],
    },
  },
  {
    slug: "creme-solaire-enfant",
    cat: "solaire",
    match: /\b(enfant|enfants|kid|kids|bebe|pediatr\w*|baby|junior)\b/,
    fr: {
      name: "crème solaire enfant et bébé",
      intro: "La peau des enfants est plus fragile au soleil : les marques proposent des écrans spécifiques, souvent très haute protection et testés sous contrôle pédiatrique. Voici où les trouver au meilleur prix en Tunisie.",
      tips: ["Choisissez une très haute protection (SPF 50+) et renouvelez l'application après la baignade.", "Les sprays sont pratiques pour les enfants qui bougent ; les laits couvrent mieux.", "Avant 6 mois, demandez conseil à votre pharmacien ou à votre médecin."],
    },
    ar: {
      name: "واقي الشمس للأطفال والرضّع",
      intro: "بشرة الصغار أضعف قدام الشمس: الماركات تعمل واقيات خاصة بيهم، غالباً حماية عالية برشا ومجرّبة تحت مراقبة أطباء الأطفال. هاذي وين تلقاهم بأرخص سوم في تونس.",
      tips: ["اختار حماية عالية برشا (SPF 50+) وعاود حطّو بعد البحر.", "السبراي ساهل للصغار اللي يتحرّكو؛ الحليب يغطّي خير.", "قبل 6 أشهر، اسأل الصيدلي ولا الطبيب."],
    },
  },
  {
    slug: "spray-solaire-corps",
    cat: "solaire",
    match: /\b(spray|lait|huile|brume)\b/,
    exclude: /\b(visage|face|enfant|enfants|kid|kids|bebe|baby|apres|eau thermale)\b/,
    fr: {
      name: "spray et lait solaire corps",
      intro: "Pour la plage et la piscine, un spray ou un lait solaire corps en grand format revient bien moins cher. Les écarts de prix entre parapharmacies sont importants sur ces formats de 150 à 400 ml.",
      tips: ["Un grand format (200 ml et plus) est plus économique pour toute la famille.", "Appliquez généreusement et renouvelez toutes les deux heures.", "Les huiles solaires protègent souvent moins : vérifiez le SPF."],
    },
    ar: {
      name: "سبراي وحليب واقي الشمس للبدن",
      intro: "للبحر والبيسين، سبراي ولا حليب واقي للبدن في حجم كبير يرجع أرخص برشا. الفرق في السوم بين البارات كبير على الأحجام هاذي من 150 حتى 400 مل.",
      tips: ["الحجم الكبير (200 مل وأكثر) أوفر للعايلة الكل.", "حطّ كمية كافية وعاود كل ساعتين.", "زيوت الشمس غالباً تحمي أقل: ثبّت في SPF."],
    },
  },
  {
    slug: "serum-vitamine-c",
    cat: "visage",
    match: /\b(vitamine c|vitamin c|vit c|c10|c12|c15|c20|flavo c|pure c)\b/,
    fr: {
      name: "sérum vitamine C",
      intro: "Le sérum à la vitamine C est l'un des soins visage les plus recherchés pour l'éclat du teint. Les grandes marques dermo-cosmétiques en proposent toutes un, avec des concentrations et des prix très différents.",
      tips: ["La concentration (10 %, 15 %, 20 %) figure souvent dans le nom : comparez à concentration égale.", "La vitamine C s'oxyde : un petit flacon fini rapidement vaut mieux qu'un grand.", "Associez-le à une protection solaire le matin."],
    },
    ar: {
      name: "سيروم فيتامين C",
      intro: "سيروم فيتامين C من أكثر سوانات الوجه اللي يلوّجو عليها للإشراقة. الماركات الكبيرة الكل عندها واحد، بتركيزات وأسوام مختلفة برشا.",
      tips: ["التركيز (10 %، 15 %، 20 %) غالباً مكتوب في الاسم: قارن بنفس التركيز.", "فيتامين C يتأكسد: قارورة صغيرة تكمّلها بالفيسع خير من كبيرة.", "استعملو مع واقي الشمس في الصباح."],
    },
  },
  {
    slug: "acide-hyaluronique",
    cat: "visage",
    match: /\bhyaluron\w*/,
    fr: {
      name: "soin à l'acide hyaluronique",
      intro: "L'acide hyaluronique est l'actif star de l'hydratation : sérums, crèmes et masques en contiennent. Comparez ici les prix des soins les plus vendus dans les parapharmacies tunisiennes en ligne.",
      tips: ["Le sérum s'applique avant la crème, sur peau propre.", "Il convient à tous les types de peau, y compris grasses.", "Méfiez-vous des écarts de contenance entre deux offres qui semblent identiques."],
    },
    ar: {
      name: "سوان بحمض الهيالورونيك",
      intro: "حمض الهيالورونيك هو نجم الترطيب: موجود في السيرومات والكريمات والماسكات. قارن هنا أسوام السوانات الأكثر مبيعاً في البارات التونسية على الإنترنت.",
      tips: ["السيروم يتحط قبل الكريم، على بشرة نظيفة.", "يصلح لكل أنواع البشرة، حتى الدهنية.", "ردّ بالك من الفرق في الحجم بين عرضين يظهرو كيف كيف."],
    },
  },
  {
    slug: "soin-anti-acne",
    cat: "visage",
    match: /\b(acne|imperfection|imperfections|effaclar|cleanance|sebium|normaderm|keracnyl|sebiaclear|biretix|acnefid)\b/,
    exclude: /\b(nettoyant|moussant|mousse|micellaire|lavant)\b/,
    fr: {
      name: "soin anti-acné et anti-imperfections",
      intro: "Effaclar, Cleanance, Sébium, Normaderm, Keracnyl… les soins anti-imperfections sont parmi les produits les plus comparés en Tunisie. Le même tube peut coûter plusieurs dinars de plus selon la parapharmacie.",
      tips: ["Un soin anti-imperfections s'utilise en complément d'un nettoyant doux.", "Les soins exfoliants peuvent irriter au début : commencez un jour sur deux.", "En cas d'acné marquée, demandez l'avis d'un dermatologue."],
    },
    ar: {
      name: "سوان ضد الحبوب والشوائب",
      intro: "Effaclar، Cleanance، Sébium، Normaderm، Keracnyl… سوانات الحبوب من أكثر المنتجات المقارنة في تونس. نفس التيوب ينجم يكون أغلى بكم دينار حسب البارا.",
      tips: ["سوان الحبوب يتستعمل مع منظّف خفيف.", "السوانات المقشّرة تنجم تحرق في الأول: ابدا نهار إيه نهار لا.", "كان الحبوب برشا، اسأل طبيب جلد."],
    },
  },
  {
    slug: "gel-nettoyant-visage",
    cat: "visage",
    match: /\b(nettoyant|moussant|mousse|lavant)\b/,
    exclude: /\b(micellaire)\b/,
    fr: {
      name: "gel nettoyant visage",
      intro: "Gel moussant, mousse ou crème lavante : le nettoyant visage est le premier geste de la routine, et un produit qu'on rachète souvent. Autant le payer au bon prix.",
      tips: ["Peau grasse : un gel purifiant ; peau sèche ou sensible : une crème lavante surgras.", "Les formats 400 ml sont souvent les plus économiques au litre.", "Rincez à l'eau tiède, sans frotter."],
    },
    ar: {
      name: "جال منظف للوجه",
      intro: "جال مرغي، موس ولا كريم غسيل: المنظّف أول خطوة في الروتين، ومنتج تعاود تشريه ديما. خير تخلّصو بالسوم الصحيح.",
      tips: ["البشرة الدهنية: جال منقّي؛ البشرة الجافة ولا الحساسة: كريم غسيل.", "حجم 400 مل غالباً هو الأوفر.", "اشطف بماء دافي، بلا ما تفرك."],
    },
  },
  {
    slug: "eau-micellaire",
    cat: "visage",
    match: /\bmicellaire\b/,
    fr: {
      name: "eau micellaire",
      intro: "Démaquillante et nettoyante sans rinçage, l'eau micellaire est un incontournable. Bioderma, La Roche-Posay, Avène, SVR, Uriage : comparez les prix des grands formats dans toutes les parapharmacies.",
      tips: ["Choisissez la version adaptée à votre peau (sensible, grasse, sèche).", "Les flacons de 500 ml ou les lots de deux reviennent moins cher au litre.", "Passez le coton sans frotter, surtout sur les yeux."],
    },
    ar: {
      name: "ماء ميسيلار",
      intro: "مزيل ماكياج ومنظّف بلا شطف، الماء الميسيلار ما ينجمش تستغنى عليه. Bioderma، La Roche-Posay، Avène، SVR، Uriage: قارن أسوام الأحجام الكبيرة في البارات الكل.",
      tips: ["اختار النوع المناسب لبشرتك (حساسة، دهنية، جافة).", "قوارير 500 مل ولا الزوز مع بعض يرجعو أرخص.", "عدّي القطنة بلا ما تفرك، خاصة على العينين."],
    },
  },
  {
    slug: "creme-hydratante-visage",
    cat: "visage",
    match: /\bhydrat\w*/,
    exclude: /\b(serum|nettoyant|micellaire|masque|contour|levres)\b/,
    fr: {
      name: "crème hydratante visage",
      intro: "Riche pour les peaux sèches, légère pour les peaux mixtes : la crème hydratante est le soin de base. Retrouvez les références les plus vendues et la parapharmacie la moins chère pour chacune.",
      tips: ["Peau sèche : texture riche ; peau mixte à grasse : gel-crème ou fluide.", "Appliquez matin et soir sur peau propre.", "Comparez à contenance égale : 40 ml et 50 ml ne coûtent pas la même chose."],
    },
    ar: {
      name: "كريم مرطب للوجه",
      intro: "غني للبشرة الجافة، خفيف للبشرة المختلطة: الكريم المرطّب هو السوان الأساسي. لقى المراجع الأكثر مبيعاً وأرخص بارا لكل وحدة.",
      tips: ["البشرة الجافة: تركيبة غنية؛ المختلطة ولا الدهنية: جال كريم ولا فلويد.", "حطّو الصباح والعشية على بشرة نظيفة.", "قارن بنفس الحجم: 40 مل و 50 مل موش نفس السوم."],
    },
  },
  {
    slug: "creme-anti-taches",
    cat: "visage",
    match: /\b(tache|taches|pigment\w*|depigment\w*|melascience|mela b3|eclaircissant)\b/,
    exclude: /\b(micellaire|nettoyant|moussant)\b/,
    fr: {
      name: "crème anti-taches",
      intro: "Les taches pigmentaires sont une préoccupation fréquente sous le soleil tunisien. Sérums et crèmes dépigmentants sont souvent chers : comparer avant d'acheter peut faire économiser plusieurs dizaines de dinars.",
      tips: ["Un soin anti-taches ne donne de résultat qu'avec une protection solaire quotidienne.", "Les résultats demandent plusieurs semaines d'utilisation régulière.", "Testez sur une petite zone si votre peau est sensible."],
    },
    ar: {
      name: "كريم ضد البقع",
      intro: "البقع الصبغية مشكلة برشا ناس تحت شمس تونس. السيرومات والكريمات المفتّحة غالباً غالية: المقارنة قبل الشراء تنجم توفّرلك عشرات الدنانير.",
      tips: ["سوان البقع ما يعطي نتيجة كان مع واقي شمس كل يوم.", "النتيجة تحتاج برشا جمعات استعمال منتظم.", "جرّب على بلاصة صغيرة كان بشرتك حساسة."],
    },
  },
  {
    slug: "creme-anti-rides",
    cat: "visage",
    match: /\b(ride|rides|anti age|antiage|anti ageing|retinol|lift|redensifiant|liftactiv)\b/,
    fr: {
      name: "crème et sérum anti-rides",
      intro: "Rétinol, peptides, acide hyaluronique : les soins anti-âge sont parmi les plus chers en parapharmacie. Les écarts de prix entre sites dépassent souvent 20 % pour le même produit.",
      tips: ["Le rétinol s'utilise le soir et demande une protection solaire le jour.", "Commencez par une faible concentration si vous n'en avez jamais utilisé.", "Un sérum se superpose à la crème habituelle, il ne la remplace pas."],
    },
    ar: {
      name: "كريم وسيروم ضد التجاعيد",
      intro: "الريتينول، البيبتيدات، حمض الهيالورونيك: سوانات ضد الشيخوخة من أغلى المنتجات في البارا. الفرق في السوم بين المواقع ساعات يفوت 20 % على نفس المنتج.",
      tips: ["الريتينول يتستعمل في الليل ويحتاج واقي شمس في النهار.", "ابدا بتركيز ضعيف كان عمرك ما استعملتو.", "السيروم يتحط مع الكريم العادي، موش في بلاصتو."],
    },
  },
  {
    slug: "contour-des-yeux",
    cat: "visage",
    match: /\b(yeux|contour|cernes|poches|eye)\b/,
    fr: {
      name: "soin contour des yeux",
      intro: "Cernes, poches, ridules : le contour des yeux a ses propres soins, en petits formats de 15 ml. Leur prix au millilitre est élevé, d'où l'intérêt de comparer.",
      tips: ["Une petite quantité suffit : un tube de 15 ml dure plusieurs mois.", "Appliquez en tapotant, du coin interne vers l'extérieur.", "Les embouts rafraîchissants aident contre les poches du matin."],
    },
    ar: {
      name: "سوان دوران العين",
      intro: "الهالات، الانتفاخ، التجاعيد الصغيرة: دوران العين عندو سواناتو الخاصة، في أحجام صغيرة 15 مل. سومهم حسب الميليلتر عالي، لهذا المقارنة مهمة.",
      tips: ["شوية صغيرة تكفي: تيوب 15 مل يكمّل برشا أشهر.", "حطّو بالتنقير، من الداخل للخارج.", "الرؤوس الباردة تعاون ضد انتفاخ الصباح."],
    },
  },
  {
    slug: "shampoing-antichute",
    cat: "cheveux",
    match: /\bchute\b/,
    fr: {
      name: "shampoing et soin antichute",
      intro: "Shampoings, lotions et ampoules antichute : une routine complète coûte vite cher. Voici les produits antichute les plus vendus et leur meilleur prix dans les parapharmacies tunisiennes en ligne.",
      tips: ["Une chute importante ou soudaine mérite l'avis d'un médecin.", "Les lotions et ampoules demandent une utilisation régulière sur plusieurs semaines.", "Le shampoing seul aide surtout à préparer le cuir chevelu."],
    },
    ar: {
      name: "شامبو وسوان ضد تساقط الشعر",
      intro: "شامبوات، لوسيونات وأمبولات ضد التساقط: روتين كامل يغلى بالفيسع. هاذي المنتجات الأكثر مبيعاً وأرخص سوم ليهم في البارات التونسية على الإنترنت.",
      tips: ["التساقط القوي ولا المفاجئ يستاهل رأي طبيب.", "اللوسيونات والأمبولات تحتاج استعمال منتظم برشا جمعات.", "الشامبو وحدو يعاون خاصة باش يحضّر فروة الراس."],
    },
  },
  {
    slug: "shampoing-antipelliculaire",
    cat: "cheveux",
    match: /\b(pellicul\w*|antipellicul\w*|dandruff|squame\w*)\b/,
    fr: {
      name: "shampoing antipelliculaire",
      intro: "Kélual, Node DS, Dercos, Novophane DS… les shampoings antipelliculaires de parapharmacie sont efficaces mais leur prix varie beaucoup. Comparez avant de racheter votre flacon.",
      tips: ["Laissez poser le shampoing deux à trois minutes avant de rincer.", "Alternez avec un shampoing doux une fois les pellicules calmées.", "Pellicules grasses ou sèches : choisissez la formule adaptée."],
    },
    ar: {
      name: "شامبو ضد القشرة",
      intro: "Kélual، Node DS، Dercos، Novophane DS… شامبوات القشرة متاع البارا فعّالة أما سومهم يتبدّل برشا. قارن قبل ما تعاود تشري القارورة.",
      tips: ["خلّي الشامبو دقيقتين ولا ثلاثة قبل ما تشطف.", "بدّل مع شامبو خفيف كيف القشرة تهدا.", "قشرة دهنية ولا جافة: اختار التركيبة المناسبة."],
    },
  },
  {
    slug: "complement-cheveux-ongles",
    cat: "complements",
    match: /\b(cheveux|ongles|capillaire|hair|forcapil|pilfood|biotine)\b/,
    fr: {
      name: "complément alimentaire cheveux et ongles",
      intro: "Forcapil, Novophane, Pilfood et les gummies cheveux sont très demandés. Une cure dure souvent trois mois : le prix de la boîte compte, et il varie d'une parapharmacie à l'autre.",
      tips: ["Comparez le prix par jour de cure, pas seulement le prix de la boîte.", "Une cure se suit en général sur trois mois.", "Demandez conseil à votre pharmacien si vous prenez d'autres compléments."],
    },
    ar: {
      name: "مكمّل غذائي للشعر والأظافر",
      intro: "Forcapil، Novophane، Pilfood والغوميز متاع الشعر عليهم طلب كبير. الكور غالباً ثلاثة أشهر: سوم العلبة مهم، ويتبدّل من بارا لبارا.",
      tips: ["قارن السوم حسب نهار الكور، موش كان سوم العلبة.", "الكور عادة يدوم ثلاثة أشهر.", "اسأل الصيدلي كان تاخو مكمّلات أخرى."],
    },
  },
  {
    slug: "magnesium",
    cat: "complements",
    match: /\b(magnesium|mag 2|magne)\b/,
    fr: {
      name: "magnésium",
      intro: "Fatigue, stress, crampes : le magnésium est l'un des compléments les plus achetés. Comprimés, gélules ou ampoules, comparez les prix des marques disponibles en Tunisie.",
      tips: ["Regardez la quantité de magnésium par prise, pas seulement le nombre de comprimés.", "Le bisglycinate et le citrate sont souvent mieux tolérés.", "Demandez conseil en cas de traitement ou de problème rénal."],
    },
    ar: {
      name: "مغنيزيوم",
      intro: "التعب، الستراس، التشنجات: المغنيزيوم من أكثر المكمّلات اللي تتشرى. حبوب، جيلولات ولا أمبولات، قارن أسوام الماركات الموجودة في تونس.",
      tips: ["شوف كمية المغنيزيوم في كل دوزة، موش كان عدد الحبوب.", "البيسغليسينات والسيترات غالباً يتحمّلو خير.", "اسأل كان عندك دواء ولا مشكلة في الكلاوي."],
    },
  },
  {
    slug: "vitamine-d",
    cat: "complements",
    match: /\b(vitamine d|vitamin d|vit d|d3)\b/,
    fr: {
      name: "vitamine D",
      intro: "Même au soleil, beaucoup de Tunisiens manquent de vitamine D. Gouttes, ampoules ou comprimés : voici les produits disponibles en parapharmacie et leur meilleur prix.",
      tips: ["La dose dépend de votre taux : un dosage sanguin et l'avis d'un médecin aident à choisir.", "Les gouttes conviennent bien aux enfants.", "La vitamine D3 associée à la K2 est très répandue."],
    },
    ar: {
      name: "فيتامين D",
      intro: "حتى مع الشمس، برشا توانسة ناقصهم فيتامين D. قطرات، أمبولات ولا حبوب: هاذي المنتجات الموجودة في البارا وأرخص سوم ليهم.",
      tips: ["الدوزة حسب النسبة متاعك: تحليل دم ورأي طبيب يعاونوك تختار.", "القطرات تصلح للصغار.", "فيتامين D3 مع K2 منتشر برشا."],
    },
  },
  {
    slug: "creme-change-bebe",
    cat: "bebe-maman",
    match: /\b(change|erytheme|fesses|siege|pate a l eau|bepanthen)\b/,
    fr: {
      name: "crème pour le change de bébé",
      intro: "Crème de change, pâte à l'eau, baume réparateur : un produit indispensable qu'on rachète souvent. Mustela, Uriage, Avène, Bepanthen… comparez avant d'acheter.",
      tips: ["Appliquez une couche fine à chaque change, sur peau bien sèche.", "En cas de rougeurs persistantes, consultez votre pédiatre.", "Les grands tubes de 100 ml reviennent moins cher."],
    },
    ar: {
      name: "كريم الحفّاظات للرضيع",
      intro: "كريم الحفّاظات، pâte à l'eau، بلسم مرمّم: منتج ضروري تعاود تشريه ديما. Mustela، Uriage، Avène، Bepanthen… قارن قبل ما تشري.",
      tips: ["حطّ طبقة خفيفة في كل تبديل، على بشرة ناشفة مليح.", "كان الحمورية تقعد، اسأل طبيب الأطفال.", "التيوبات الكبار 100 مل يرجعو أرخص."],
    },
  },
  {
    slug: "biberon",
    cat: "bebe-maman",
    match: /\bbiberons?\b/,
    exclude: /\b(nettoyant|goupillon|sterilis\w*|chauffe|egouttoir|liquide)\b/,
    fr: {
      name: "biberon",
      intro: "NUK, Chicco, Philips Avent, Tommee Tippee, Dr. Brown's : les biberons de marque se trouvent dans presque toutes les parapharmacies, à des prix très variables selon le modèle et la contenance.",
      tips: ["Choisissez la tétine selon l'âge et le débit adapté à bébé.", "Les modèles anti-coliques ont une valve qui limite l'air avalé.", "Verre ou plastique sans BPA : les deux se trouvent au même prix chez certains sites."],
    },
    ar: {
      name: "بيبرون",
      intro: "NUK، Chicco، Philips Avent، Tommee Tippee، Dr. Brown's: البيبرونات متاع الماركات موجودة تقريباً في البارات الكل، بأسوام تتبدّل برشا حسب الموديل والحجم.",
      tips: ["اختار اللهاية حسب العمر والسيلان المناسب للصغير.", "الموديلات ضد المغص فيها صمام ينقّص الهواء.", "بلّور ولا بلاستيك بلا BPA: الزوز تلقاهم بنفس السوم في بعض المواقع."],
    },
  },
  {
    slug: "deodorant",
    cat: "corps",
    match: /\b(deodorant|deo|anti transpirant|antitranspirant)\b/,
    fr: {
      name: "déodorant de parapharmacie",
      intro: "Anti-transpirants pour transpiration forte, déodorants pour peaux sensibles, sans sels d'aluminium : les déodorants de parapharmacie sont nombreux et leurs prix varient du simple au double.",
      tips: ["Transpiration forte : un anti-transpirant appliqué le soir est plus efficace.", "Peau sensible ou après épilation : choisissez une formule sans alcool.", "Le roll-on dure souvent plus longtemps que le spray."],
    },
    ar: {
      name: "ديودوران البارا",
      intro: "مضاد التعرّق للعرق القوي، ديودوران للبشرة الحساسة، بلا أملاح الألومنيوم: ديودورانات البارا برشا وأسوامهم تتبدّل من سوم لضعفو.",
      tips: ["العرق القوي: مضاد التعرّق في الليل أنجع.", "البشرة الحساسة ولا بعد الحجامة: اختار تركيبة بلا كحول.", "الرول أون غالباً يدوم أكثر من السبراي."],
    },
  },
  {
    slug: "creme-mains",
    cat: "corps",
    match: /\bmains?\b/,
    fr: {
      name: "crème pour les mains",
      intro: "Mains sèches, abîmées ou gercées : les crèmes mains réparatrices de parapharmacie sont efficaces et peu chères, mais l'écart de prix entre sites reste réel.",
      tips: ["Appliquez après chaque lavage, surtout en hiver.", "Mains très abîmées : une couche épaisse le soir, sous des gants en coton.", "Un tube de 100 ml revient souvent moins cher au millilitre."],
    },
    ar: {
      name: "كريم اليدين",
      intro: "يدين ناشفين، مدمّرين ولا مشقّقين: كريمات اليدين متاع البارا فعّالة وموش غالية، أما الفرق في السوم بين المواقع موجود.",
      tips: ["حطّو بعد كل غسيل، خاصة في الشتاء.", "اليدين المدمّرين برشا: طبقة غليظة في الليل تحت قفازات قطن.", "تيوب 100 مل غالباً أرخص حسب الميليلتر."],
    },
  },
  {
    slug: "baume-levres",
    cat: "visage",
    match: /\b(levre|levres|lip|lips)\b/,
    fr: {
      name: "baume à lèvres",
      intro: "Stick, baume réparateur ou soin cicatrisant : les soins lèvres de parapharmacie protègent du froid et du soleil. Petit prix, mais l'écart entre parapharmacies peut doubler.",
      tips: ["En été, choisissez un stick avec SPF.", "Lèvres très abîmées : un baume réparateur type Cicaplast ou Cicalfate.", "Évitez de lécher vos lèvres, cela les dessèche davantage."],
    },
    ar: {
      name: "بلسم الشفايف",
      intro: "ستيك، بلسم مرمّم ولا سوان يرمّم: سوانات الشفايف متاع البارا تحمي من البرد والشمس. سوم صغير، أما الفرق بين البارات ينجم يتضاعف.",
      tips: ["في الصيف، اختار ستيك فيه SPF.", "الشفايف المدمّرة برشا: بلسم مرمّم كيف Cicaplast ولا Cicalfate.", "ما تلحسش شفايفك، يزيدو ينشفو."],
    },
  },
  {
    slug: "dentifrice",
    cat: "bucco-dentaire",
    match: /\bdentifrices?\b/,
    fr: {
      name: "dentifrice de parapharmacie",
      intro: "Dents sensibles, gencives fragiles, blancheur : les dentifrices de parapharmacie (Elgydium, GUM, Sensodyne, Parodontax…) ciblent un besoin précis. Comparez leur prix ici.",
      tips: ["Dents sensibles : un dentifrice spécifique, à utiliser plusieurs semaines.", "Les dentifrices blancheur s'utilisent en alternance, pas tous les jours.", "Gencives qui saignent : demandez l'avis de votre dentiste."],
    },
    ar: {
      name: "معجون أسنان البارا",
      intro: "سنين حساسة، لثة ضعيفة، تبييض: معاجين البارا (Elgydium، GUM، Sensodyne، Parodontax…) تستهدف حاجة محدّدة. قارن أسوامهم هنا.",
      tips: ["السنين الحساسة: معجون خاص، يتستعمل برشا جمعات.", "معاجين التبييض تتستعمل بالتداول، موش كل يوم.", "اللثة اللي تنزف: اسأل طبيب الأسنان."],
    },
  },
  {
    slug: "tensiometre",
    cat: "materiel",
    match: /\btensiometres?\b/,
    fr: {
      name: "tensiomètre",
      intro: "Au bras ou au poignet, le tensiomètre électronique permet de suivre sa tension à la maison. Beurer, Omron, Rossmax… les prix varient fortement d'une parapharmacie à l'autre.",
      tips: ["Les modèles au bras sont généralement plus précis que ceux au poignet.", "Vérifiez la taille du brassard selon votre tour de bras.", "Mesurez au calme, assis, à la même heure chaque jour."],
    },
    ar: {
      name: "جهاز قيس الضغط",
      intro: "في الذراع ولا في المعصم، جهاز قيس الضغط الإلكتروني يخلّيك تتابع ضغطك في الدار. Beurer، Omron، Rossmax… الأسوام تتبدّل برشا من بارا لبارا.",
      tips: ["موديلات الذراع عادة أدق من المعصم.", "ثبّت في قياس الحزام حسب دوران ذراعك.", "قيس وإنت مرتاح، قاعد، في نفس الوقت كل يوم."],
    },
  },
];

export const getGuide = (slug: string) => GUIDES.find((g) => g.slug === slug);

const normTitle = (s: string) => ` ${s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()} `;

export const guidesForProduct = (p: { title: string; category: string }) => GUIDES.filter((g) => g.cat === p.category && g.match.test(normTitle(p.title)) && !(g.exclude && g.exclude.test(normTitle(p.title))));
export const guidesForCategory = (cat: string) => GUIDES.filter((g) => g.cat === cat);
