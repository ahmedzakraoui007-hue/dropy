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
      intro: "سيروم فيتامين C من أكثر مستحضرات العناية بالوجه المطلوبة للإشراقة. الماركات الكبيرة الكل عندها واحد، بتركيزات وأسوام مختلفة برشا.",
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
      name: "عناية بحمض الهيالورونيك",
      intro: "حمض الهيالورونيك هو نجم الترطيب: موجود في السيرومات والكريمات والماسكات. قارن هنا أسوام مستحضرات العناية الأكثر مبيعاً في البارات التونسية على الإنترنت.",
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
      name: "عناية ضد الحبوب والشوائب",
      intro: "Effaclar، Cleanance، Sébium، Normaderm، Keracnyl… مستحضرات الحبوب من أكثر المنتجات المقارنة في تونس. نفس التيوب ينجم يكون أغلى بكم دينار حسب البارا.",
      tips: ["مستحضر الحبوب يتستعمل مع منظّف خفيف.", "المستحضرات المقشّرة تنجم تهيّج البشرة في الأول: ابدا نهار إيه نهار لا.", "كان الحبوب برشا، اسأل طبيب جلد."],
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
      intro: "كريم الحفّاظات، معجون الماء، بلسم مرمّم: منتج ضروري تعاود تشريه ديما. Mustela، Uriage، Avène، Bepanthen… قارن قبل ما تشري.",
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
      tips: ["العرق القوي: مضاد التعرّق في الليل أنجع.", "البشرة الحساسة ولا بعد إزالة الشعر: اختار تركيبة بلا كحول.", "الرول أون غالباً يدوم أكثر من السبراي."],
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
  {
    slug: "serum-niacinamide",
    cat: "visage",
    match: /\b(niacinamide|niacinamid|b3)\b/,
    fr: {
      name: "sérum niacinamide",
      intro: "La niacinamide (vitamine B3) est devenue l'un des actifs les plus recherchés pour les pores dilatés, les imperfections et le teint irrégulier. On la trouve en sérum, en crème ou en ampoule chez la plupart des marques de parapharmacie, à des prix très variables.",
      tips: ["Comparez à concentration égale : 5 % et 10 % ne se valent pas.", "La niacinamide se combine bien avec l'acide hyaluronique et une protection solaire le matin.", "En cas de peau très réactive, commencez un jour sur deux."],
    },
    ar: {
      name: "سيروم النياسيناميد",
      intro: "النياسيناميد (فيتامين B3) ولّى من أكثر المكونات المطلوبة للمسام الواسعة، الحبوب واللون غير المتساوي. تلقاه سيروم، كريم ولا أمبول عند أغلب ماركات البارا، وسومو يتبدّل برشا.",
      tips: ["قارن بنفس التركيز: 5 % و 10 % موش كيف كيف.", "النياسيناميد يمشي مليح مع حمض الهيالورونيك وواقي الشمس في الصباح.", "كان بشرتك حساسة برشا، ابدا نهار إيه ونهار لا."],
    },
  },
  {
    slug: "serum-retinol",
    cat: "visage",
    match: /\b(retinol|retinal|retinoides?|retinaldehyde)\b/,
    fr: {
      name: "sérum et crème au rétinol",
      intro: "Le rétinol est l'actif de référence des soins anti-âge et anti-imperfections. Les marques dermo-cosmétiques le proposent à différentes concentrations, souvent en soin de nuit. Voici où l'acheter au meilleur prix en Tunisie.",
      tips: ["Le rétinol s'utilise le soir, avec une protection solaire SPF 30 ou plus le lendemain.", "Commencez par une faible concentration, deux ou trois soirs par semaine.", "Déconseillé pendant la grossesse et l'allaitement : demandez l'avis de votre pharmacien."],
    },
    ar: {
      name: "سيروم وكريم الريتينول",
      intro: "الريتينول هو المكوّن المرجعي ضد التجاعيد والحبوب. الماركات تعملو بتركيزات مختلفة، غالباً كريم ليل. هاذي وين تشريه بأرخص سوم في تونس.",
      tips: ["الريتينول يتحط في الليل، وفي الغد حطّ واقي شمس SPF 30 ولا أكثر.", "ابدا بتركيز خفيف، زوز ولا ثلاثة ليالي في الجمعة.", "ما يُنصحش بيه وقت الحمل والرضاعة: اسأل الصيدلي."],
    },
  },
  {
    slug: "acide-salicylique",
    cat: "visage",
    match: /\b(salicylique|salicylic|bha)\b/,
    fr: {
      name: "soin à l'acide salicylique",
      intro: "L'acide salicylique (BHA) désincruste les pores et aide contre les points noirs et les imperfections. On le retrouve dans des gels nettoyants, des lotions et des sérums de grandes marques de parapharmacie.",
      tips: ["Commencez par un produit par jour pour éviter d'assécher la peau.", "Hydratez bien et protégez-vous du soleil pendant l'utilisation.", "En cas d'acné sévère, consultez un dermatologue."],
    },
    ar: {
      name: "منتجات بحمض الساليسيليك",
      intro: "حمض الساليسيليك (BHA) ينظّف المسام ويعاون ضد النقاط السوداء والحبوب. تلقاه في جال غسول، لوسيون وسيروم عند ماركات البارا الكبار.",
      tips: ["ابدا بمنتج واحد في النهار باش ما تنشفش بشرتك.", "رطّب مليح واحمي روحك من الشمس وقت الاستعمال.", "كان الحبوب قوية، شوف طبيب جلد."],
    },
  },
  {
    slug: "creme-reparatrice",
    cat: "visage",
    match: /\b(cicaplast|cicalfate|cicabio|cicactiv|bariederm|cicapair|reparatrice|reparateur|cica)\b/,
    fr: {
      name: "crème réparatrice (Cicaplast, Cicalfate…)",
      intro: "Les crèmes réparatrices apaisent les peaux irritées, sèches ou abîmées. Cicaplast, Cicalfate, Cicabio ou Bariéderm font partie des produits les plus vendus en parapharmacie en Tunisie, avec de vrais écarts de prix d'une para à l'autre.",
      tips: ["Vérifiez la contenance : 40 ml et 100 ml existent souvent pour la même référence.", "Le grand format revient généralement moins cher au millilitre.", "Sur une plaie ou une brûlure importante, demandez conseil à un professionnel de santé."],
    },
    ar: {
      name: "كريم مرمّم (Cicaplast، Cicalfate…)",
      intro: "الكريمات المرمّمة تهدّي البشرة المتهيّجة، الناشفة ولا المجروحة. Cicaplast، Cicalfate، Cicabio ولا Bariéderm من أكثر المنتجات مبيعاً في البارا في تونس، والفرق في السوم بين بارا وأخرى حقيقي.",
      tips: ["ثبّت في الحجم: 40 مل و 100 مل موجودين لنفس المنتج.", "الحجم الكبير غالباً أرخص حسب الميليلتر.", "على جرح ولا حرق كبير، اسأل مختص في الصحة."],
    },
  },
  {
    slug: "creme-solaire-teintee",
    cat: "solaire",
    match: /\b(teinte|teintee|tinted|colore|coloree)\b/,
    fr: {
      name: "crème solaire teintée",
      intro: "La crème solaire teintée protège du soleil tout en unifiant le teint : c'est l'un des produits les plus demandés par les Tunisiennes. Chaque marque décline sa protection en plusieurs teintes, avec des prix qui changent beaucoup selon la para.",
      tips: ["Vérifiez la teinte (claire, dorée, beige…) : c'est souvent une référence différente.", "Visez un SPF 50+ pour un usage quotidien sous le soleil tunisien.", "Renouvelez l'application dans la journée en cas d'exposition prolongée."],
    },
    ar: {
      name: "واقي شمس ملوّن",
      intro: "واقي الشمس الملوّن يحمي من الشمس ويوحّد لون البشرة: من أكثر المنتجات اللي تطلبهم التونسيات. كل ماركة عندها برشا ألوان، والسوم يتبدّل برشا حسب البارا.",
      tips: ["ثبّت في اللون (فاتح، ذهبي، بيج…): غالباً هو مرجع مختلف.", "اختار SPF 50+ للاستعمال اليومي تحت شمس تونس.", "عاود حطّو في النهار كان تقعد برشا في الشمس."],
    },
  },
  {
    slug: "creme-vergetures",
    cat: "bebe-maman",
    match: /\b(vergeture|vergetures|stretch)\b/,
    fr: {
      name: "crème anti-vergetures",
      intro: "Pendant la grossesse ou après une prise de poids, les soins anti-vergetures aident à garder la peau souple. Crèmes, huiles ou baumes : voici où les trouver au meilleur prix dans les parapharmacies tunisiennes.",
      tips: ["Appliquez tous les jours en massant, dès le début de la grossesse.", "Les grands formats sont plus économiques sur plusieurs mois.", "Pendant la grossesse, vérifiez la composition avec votre pharmacien ou votre médecin."],
    },
    ar: {
      name: "كريم ضد التشققات",
      intro: "وقت الحمل ولا بعد زيادة الوزن، منتجات ضد التشققات تعاون البشرة تبقى مرنة. كريم، زيت ولا بلسم: هاذي وين تلقاهم بأرخص سوم في البارات التونسية.",
      tips: ["حطّ كل نهار مع المساج، من أول الحمل.", "الأحجام الكبار أوفر على برشا أشهر.", "وقت الحمل، ثبّت في التركيبة مع الصيدلي ولا الطبيب."],
    },
  },
  {
    slug: "gel-douche-peau-seche",
    cat: "corps",
    match: /\b(gel douche|huile lavante|creme lavante|syndet|douche)\b/,
    fr: {
      name: "gel douche et huile lavante",
      intro: "Gels douche surgras, huiles lavantes ou crèmes lavantes : pour toute la famille, ces produits du quotidien se comparent facilement et les écarts de prix entre parapharmacies vont vite chercher plusieurs dinars sur les grands formats.",
      tips: ["Peau sèche ou atopique : préférez une huile ou une crème lavante.", "Les formats 750 ml à 1 L reviennent bien moins cher au litre.", "Les éco-recharges sont souvent la solution la plus économique."],
    },
    ar: {
      name: "جال دوش وزيت غسول",
      intro: "جال دوش مغذّي، زيت ولا كريم غسول: للعايلة الكل، المنتجات اليومية هاذي تتقارن بالساهل والفرق في السوم بين البارات يوصل لبرشا دنانير على الأحجام الكبار.",
      tips: ["البشرة الناشفة ولا الأتوبية: اختار زيت ولا كريم غسول.", "أحجام 750 مل حتى 1 لتر أرخص برشا حسب اللتر.", "الريشارج غالباً هو الحل الأوفر."],
    },
  },
  {
    slug: "lait-corps-hydratant",
    cat: "corps",
    match: /\b(lait corps|lait hydratant|baume corps|creme corps|body lotion|lipikar|atoderm|xemose|exomega|topialyse|xeracalm)\b/,
    fr: {
      name: "lait et baume hydratant corps",
      intro: "Les laits et baumes corps pour peaux sèches (Lipikar, Atoderm, Xémose, Exomega…) font partie des achats réguliers en parapharmacie. Comparez leur prix avant de racheter votre flacon.",
      tips: ["Peau très sèche : un baume est plus nourrissant qu'un lait.", "Appliquez juste après la douche, sur peau encore légèrement humide.", "Le format pompe de 400 ml est souvent le meilleur rapport prix/quantité."],
    },
    ar: {
      name: "حليب وبلسم ترطيب البدن",
      intro: "حليب وبلسم البدن للبشرة الناشفة (Lipikar، Atoderm، Xémose، Exomega…) من المشتريات العادية في البارا. قارن السوم قبل ما تعاود تشري.",
      tips: ["البشرة الناشفة برشا: البلسم يغذّي أكثر من الحليب.", "حطّو بعد الدوش طول، والبشرة مازالت شوية مبلولة.", "حجم 400 مل بالبومبة غالباً أحسن سوم حسب الكمية."],
    },
  },
  {
    slug: "huile-seche",
    cat: "corps",
    match: /\b(huile seche|huile prodigieuse|dry oil|huile multi|huile sublime)\b/,
    fr: {
      name: "huile sèche corps et cheveux",
      intro: "L'huile sèche nourrit la peau et les cheveux sans effet gras. L'Huile Prodigieuse de Nuxe en est la référence, mais d'autres marques proposent des équivalents. Voici les prix comparés en Tunisie.",
      tips: ["Le format 100 ml est le plus courant ; le 50 ml est pratique pour le sac.", "Les versions pailletées ou parfumées sont souvent plus chères.", "Comparez à format égal : certaines paras vendent des coffrets avec un mini format offert."],
    },
    ar: {
      name: "زيت جاف للبدن والشعر",
      intro: "الزيت الجاف يغذّي البشرة والشعر بلا ما يخلّي دهون. Huile Prodigieuse متاع Nuxe هي المرجع، أما ماركات أخرى عندها بدائل. هاذي الأسعار المقارنة في تونس.",
      tips: ["حجم 100 مل هو الأكثر؛ 50 مل ساهل للساك.", "النسخ اللي فيها بريق ولا عطر غالباً أغلى.", "قارن بنفس الحجم: بعض البارات تبيع كوفري مع حجم صغير هدية."],
    },
  },
  {
    slug: "masque-cheveux",
    cat: "cheveux",
    match: /\b(masque|mask|apres shampoing|apres shampooing|conditioner|apres shampo)\b/,
    fr: {
      name: "masque et après-shampoing",
      intro: "Masques et après-shampoings réparent et démêlent les cheveux secs, colorés ou abîmés. Les marques de parapharmacie (Phyto, Klorane, René Furterer, Kérastase…) affichent des prix très différents selon la para.",
      tips: ["Choisissez selon votre type de cheveux : secs, colorés, bouclés ou fins.", "Un masque s'utilise une à deux fois par semaine, l'après-shampoing à chaque lavage.", "Les pots de 200 ml et plus sont plus économiques."],
    },
    ar: {
      name: "ماسك وبلسم الشعر",
      intro: "الماسك والبلسم يرمّمو ويفكّو الشعر الناشف، المصبوغ ولا المتضرر. ماركات البارا (Phyto، Klorane، René Furterer، Kérastase…) أسعارها تتبدّل برشا حسب البارا.",
      tips: ["اختار حسب نوع شعرك: ناشف، مصبوغ، كيرلي ولا رقيق.", "الماسك مرة ولا مرتين في الجمعة، والبلسم كل غسلة.", "العلب من 200 مل وأكثر أوفر."],
    },
  },
  {
    slug: "collagene",
    cat: "complements",
    match: /\b(collagene|collagen)\b/,
    fr: {
      name: "collagène (complément alimentaire)",
      intro: "Le collagène en poudre, en gélules ou en ampoules est l'un des compléments les plus vendus en parapharmacie pour la peau et les articulations. Les prix varient énormément selon la marque, le dosage et la para.",
      tips: ["Comparez le prix par jour de cure, pas seulement le prix de la boîte.", "Vérifiez le dosage quotidien et le type de collagène indiqué.", "Un complément ne remplace pas une alimentation variée ; demandez conseil en cas de traitement."],
    },
    ar: {
      name: "الكولاجين (مكمل غذائي)",
      intro: "الكولاجين بودرة، حبوب ولا أمبولات من أكثر المكملات مبيعاً في البارا للبشرة والمفاصل. الأسعار تتبدّل برشا حسب الماركة، الجرعة والبارا.",
      tips: ["قارن السوم حسب يوم الاستعمال، موش كان سوم العلبة.", "ثبّت في الجرعة اليومية ونوع الكولاجين.", "المكمل ما يعوّضش الماكلة المتنوعة؛ اسأل كان عندك دواء."],
    },
  },
  {
    slug: "omega-3",
    cat: "complements",
    match: /\b(omega 3|omega3|huile de poisson|fish oil)\b/,
    fr: {
      name: "oméga 3",
      intro: "Les oméga 3 (huile de poisson, EPA et DHA) font partie des compléments alimentaires les plus courants. Boîtes de 30, 60 ou 90 capsules : comparez le prix à la capsule pour trouver la meilleure offre en Tunisie.",
      tips: ["Comparez la teneur en EPA et DHA par capsule, pas seulement le nombre de capsules.", "Les grandes boîtes reviennent souvent moins cher par jour.", "En cas de traitement anticoagulant, demandez l'avis de votre médecin."],
    },
    ar: {
      name: "أوميغا 3",
      intro: "أوميغا 3 (زيت الحوت، EPA و DHA) من أكثر المكملات الغذائية. علب 30، 60 ولا 90 كبسولة: قارن السوم حسب الكبسولة باش تلقى أحسن عرض في تونس.",
      tips: ["قارن كمية EPA و DHA في الكبسولة، موش كان عدد الكبسولات.", "العلب الكبار غالباً أرخص حسب النهار.", "كان تاخو دواء يميّع الدم، اسأل طبيبك."],
    },
  },
  {
    slug: "zinc",
    cat: "complements",
    match: /\b(zinc)\b/,
    fr: {
      name: "zinc (complément alimentaire)",
      intro: "Le zinc est un complément très demandé pour la peau, les cheveux et l'immunité. Il existe seul ou associé à d'autres vitamines, en gélules ou en comprimés. Voici les prix comparés dans les parapharmacies tunisiennes.",
      tips: ["Vérifiez la quantité de zinc par comprimé et la durée de la cure.", "Ne cumulez pas plusieurs compléments contenant du zinc sans avis.", "Demandez conseil à votre pharmacien en cas de traitement."],
    },
    ar: {
      name: "الزنك (مكمل غذائي)",
      intro: "الزنك مكمل مطلوب برشا للبشرة، الشعر والمناعة. موجود وحدو ولا مع فيتامينات أخرى، حبوب ولا أقراص. هاذي الأسعار المقارنة في البارات التونسية.",
      tips: ["ثبّت في كمية الزنك في الحبة ومدة الاستعمال.", "ما تجمعش برشا مكملات فيها زنك بلا نصيحة.", "اسأل الصيدلي كان عندك دواء."],
    },
  },
  {
    slug: "fer",
    cat: "complements",
    match: /\b(fer|iron|ferrous|ferreux|bisglycinate de fer)\b/,
    fr: {
      name: "fer (complément alimentaire)",
      intro: "Les compléments de fer sont souvent recherchés en cas de fatigue, pendant la grossesse ou chez les femmes. Gélules, comprimés ou ampoules : comparez les prix avant d'acheter.",
      tips: ["Un manque de fer se confirme par une prise de sang : demandez l'avis de votre médecin.", "Comparez le prix par jour de cure.", "Le fer se prend de préférence à distance du thé et du café."],
    },
    ar: {
      name: "الحديد (مكمل غذائي)",
      intro: "مكملات الحديد مطلوبة كيف يكون فما تعب، وقت الحمل ولا عند النساء. حبوب، أقراص ولا أمبولات: قارن الأسعار قبل ما تشري.",
      tips: ["نقص الحديد يتأكد بتحليل دم: اسأل طبيبك.", "قارن السوم حسب يوم الاستعمال.", "الحديد خير يتاخذ بعيد على التاي والقهوة."],
    },
  },
  {
    slug: "bain-de-bouche", cat: "bucco-dentaire", match: /\bbain de bouche\b/, exclude: /\b(pack|lot|duo|coffret)\b/,
    fr: { name: "bain de bouche", intro: "Un flacon de 300 ml à 12 DT revient à 4 DT les 100 ml. À 18 DT pour 500 ml, le coût descend à 3,60 DT. Comparez la même formule avant de choisir le grand format.", tips: ["Vérifiez si la formule est prête à l’emploi ou à diluer.", "Distinguez les versions avec et sans alcool.", "Pour un seul flacon, ajoutez la livraison au prix affiché."] },
    ar: { name: "غسول الفم", intro: "قارورة 300 مل بـ12 د تكلف 4 د لكل 100 مل. قارورة 500 مل بـ18 د تكلف 3.60 د لكل 100 مل. قارن نفس التركيبة قبل اختيار الحجم الكبير.", tips: ["تأكد إذا كان الغسول جاهزًا أو يتطلب التخفيف.", "ميّز بين الأنواع التي تحتوي على الكحول والخالية منه.", "أضف كلفة التوصيل لسعر القارورة."] },
  },
  {
    slug: "brosse-a-dents-manuelle", cat: "bucco-dentaire", match: /\bbrosse a dents?\b/, exclude: /electri|recharge|prothese|sonic|brossette|\b(pack|lot|duo|coffret)\b/,
    fr: { name: "brosse à dents manuelle", intro: "Deux brosses de la même gamme peuvent avoir une tête ou une souplesse différente. Repérez la référence sur le manche ou l’emballage avant de comparer les prix en Tunisie.", tips: ["Comparez séparément les modèles adultes et enfants.", "Vérifiez la mention souple, médium ou extra-souple.", "Pour plusieurs brosses, divisez le prix du lot par leur nombre."] },
    ar: { name: "فرشاة أسنان يدوية", intro: "قد تختلف فرشتان من المجموعة نفسها في حجم الرأس أو نعومة الشعيرات. ابحث عن المرجع على المقبض أو الغلاف قبل مقارنة الأسعار في تونس.", tips: ["افصل بين فرش الأطفال والكبار.", "تأكد من درجة نعومة الشعيرات.", "اقسم سعر المجموعة على عدد الفرش."] },
  },
  {
    slug: "apres-shampoing", cat: "cheveux", match: /\bapres shampo+ing\b/, exclude: /\b(pack|lot|duo|coffret)\b/,
    fr: { name: "après-shampoing", intro: "Pour retrouver votre après-shampoing, comparez le nom de la gamme et le volume. Un flacon de shampoing et son soin démêlant ont souvent un emballage presque identique.", tips: ["Repérez la mention après-shampoing ou conditioner.", "Vérifiez si le soin se rince.", "Comparez le prix pour 100 ml puis le total livré."] },
    ar: { name: "بلسم الشعر", intro: "للعثور على بلسمك قارن اسم المجموعة والحجم. غالبًا ما تتشابه عبوة الشامبو مع عبوة البلسم.", tips: ["ابحث عن كلمة بلسم أو conditioner.", "تأكد إن كان المنتج يُشطف.", "قارن سعر 100 مل ثم المبلغ مع التوصيل."] },
  },
  {
    slug: "mousse-nettoyante-visage", cat: "visage", match: /\bmousse nettoyante\b/, exclude: /\b(pack|lot|duo|coffret|intime|corps)\b/,
    fr: { name: "mousse nettoyante visage", intro: "Une recharge et un flacon pompe peuvent contenir le même volume de mousse nettoyante. Vérifiez le conditionnement si vous achetez cette référence pour la première fois.", tips: ["Distinguez une mousse prête à l’emploi d’un gel moussant.", "Vérifiez la compatibilité de la recharge avec votre flacon.", "À volume égal, comparez le coût avec livraison."] },
    ar: { name: "رغوة تنظيف الوجه", intro: "قد تحتوي عبوة إعادة التعبئة والقارورة بالمضخة على نفس الحجم. تأكد من نوع العبوة عند شراء المنتج لأول مرة.", tips: ["ميّز بين الرغوة الجاهزة والجل الرغوي.", "تحقق من توافق عبوة التعبئة مع قارورتك.", "عند تساوي الحجم قارن السعر مع التوصيل."] },
  },
];

const SHORT: Record<string, { fr: string; ar: string }> = {
  "creme-hydratante-visage": { fr: "Crème hydratante", ar: "كريم مرطب" },
  "creme-solaire-visage": { fr: "Crème solaire", ar: "واقي الشمس" },
  "eau-micellaire": { fr: "Eau micellaire", ar: "ماء ميسيلار" },
  "serum-vitamine-c": { fr: "Vitamine C", ar: "فيتامين C" },
  "soin-anti-acne": { fr: "Anti-acné", ar: "ضد الحبوب" },
  "shampoing-antichute": { fr: "Antichute", ar: "ضد تساقط الشعر" },
  "baume-levres": { fr: "Baume à lèvres", ar: "بلسم الشفايف" },
  magnesium: { fr: "Magnésium", ar: "مغنيزيوم" },
  "creme-change-bebe": { fr: "Change bébé", ar: "كريم الحفّاظات" },
  dentifrice: { fr: "Dentifrice", ar: "معجون أسنان" },
};
export const HOME_GUIDES = Object.keys(SHORT);
export const guideLabel = (g: Guide, lang: "fr" | "ar") => g[lang].name.charAt(0).toUpperCase() + g[lang].name.slice(1);
export const guideShort = (g: Guide, lang: "fr" | "ar") => SHORT[g.slug]?.[lang] ?? guideLabel(g, lang);
export const getGuide = (slug: string) => GUIDES.find((g) => g.slug === slug);

const normTitle = (s: string) => ` ${s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()} `;

export const guidesForProduct = (p: { title: string; category: string }) => GUIDES.filter((g) => g.cat === p.category && g.match.test(normTitle(p.title)) && !(g.exclude && g.exclude.test(normTitle(p.title))));
export const guidesForCategory = (cat: string) => GUIDES.filter((g) => g.cat === cat);
