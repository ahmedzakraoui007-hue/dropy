export type LegalDoc = { title: string; description: string; updated: string; sections: { h: string; p: string[] }[] };
export type LegalKey = "mentions" | "conditions" | "confidentialite";

const CONTACT_FR = "E-mail : contact@paramini.tn";
const CONTACT_AR = "البريد الإلكتروني: contact@paramini.tn";

export const legal: Record<"fr" | "ar", Record<LegalKey, LegalDoc>> = {
  fr: {
    mentions: {
      title: "Mentions légales",
      description: "Éditeur, hébergement et contact du comparateur de prix Paramini.",
      updated: "Dernière mise à jour : 2 décembre 2026",
      sections: [
        { h: "Éditeur", p: ["Paramini est un service édité par Dropy, plateforme e-commerce tunisienne.", "Siège : Avenue Habib Bourguiba, Tunis, Tunisie.", CONTACT_FR] },
        { h: "Hébergement", p: ["Le site est hébergé par Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis.", "Le catalogue des prix est stocké chez Supabase."] },
        { h: "Contenus des parapharmacies", p: ["Les noms, prix, disponibilités et photos des produits sont relevés automatiquement sur les sites publics des parapharmacies. Les marques et les images appartiennent à leurs titulaires respectifs.", "Une parapharmacie ou un titulaire de droits peut demander la correction ou le retrait d'un contenu en nous écrivant."] },
      ],
    },
    conditions: {
      title: "Conditions d'utilisation",
      description: "Conditions d'utilisation du comparateur de prix Paramini.",
      updated: "Dernière mise à jour : 2 décembre 2026",
      sections: [
        { h: "1. Le service", p: ["Paramini compare gratuitement les prix publics des parapharmacies tunisiennes en ligne. Paramini ne vend aucun produit : en cliquant sur une offre, vous êtes redirigé vers le site de la parapharmacie, où vous passez commande directement."] },
        { h: "2. Prix et informations", p: ["Les prix, disponibilités et descriptions sont relevés automatiquement et régulièrement. La date du relevé est affichée sur chaque fiche produit. Ils peuvent avoir changé depuis ou contenir des erreurs.", "Le prix, le stock et les frais de livraison qui font foi sont ceux affichés sur le site de la parapharmacie au moment de la commande."] },
        { h: "3. Responsabilités", p: ["Paramini n'est pas partie au contrat de vente. La commande, le paiement, la livraison, le service après-vente et la conformité des produits relèvent de la parapharmacie.", "Les informations du site ne constituent pas un conseil médical ou pharmaceutique. Demandez conseil à un pharmacien ou à un médecin avant d'utiliser un produit."] },
        { h: "4. Liens vers les parapharmacies", p: ["Les liens « Voir l'offre » passent par Paramini, qui ajoute à l'adresse un identifiant de clic aléatoire et des paramètres de suivi (utm). Ils permettent de compter les visites envoyées à chaque parapharmacie. Voir la politique de confidentialité."] },
        { h: "5. Parapharmacies référencées", p: ["Le référencement de base est gratuit, sans limite de durée. Le plan Partenaire (badge, espace parapharmacie complet, rapport hebdomadaire) est offert le premier mois, puis payant selon le tarif affiché sur la page « Ajouter ma para » ; sans abonnement, la parapharmacie repasse au plan gratuit. Le classement par prix ne dépend jamais d'un abonnement. Une parapharmacie peut demander à tout moment la correction de ses informations, l'exclusion de certains produits ou le retrait de son site en nous écrivant."] },
        { h: "6. Propriété intellectuelle", p: ["La structure, les textes et le logo de Paramini sont protégés. Les marques et photos des produits appartiennent à leurs titulaires. L'extraction automatisée du contenu de Paramini n'est pas autorisée sans accord écrit."] },
        { h: "7. Droit applicable", p: ["Ces conditions sont régies par le droit tunisien. Tout litige relève des tribunaux compétents de Tunis.", "Nous pouvons modifier ces conditions ; la date de mise à jour figure en haut de cette page."] },
        { h: "Contact", p: [CONTACT_FR] },
      ],
    },
    confidentialite: {
      title: "Politique de confidentialité",
      description: "Quelles données Paramini collecte, pourquoi, et vos droits.",
      updated: "Dernière mise à jour : 17 décembre 2026",
      sections: [
        { h: "Publicité sur les guides", p: ["En Tunisie, avec votre accord, Google AdSense et ses partenaires peuvent utiliser des cookies, votre adresse IP et les informations de navigation pour diffuser, personnaliser et mesurer les annonces. Votre choix reste dans cet onglet. Vous pouvez refuser sans perdre de fonctionnalité, retirer votre accord sous l’annonce ou fermer cet onglet. Vous pouvez supprimer les cookies existants dans votre navigateur. Les annonces ne modifient pas le classement des offres."] },
        { h: "En bref", p: ["Le comparateur fonctionne sans compte visiteur. Nous ne collectons ni votre nom ni votre téléphone, nous ne collectons votre e-mail que si vous créez une alerte de prix ou utilisez l'Espace parapharmacie."] },
        { h: "Statistiques anonymes", p: ["Nous utilisons Vercel Web Analytics (sans cookie) pour mesurer la fréquentation globale, ainsi que des compteurs quotidiens d'affichages de fiches produits et de recherches tapées sur le site. Ces mesures ne contiennent ni adresse IP, ni identifiant durable, ni aucune donnée permettant de vous reconnaître.", "Ils servent à améliorer Paramini et à fournir aux parapharmacies partenaires des statistiques globales (visibilité de leurs offres, produits recherchés)."] },
        { h: "Alertes de prix", p: ["Si vous demandez à être prévenu d'une baisse de prix, nous enregistrons votre adresse e-mail, le produit, le prix souhaité éventuel et la langue du site. Ces données servent uniquement à vous envoyer cette alerte ; elles ne sont ni vendues ni transmises aux parapharmacies.", "Chaque e-mail contient un lien pour supprimer l'alerte en un clic. Une alerte est supprimée au plus tard un an après sa création."] },
        { h: "Clics vers les parapharmacies", p: ["Quand vous cliquez sur « Voir l'offre », nous enregistrons : un identifiant de clic aléatoire, le produit, la parapharmacie, le prix affiché, la catégorie, la langue du site et la date. Nous n'enregistrons pas votre adresse IP ni votre navigateur.", "L'identifiant de clic (pmclid) et les paramètres utm sont transmis à la parapharmacie. Les parapharmacies partenaires équipées de notre extension peuvent enregistrer un cookie technique (paramin_clid, 30 jours) pour compter les commandes issues de Paramini, sans nous transmettre aucune donnée personnelle du client."] },
        { h: "Avis sur les produits", p: ["Après envoi, un identifiant aléatoire est conservé un an dans un cookie pour limiter les doublons. La note, le critère choisi, le produit, la date et cet identifiant sont enregistrés. Seuls les résultats agrégés des avis approuvés sont publics. Les achats ne sont pas vérifiés."] },
        { h: "Données gardées dans votre navigateur", p: ["Avec votre accord pour les alertes en arrière-plan, les références et quantités, la zone, le prix de référence, les baisses notifiées, la date de rappel, la langue et les données techniques Web Push sont conservés sur le serveur 180 jours, puis supprimés lors du traitement quotidien. Désactivation dans Suivi. Le test des boutons panier utilise une variante aléatoire par onglet.", "Si vous enregistrez une routine, son nom, les quantités, les produits, la zone, le total et le rappel restent dans ce navigateur jusqu’à suppression dans Suivi. Le navigateur peut transmettre la dictée à son service vocal si vous activez le microphone.", "Le panier mémorise votre choix de zone de livraison pendant 90 jours, sans adresse. Vous pouvez effacer ce choix dans le panier.", "Pour mesurer les parcours, un identifiant aléatoire par onglet expire après 30 minutes sans activité. Les événements (visites, provenance Meta et indication de campagne payante, consultations, ouverture du comparateur et des offres, sélection du prix livré, variante du bouton marchand affichée sur les visites Meta, recherches sans texte saisi, panier et clics) sont purgés après 31 jours lors du nettoyage périodique. Si vous arrivez depuis Facebook ou Instagram, un cookie technique (pm_meta_visit, 30 minutes) note seulement cette provenance pour la visite en cours. Vos prix suivis et les identifiants de ces produits restent dans le stockage local de ce navigateur jusqu’à leur retrait. Les articles cochés dans le panier guidé restent dans cet onglet jusqu’à sa fermeture. Les cinq dernières fiches restent dans cet onglet par défaut. Avec votre accord, elles sont enregistrées sur cet appareil pendant 30 jours, puis supprimées à la prochaine consultation de l’accueil ou d’une fiche. Effacer sur l’accueil désactive cette option. Votre panier de comparaison est stocké localement dans un cookie technique (pm_fav, conservé 1 an) et vos dernières recherches dans le stockage local du navigateur. Pour les professionnels connectés à l'Espace parapharmacie, des cookies de session Supabase Auth maintiennent la connexion."] },
        { h: "Hébergeur et partage", p: ["Notre hébergeur peut conserver des journaux techniques (adresse IP, navigateur, page demandée) pour la sécurité et le bon fonctionnement du service, selon sa propre politique.", "Les boutons WhatsApp et Facebook ne contactent ces services que si vous cliquez dessus."] },
        { h: "Vos droits", p: ["Conformément à la loi organique n° 2004-63 du 27 juillet 2004 portant sur la protection des données à caractère personnel, vous pouvez nous écrire pour toute question ou demande concernant vos données.", CONTACT_FR] },
      ],
    },
  },
  ar: {
    mentions: {
      title: "البيانات القانونية",
      description: "الناشر والاستضافة والاتصال بمقارن الأسعار Paramini.",
      updated: "آخر تحديث: 2 ديسمبر 2026",
      sections: [
        { h: "الناشر", p: ["Paramini خدمة تنشرها Dropy، منصة تجارة إلكترونية تونسية.", "المقر: شارع الحبيب بورقيبة، تونس، تونس.", CONTACT_AR] },
        { h: "الاستضافة", p: ["الموقع مستضاف لدى Vercel Inc.، 440 N Barranca Ave #4133, Covina, CA 91723، الولايات المتحدة.", "كتالوغ الأسعار مخزّن لدى Supabase."] },
        { h: "محتوى البارافارماسيات", p: ["أسماء المنتجات وأسعارها وتوفرها وصورها مأخوذة آلياً من المواقع العمومية للبارافارماسيات. العلامات والصور ملك لأصحابها.", "يمكن للبارافارماسي أو لصاحب الحقوق طلب تصحيح أو حذف أي محتوى بمراسلتنا."] },
      ],
    },
    conditions: {
      title: "شروط الاستعمال",
      description: "شروط استعمال مقارن الأسعار Paramini.",
      updated: "آخر تحديث: 2 ديسمبر 2026",
      sections: [
        { h: "1. الخدمة", p: ["Paramini يقارن مجاناً الأسعار العمومية للبارافارماسيات التونسية على الإنترنت. Paramini لا يبيع أي منتج: عند الضغط على عرض، يتم توجيهك إلى موقع البارافارماسي حيث تطلب مباشرة."] },
        { h: "2. الأسعار والمعلومات", p: ["الأسعار والتوفر والأوصاف مأخوذة آلياً وبانتظام، وتاريخ آخر تحديث معروض في كل صفحة منتج. قد تكون تغيرت منذ ذلك الوقت أو تحتوي على أخطاء.", "السعر والمخزون ومصاريف التوصيل المعتمدة هي المعروضة على موقع البارافارماسي عند الطلب."] },
        { h: "3. المسؤوليات", p: ["Paramini ليس طرفاً في عقد البيع. الطلب والدفع والتوصيل وخدمة ما بعد البيع ومطابقة المنتجات من مسؤولية البارافارماسي.", "معلومات الموقع ليست نصيحة طبية أو صيدلانية. استشر صيدلياً أو طبيباً قبل استعمال أي منتج."] },
        { h: "4. الروابط نحو البارافارماسيات", p: ["روابط « شوف العرض » تمر عبر Paramini الذي يضيف إلى العنوان معرّف نقرة عشوائياً ومعايير تتبع (utm)، لاحتساب الزيارات المرسلة إلى كل بارافارماسي. راجع سياسة الخصوصية."] },
        { h: "5. البارافارماسيات المدرجة", p: ["الإدراج الأساسي مجاني بدون حد زمني. خطة الشريك (الشارة، فضاء البارافارماسي الكامل، التقرير الأسبوعي) مجانية الشهر الأول، ثم مدفوعة حسب التعريفة المعروضة في صفحة « أضف البارا متاعي »؛ بدون اشتراك ترجع البارافارماسي للخطة المجانية. الترتيب حسب السعر لا يتأثر أبداً بالاشتراك. يمكن للبارافارماسي في أي وقت طلب تصحيح معلوماته أو استثناء بعض المنتجات أو حذف موقعه بمراسلتنا."] },
        { h: "6. الملكية الفكرية", p: ["هيكلة Paramini ونصوصه وشعاره محمية. علامات المنتجات وصورها ملك لأصحابها. لا يُسمح باستخراج محتوى Paramini آلياً دون موافقة كتابية."] },
        { h: "7. القانون المنطبق", p: ["تخضع هذه الشروط للقانون التونسي، وتختص محاكم تونس بالنظر في أي نزاع.", "يمكننا تعديل هذه الشروط، وتاريخ آخر تحديث مذكور أعلى هذه الصفحة."] },
        { h: "الاتصال", p: [CONTACT_AR] },
      ],
    },
    confidentialite: {
      title: "سياسة الخصوصية",
      description: "ما هي المعطيات التي يجمعها Paramini ولماذا، وما هي حقوقك.",
      updated: "آخر تحديث: 17 ديسمبر 2026",
      sections: [
        { h: "الإعلانات في الأدلة", p: ["في تونس وبعد موافقتك، قد تستخدم Google AdSense وشركاؤها ملفات تعريف الارتباط وعنوان IP ومعلومات التصفح لعرض الإعلانات وتخصيصها وقياس أدائها. يُحفظ اختيارك في علامة التبويب هذه. يمكنك الرفض دون فقدان أي ميزة أو سحب موافقتك أسفل الإعلان أو إغلاق علامة التبويب. يمكنك حذف ملفات تعريف الارتباط من المتصفح. لا تؤثر الإعلانات على ترتيب العروض."] },
        { h: "باختصار", p: ["يعمل المقارن دون حساب للزوار. لا نجمع اسمك ولا هاتفك، ولا نجمع بريدك الإلكتروني إلا إذا أنشأت تنبيه سعر أو استعملت فضاء البارافارماسي."] },
        { h: "إحصائيات مجهولة", p: ["نستعمل Vercel Web Analytics (دون ملفات تعريف ارتباط) لقياس الزيارات العامة، إضافة إلى عدادات يومية لظهور صفحات المنتجات وعمليات البحث. هذه القياسات لا تحتوي على عنوان IP ولا على معرّف دائم ولا تسمح بالتعرف عليك.", "تُستعمل لتحسين Paramini ولتقديم إحصائيات عامة للبارافارماسيات الشريكة (ظهور عروضها، المنتجات المطلوبة)."] },
        { h: "تنبيهات الأسعار", p: ["إذا طلبت أن نعلمك بانخفاض سعر، نسجّل بريدك الإلكتروني والمنتج والسعر المطلوب إن وُجد ولغة الموقع. تُستعمل هذه المعطيات فقط لإرسال هذا التنبيه، ولا تُباع ولا تُرسل إلى البارافارماسيات.", "كل رسالة تحتوي على رابط لحذف التنبيه بضغطة واحدة. يُحذف التنبيه في أجل أقصاه سنة بعد إنشائه."] },
        { h: "النقرات نحو البارافارماسيات", p: ["عند الضغط على « شوف العرض » نسجّل: معرّف نقرة عشوائياً، المنتج، البارافارماسي، السعر المعروض، الصنف، لغة الموقع والتاريخ. لا نسجّل عنوان IP ولا متصفحك.", "يُرسل معرّف النقرة (pmclid) ومعايير التتبع (utm) إلى البارافارماسي. يمكن للبارافارماسيات الشريكة المجهّزة بإضافتنا حفظ ملف تقني (paramin_clid لمدة 30 يوماً) لاحتساب الطلبيات القادمة من Paramini دون إرسال أي معطى شخصي للحريف."] },
        { h: "آراء المنتجات", p: ["بعد الإرسال نحتفظ بمعرّف عشوائي في المتصفح لمدة سنة للحدّ من التكرار. نسجّل المعرّف والتاريخ والتقييم والمعيار والمنتج. لا ننشر إلا نتائج مجمّعة بعد المراجعة. لا نتحقق من الشراء."] },
        { h: "معطيات محفوظة في متصفحك", p: ["عند تفعيل إشعارات الخلفية نحفظ المراجع والكميات والمنطقة والسعر والانخفاضات المبلغ عنها والتذكير واللغة وبيانات الإشعار على الخادم لمدة 180 يوماً ثم تُحذف في المعالجة اليومية. الإلغاء في المتابعة. نختبر أزرار السلّة بنسخة عشوائية لكل تبويب.", "عند حفظ روتين تبقى بياناته والتذكير على هذا المتصفح حتى حذفها من المتابعة. قد يرسل المتصفح الإملاء لخدمة الصوت عند تشغيل الميكروفون.", "تُحفظ منطقة توصيل لمدة 90 يوماً دون عنوان، ويمكن إلغاء الاختيار في السلة.", "نستعمل معرّفا عشوائيا لكل تبويب ينتهي بعد 30 دقيقة من الخمول. نحذف بيانات الزيارات ومصدر ميتا وعلامة الحملة المدفوعة وفتح المقارنة والعروض واختيار السعر بالتوصيل ونسخة زر المتجر المعروضة لزيارات ميتا والبحث دون نصّه والمنتجات والسلّة والنقرات بعد 31 يوما عند التنظيف الدوري. إذا جئت من فيسبوك أو إنستغرام، يحفظ ملف تقني (pm_meta_visit لمدة 30 دقيقة) هذا المصدر فقط للزيارة الحالية. تُحفظ أسعار المنتجات المتابَعة ومعرّفاتها محلياً في هذا المتصفّح حتى إزالتها. تبقى علامات السلّة الموجّهة في التبويب حتى إغلاقه. تبقى آخر خمس صفحات منتجات في التبويب. بموافقتك تُحفظ على الجهاز لمدة 30 يوما ثم تُمسح عند فتح الرئيسية أو منتج. المسح من الرئيسية يوقف الحفظ. تُحفظ سلّة المقارنة في ملف تقني بمتصفحك (pm_fav لمدة سنة) وآخر عمليات البحث في التخزين المحلي. وبالنسبة للمهنيين المتصلين بفضاء البارافارماسي، تُستعمل ملفات جلسة Supabase Auth لحفظ الاتصال."] },
        { h: "المستضيف والمشاركة", p: ["قد يحتفظ المستضيف بسجلات تقنية (عنوان IP، المتصفح، الصفحة المطلوبة) لأغراض الأمان وحسن سير الخدمة، وفق سياسته الخاصة.", "زرّا واتساب وفيسبوك لا يتصلان بهذه الخدمات إلا إذا ضغطت عليهما."] },
        { h: "حقوقك", p: ["طبقاً للقانون الأساسي عدد 63 لسنة 2004 المؤرخ في 27 جويلية 2004 المتعلق بحماية المعطيات الشخصية، يمكنك مراسلتنا لأي سؤال أو طلب يخص معطياتك.", CONTACT_AR] },
      ],
    },
  },
};
