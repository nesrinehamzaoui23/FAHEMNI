// Langue de l'app (FR / AR) : état global partagé par tous les écrans + textes traduits.
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';
import { getItem, setItem } from './storage';

export const STRINGS = {
  FR: {
    'scan.aim': 'Vise un panneau',
    'scan.hint': 'Place le panneau au centre du cadre',
    'scan.camera': "L'accès à la caméra est nécessaire.",
    'scan.allow': 'Autoriser',
    'tab.scan': 'Scanner',
    'tab.signs': 'Panneaux',
    'tab.history': 'Historique',
    'result.reliability': 'Fiabilité',
    'result.meaning': 'SIGNIFICATION',
    'result.tips': 'À RETENIR',
    'result.keep': 'Garder',
    'result.share': 'Partager',
    'result.again': 'Scanner un autre panneau',
    'signs.title': 'Panneaux',
    'history.title': 'Historique',
    'history.empty': "Aucune analyse pour l'instant.\nScanne un panneau pour commencer.",
    'history.expired': 'Session expirée, reconnecte-toi.',
    'history.at': 'à',
    listen: 'Écouter',
    stop: 'Arrêter',
    retry: 'Réessayer',
    'cat.Tous': 'Tous',
    'cat.Avertissement': 'Avertissement',
    'cat.Interdiction': 'Interdiction',
    'cat.Obligation': 'Obligation',
    'cat.Indication': 'Indication',
    'cat.Feu': 'Feu',
    'cat.Autre': 'Autre',
    'voice.missingTitle': 'Voix indisponible',
    'voice.missingAr':
      "Aucune voix arabe n'est installée sur cet appareil. Ajoute-la dans les réglages « Synthèse vocale » du téléphone.",
    // Commun
    wait: 'Patiente...',
    cancel: 'Annuler',
    error: 'Erreur',
    'field.email': 'E-mail',
    'field.password': 'Mot de passe',
    'lang.label': 'Langue',
    // Connexion
    'login.title': 'Bon retour !',
    'login.sub': 'Connecte-toi pour continuer ton apprentissage.',
    'login.created': 'Compte créé ! Connecte-toi.',
    'login.passwordPh': 'Ton mot de passe',
    'login.forgot': 'Mot de passe oublié ?',
    'login.submit': 'Se connecter',
    'login.noAccount': 'Pas encore de compte ? ',
    'login.signUp': "S'inscrire",
    // Inscription
    'register.title': 'Crée ton compte',
    'register.sub': 'Rejoins Fahemni et apprends plus facilement.',
    'register.name': 'Nom complet',
    'register.namePh': 'Ton nom complet',
    'register.passwordPh': 'Au moins 8 caractères',
    'register.confirm': 'Confirmer le mot de passe',
    'register.confirmPh': 'Répète ton mot de passe',
    'register.agree': "J'accepte les ",
    'register.terms': 'conditions générales',
    'register.submit': 'Créer mon compte',
    'register.haveAccount': 'Déjà un compte ? ',
    // Mot de passe oublié
    'forgot.header': 'Mot de passe oublié',
    'forgot.title1': 'Réinitialiser le mot de passe',
    'forgot.sub1': "Saisis l'e-mail de ton compte. Nous t'enverrons un code à 6 chiffres.",
    'forgot.send': 'Envoyer le code',
    'forgot.title2': 'Saisis le code',
    'forgot.sub2': 'Vérifie ta boîte de réception (et les spams).',
    'forgot.code': 'Code',
    'forgot.newPassword': 'Nouveau mot de passe',
    'forgot.confirm': 'Confirmer le mot de passe',
    'forgot.confirmPh': 'Répète le mot de passe',
    'forgot.change': 'Changer le mot de passe',
    'forgot.resend': 'Renvoyer le code',
    'forgot.doneTitle': 'Mot de passe modifié',
    'forgot.doneMsg': 'Tu peux maintenant te connecter avec ton nouveau mot de passe.',
    // Profil
    'profile.title': 'Profil',
    'profile.guest': 'Invité',
    'profile.dark': 'Mode sombre',
    'profile.logout': 'Se déconnecter',
    'profile.logoutConfirm': 'Veux-tu vraiment te déconnecter ?',
    // Accueil / splash
    'welcome.tagline': 'Comprends chaque panneau.',
    'welcome.f1': 'Photographie un panneau',
    'welcome.f2': 'Découvre sa signification',
    'welcome.f3': "Écoute l'explication, en FR ou en arabe",
    'welcome.start': 'Commencer',
    'welcome.skip': "Passer l'introduction",
    'splash.slogan': 'chaque plaque',
    // Alertes du Scanner
    'scan.noSign': 'Aucun panneau',
    'scan.noSignMsg': 'Aucun panneau reconnu. Rapproche-toi et réessaie.',
    'scan.expired': 'Session expirée',
    'scan.expiredMsg': 'Reconnecte-toi.',
    'scan.failed': 'Analyse impossible',
    'scan.demo': 'Mode démo',
    'scan.cameraTitle': 'Caméra',
    'scan.cameraAllow': "Autorise d'abord l'accès à la caméra.",
    'scan.photoFail': 'Impossible de prendre la photo.',
    'scan.galleryFail': "Impossible d'ouvrir la galerie.",
    // Conditions générales
    'terms.header': 'Conditions générales',
    'terms.updated': 'Dernière mise à jour : décembre 2026',
    'terms.ok': "J'ai compris",
    'terms.sections': [
      {
        title: '1. À propos de FAHEMNI',
        body:
          "FAHEMNI est un projet étudiant qui aide à reconnaître les panneaux de signalisation. Tu prends un panneau en photo et l'application affiche son nom (en français et en arabe), sa signification et des conseils de sécurité.",
      },
      {
        title: '2. Ton compte',
        body:
          "Pour utiliser l'application, tu crées un compte avec ton nom, ton e-mail et un mot de passe. Tu es responsable de garder ton mot de passe secret. Il est stocké chiffré (haché) : personne ne peut le lire.",
      },
      {
        title: '3. Photos et historique',
        body:
          "Quand tu scannes un panneau, la photo est envoyée au serveur FAHEMNI pour être analysée par un modèle d'intelligence artificielle. La photo et le résultat sont enregistrés dans ton historique pour que tu puisses les revoir. Ne photographie pas de personnes ni d'informations privées.",
      },
      {
        title: '4. Fiabilité des résultats',
        body:
          "La reconnaissance est automatique et peut se tromper (mauvaise lumière, distance, panneau inconnu). FAHEMNI est seulement une aide à l'apprentissage. Elle ne remplace ni le Code de la route officiel, ni une auto-école, ni ton attention sur la route. N'utilise jamais l'application en conduisant.",
      },
      {
        title: '5. Tes données',
        body:
          "Tes données servent uniquement au fonctionnement de l'application. Elles ne sont ni vendues ni partagées avec des tiers. Ton e-mail sert uniquement à te connecter et à t'envoyer un code de réinitialisation quand tu le demandes.",
      },
      {
        title: '6. Utilisation correcte',
        body:
          "N'essaie pas de casser, surcharger ou détourner l'application ou son serveur, et ne crée pas de compte pour d'autres personnes sans leur accord.",
      },
      {
        title: '7. Modifications',
        body:
          "Ces conditions peuvent évoluer avec le projet. Continuer à utiliser l'application signifie que tu acceptes la dernière version.",
      },
    ],
  },
  AR: {
    'scan.aim': 'وجّه الكاميرا نحو علامة',
    'scan.hint': 'ضع العلامة في وسط الإطار',
    'scan.camera': 'يجب السماح بالوصول إلى الكاميرا.',
    'scan.allow': 'السماح',
    'tab.scan': 'مسح',
    'tab.signs': 'العلامات',
    'tab.history': 'السجل',
    'result.reliability': 'الموثوقية',
    'result.meaning': 'المعنى',
    'result.tips': 'تذكّر',
    'result.keep': 'حفظ',
    'result.share': 'مشاركة',
    'result.again': 'مسح علامة أخرى',
    'signs.title': 'العلامات',
    'history.title': 'السجل',
    'history.empty': 'لا توجد أي عملية تحليل حاليًا.\nامسح علامة للبدء.',
    'history.expired': 'انتهت الجلسة، يرجى إعادة تسجيل الدخول.',
    'history.at': 'على الساعة',
    listen: 'استمع',
    stop: 'إيقاف',
    retry: 'إعادة المحاولة',
    'cat.Tous': 'الكل',
    'cat.Avertissement': 'تحذير',
    'cat.Interdiction': 'منع',
    'cat.Obligation': 'إجبار',
    'cat.Indication': 'إرشاد',
    'cat.Feu': 'أضواء المرور',
    'cat.Autre': 'أخرى',
    'voice.missingTitle': 'الصوت غير متوفر',
    'voice.missingAr': 'لا يوجد صوت عربي مثبت على هذا الجهاز. أضفه من إعدادات تحويل النص إلى كلام في الهاتف.',
    // Commun
    wait: 'يرجى الانتظار...',
    cancel: 'إلغاء',
    error: 'خطأ',
    'field.email': 'البريد الإلكتروني',
    'field.password': 'كلمة المرور',
    'lang.label': 'اللغة',
    // Connexion
    'login.title': 'مرحبًا بعودتك!',
    'login.sub': 'سجّل الدخول لمواصلة رحلة التعلّم.',
    'login.created': 'تم إنشاء الحساب! سجّل الدخول.',
    'login.passwordPh': 'كلمة المرور',
    'login.forgot': 'نسيت كلمة المرور؟',
    'login.submit': 'تسجيل الدخول',
    'login.noAccount': 'ليس لديك حساب؟ ',
    'login.signUp': 'إنشاء حساب',
    // Inscription
    'register.title': 'أنشئ حسابك',
    'register.sub': 'انضم إلى فهمني وتعلّم بسهولة أكبر.',
    'register.name': 'الاسم الكامل',
    'register.namePh': 'اسمك الكامل',
    'register.passwordPh': '8 أحرف على الأقل',
    'register.confirm': 'تأكيد كلمة المرور',
    'register.confirmPh': 'أعد كتابة كلمة المرور',
    'register.agree': 'أوافق على ',
    'register.terms': 'الشروط والأحكام',
    'register.submit': 'إنشاء الحساب',
    'register.haveAccount': 'لديك حساب بالفعل؟ ',
    // Mot de passe oublié
    'forgot.header': 'نسيت كلمة المرور',
    'forgot.title1': 'إعادة تعيين كلمة المرور',
    'forgot.sub1': 'أدخل البريد الإلكتروني لحسابك. سنرسل لك رمزًا من 6 أرقام.',
    'forgot.send': 'إرسال الرمز',
    'forgot.title2': 'أدخل الرمز',
    'forgot.sub2': 'تحقق من بريدك الوارد (وكذلك البريد غير المرغوب فيه).',
    'forgot.code': 'الرمز',
    'forgot.newPassword': 'كلمة المرور الجديدة',
    'forgot.confirm': 'تأكيد كلمة المرور',
    'forgot.confirmPh': 'أعد كتابة كلمة المرور',
    'forgot.change': 'تغيير كلمة المرور',
    'forgot.resend': 'إعادة إرسال الرمز',
    'forgot.doneTitle': 'تم تغيير كلمة المرور',
    'forgot.doneMsg': 'يمكنك الآن تسجيل الدخول بكلمة المرور الجديدة.',
    // Profil
    'profile.title': 'الملف الشخصي',
    'profile.guest': 'زائر',
    'profile.dark': 'الوضع الداكن',
    'profile.logout': 'تسجيل الخروج',
    'profile.logoutConfirm': 'هل تريد فعلًا تسجيل الخروج؟',
    // Accueil / splash
    'welcome.tagline': 'افهم كل علامة.',
    'welcome.f1': 'صوّر علامة طريق',
    'welcome.f2': 'اكتشف معناها',
    'welcome.f3': 'استمع إلى الشرح بالفرنسية أو بالعربية',
    'welcome.start': 'ابدأ',
    'welcome.skip': 'تخطَّ المقدمة',
    'splash.slogan': 'كل علامة',
    // Alertes du Scanner
    'scan.noSign': 'لا توجد علامة',
    'scan.noSignMsg': 'لم يتم التعرف على أي علامة. اقترب وأعد المحاولة.',
    'scan.expired': 'انتهت الجلسة',
    'scan.expiredMsg': 'يرجى إعادة تسجيل الدخول.',
    'scan.failed': 'تعذّر التحليل',
    'scan.demo': 'الوضع التجريبي',
    'scan.cameraTitle': 'الكاميرا',
    'scan.cameraAllow': 'اسمح أولًا بالوصول إلى الكاميرا.',
    'scan.photoFail': 'تعذّر التقاط الصورة.',
    'scan.galleryFail': 'تعذّر فتح المعرض.',
    // Conditions générales
    'terms.header': 'الشروط والأحكام',
    'terms.updated': 'آخر تحديث: ديسمبر 2026',
    'terms.ok': 'فهمت',
    'terms.sections': [
      {
        title: '1. حول فهمني',
        body:
          'فهمني مشروع طلابي يساعد على التعرّف على علامات الطريق. تلتقط صورة لعلامة فيعرض التطبيق اسمها (بالفرنسية والعربية) ومعناها ونصائح للسلامة.',
      },
      {
        title: '2. حسابك',
        body:
          'لاستعمال التطبيق، تنشئ حسابًا باسمك وبريدك الإلكتروني وكلمة مرور. أنت مسؤول عن الحفاظ على سرية كلمة المرور. تُخزَّن كلمة المرور مشفّرة، ولا يمكن لأحد قراءتها.',
      },
      {
        title: '3. الصور والسجل',
        body:
          'عند مسح علامة، تُرسَل الصورة إلى خادم فهمني لتحليلها بواسطة نموذج ذكاء اصطناعي. تُحفَظ الصورة والنتيجة في سجلك لتتمكن من الاطلاع عليهما لاحقًا. لا تصوّر الأشخاص ولا المعلومات الخاصة.',
      },
      {
        title: '4. دقة النتائج',
        body:
          'يتم التعرّف بشكل آلي وقد يخطئ (إضاءة سيئة، مسافة، علامة غير معروفة). فهمني مجرد وسيلة مساعدة على التعلّم، ولا يعوّض قانون الطرقات الرسمي ولا مدرسة تعليم السياقة ولا انتباهك على الطريق. لا تستعمل التطبيق أبدًا أثناء السياقة.',
      },
      {
        title: '5. بياناتك',
        body:
          'تُستعمَل بياناتك فقط لتشغيل التطبيق، ولا تُباع ولا تُشارَك مع أطراف أخرى. يُستعمَل بريدك الإلكتروني فقط لتسجيل الدخول ولإرسال رمز إعادة تعيين كلمة المرور عند طلبه.',
      },
      {
        title: '6. الاستعمال المقبول',
        body:
          'لا تحاول تعطيل التطبيق أو خادمه أو إثقاله أو إساءة استعماله، ولا تنشئ حسابات لأشخاص آخرين دون إذنهم.',
      },
      {
        title: '7. التعديلات',
        body: 'قد تُحدَّث هذه الشروط مع تطوّر المشروع. مواصلة استعمال التطبيق تعني قبولك لآخر نسخة.',
      },
    ],
  },
};

// Messages venant de validation.js, du réseau ou du serveur (texte d'origine -> traduction).
// Un message inconnu est affiché tel quel.
const MESSAGES = {
  'Email is required.': ["L'e-mail est obligatoire.", 'البريد الإلكتروني إجباري.'],
  'Enter a valid email address.': ['Saisis une adresse e-mail valide.', 'أدخل بريدًا إلكترونيًا صحيحًا.'],
  'Password is required.': ['Le mot de passe est obligatoire.', 'كلمة المرور إجبارية.'],
  'Use at least 8 characters.': ['Utilise au moins 8 caractères.', 'استعمل 8 أحرف على الأقل.'],
  'Enter your full name (3+ characters).': ['Saisis ton nom complet (3 caractères minimum).', 'أدخل اسمك الكامل (3 أحرف على الأقل).'],
  'Confirm your password.': ['Confirme ton mot de passe.', 'أكّد كلمة المرور.'],
  'Passwords do not match.': ['Les mots de passe ne correspondent pas.', 'كلمتا المرور غير متطابقتين.'],
  'You must accept the Terms and Conditions.': ['Tu dois accepter les conditions générales.', 'يجب الموافقة على الشروط والأحكام.'],
  'Enter the 6-digit code.': ['Saisis le code à 6 chiffres.', 'أدخل الرمز المكوّن من 6 أرقام.'],
  'Incorrect email or password.': ['E-mail ou mot de passe incorrect.', 'البريد الإلكتروني أو كلمة المرور غير صحيحة.'],
  'An account with this email already exists.': ['Un compte existe déjà avec cet e-mail.', 'يوجد حساب بهذا البريد الإلكتروني بالفعل.'],
  'Email already registered.': ['Un compte existe déjà avec cet e-mail.', 'يوجد حساب بهذا البريد الإلكتروني بالفعل.'],
  'User not found.': ['Utilisateur introuvable.', 'المستخدم غير موجود.'],
  'Invalid or expired code.': ['Code invalide ou expiré.', 'الرمز غير صالح أو منتهي الصلاحية.'],
  'Please wait a minute before requesting a new code.': [
    'Attends une minute avant de demander un nouveau code.',
    'انتظر دقيقة قبل طلب رمز جديد.',
  ],
  'Could not send the email. Please try again later.': [
    "Impossible d'envoyer l'e-mail. Réessaie plus tard.",
    'تعذّر إرسال البريد الإلكتروني. أعد المحاولة لاحقًا.',
  ],
  'If an account exists for this email, a reset code has been sent.': [
    'Si un compte existe pour cet e-mail, un code a été envoyé.',
    'إذا كان هناك حساب بهذا البريد الإلكتروني، فقد تم إرسال رمز إعادة التعيين.',
  ],
  'Validation failed.': ['Vérifie les champs du formulaire.', 'تحقق من حقول الاستمارة.'],
  'Something went wrong.': ["Une erreur s'est produite.", 'حدث خطأ ما.'],
  'Cannot reach the server. Check your network and try again.': [
    'Serveur injoignable. Vérifie ta connexion et réessaie.',
    'تعذّر الاتصال بالخادم. تحقق من الشبكة وأعد المحاولة.',
  ],
  "L'analyse a échoué.": ["L'analyse a échoué.", 'فشل التحليل.'],
  'Aucun panneau reconnu sur cette image.': ['Aucun panneau reconnu sur cette image.', 'لم يتم التعرف على أي علامة في هذه الصورة.'],
  "Aucune image envoyée (champ 'image').": ['Aucune image envoyée.', 'لم يتم إرسال أي صورة.'],
  "Format d'image non supporté.": ["Format d'image non supporté.", 'صيغة الصورة غير مدعومة.'],
  'Image illisible.': ['Image illisible.', 'الصورة غير مقروءة.'],
  'Image trop lourde (10 Mo maximum).': ['Image trop lourde (10 Mo maximum).', 'الصورة كبيرة جدًا (10 ميغابايت كحد أقصى).'],
  "Le fichier envoyé n'est pas une image lisible.": ["Le fichier envoyé n'est pas une image lisible.", 'الملف المرسل ليس صورة مقروءة.'],
  "La reconnaissance n'est pas disponible sur le serveur.": [
    "La reconnaissance n'est pas disponible sur le serveur.",
    'التعرّف على العلامات غير متاح على الخادم.',
  ],
  "Le service d'analyse est très sollicité (quota gratuit atteint). Réessaie dans une minute.": [
    "Le service d'analyse est très sollicité (quota gratuit atteint). Réessaie dans une minute.",
    'خدمة التحليل مزدحمة حاليًا. أعد المحاولة بعد دقيقة.',
  ],
};

// Texte d'un panneau dans la langue choisie.
// Accepte les deux formats du serveur : catalogue (title_ar, meaning_ar...) et résultat (titleAr, meaningAr...).
// Si un texte arabe manque, on garde le français.
export function signText(sign, lang) {
  const titleAr = sign.titleAr ?? sign.title_ar;
  const meaningAr = sign.meaningAr ?? sign.meaning_ar;
  const tipsAr = sign.tipsAr ?? sign.tips_ar;
  const ar = lang === 'AR';
  return {
    title: ar && titleAr ? titleAr : sign.title,
    other: ar ? sign.title : titleAr, // l'autre langue, affichée en petit sous le titre
    meaning: ar && meaningAr ? meaningAr : sign.meaning,
    tips: ar && tipsAr?.length ? tipsAr : sign.tips || [],
  };
}

const KEY = 'fahmni_lang';

// Sur le web, SecureStore n'existe pas : on utilise localStorage
const loadLang = () => {
  if (Platform.OS === 'web') {
    try {
      return Promise.resolve(window.localStorage.getItem(KEY));
    } catch {
      return Promise.resolve(null);
    }
  }
  return getItem(KEY);
};

const saveLang = (l) => {
  if (Platform.OS === 'web') {
    try {
      window.localStorage.setItem(KEY, l);
    } catch {}
    return;
  }
  setItem(KEY, l);
};

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState('FR');

  useEffect(() => {
    loadLang().then((v) => {
      if (v === 'FR' || v === 'AR') setLangState(v);
    });
  }, []);

  // Web : attribut lang de la page (le sens RTL est géré par les styles des écrans)
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.documentElement.lang = lang === 'AR' ? 'ar' : 'fr';
    }
  }, [lang]);

  const setLang = useCallback((l) => {
    setLangState(l);
    saveLang(l);
  }, []);

  const value = useMemo(() => {
    const isRTL = lang === 'AR';
    const t = (key) => STRINGS[lang][key] ?? STRINGS.FR[key] ?? key;
    return {
      lang,
      setLang,
      toggle: () => setLang(isRTL ? 'FR' : 'AR'),
      t,
      tCat: (cat) => STRINGS[lang][`cat.${cat}`] ?? cat, // catégorie inconnue : affichée telle quelle
      tMsg: (msg) => (msg ? MESSAGES[msg]?.[isRTL ? 1 : 0] ?? msg : msg), // message d'erreur traduit
      isRTL,
      // Styles à ajouter pour suivre le sens de lecture
      dir: {
        text: { textAlign: isRTL ? 'right' : 'left', writingDirection: isRTL ? 'rtl' : 'ltr' },
        row: { flexDirection: isRTL ? 'row-reverse' : 'row' },
        start: { alignSelf: isRTL ? 'flex-end' : 'flex-start' },
        end: { alignSelf: isRTL ? 'flex-start' : 'flex-end' },
        back: isRTL ? 'chevron-forward' : 'chevron-back', // icône du bouton retour
        // L'arabe ne supporte pas l'espacement entre lettres (lettres liées)
        noSpacing: isRTL ? { letterSpacing: 0 } : null,
      },
    };
  }, [lang, setLang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export const useLang = () => useContext(LanguageContext);
