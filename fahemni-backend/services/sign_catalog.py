"""Catalogue des 47 panneaux reconnus par le modele YOLO.

Pour chaque classe (meme ordre que models/yolo_classes.json) :
  short   : texte court affiche dans le rond de l'ecran Resultat
  title   : titre en francais
  title_ar: titre en arabe
  meaning : signification
  tips    : conseils (liste, peut etre vide)
  meaning_ar / tips_ar : signification et conseils en arabe

A RELIRE : les textes ont ete rediges pour le projet, verifiez-les avant la soutenance.
"""
import json
import os

_BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_CLASSES_FILE = os.path.join(_BASE, "models", "yolo_classes.json")


def _speed(v):
    return {
        "short": str(v),
        "title": f"Limitation de vitesse à {v} km/h",
        "title_ar": f"تحديد السرعة بـ {v} كم/س",
        "meaning": f"Interdiction de dépasser {v} km/h à partir de ce panneau, "
                   "jusqu'à un panneau de fin de limitation ou de nouvelle vitesse.",
        "tips": ["Dépasser la limite expose à une amende et augmente le risque d'accident."],
        "meaning_ar": f"يُمنع تجاوز سرعة {v} كم/س ابتداءً من هذه العلامة، "
                      "إلى غاية علامة نهاية التحديد أو علامة سرعة جديدة.",
        "tips_ar": ["تجاوز السرعة المحددة يعرّضك لخطية ويزيد من خطر الحوادث."],
    }


# Cle = "raw" de yolo_classes.json
CATALOG = {
    "Att-STOP": {
        "short": "STOP", "title": "Arrêt obligatoire (STOP)", "title_ar": "قف",
        "meaning": "Arrêt complet obligatoire à la ligne, puis céder le passage aux véhicules de la route abordée.",
        "tips": ["L'arrêt doit être total, même si la route semble libre."],
        "meaning_ar": "توقف تام إجباري عند الخط، ثم إفساح الطريق للعربات القادمة على الطريق التي ستدخلها.",
        "tips_ar": ["يجب أن يكون التوقف تامًا حتى وإن بدت الطريق خالية."],
    },
    "Att-cedez le passage": {
        "short": "▽", "title": "Cédez le passage", "title_ar": "أفسح الطريق",
        "meaning": "Céder le passage aux véhicules circulant sur la route que vous allez emprunter.",
        "tips": ["L'arrêt n'est obligatoire que si un véhicule arrive."],
        "meaning_ar": "إفساح الطريق للعربات التي تسير على الطريق التي ستسلكها.",
        "tips_ar": ["التوقف ليس إجباريًا إلا إذا كانت هناك عربة قادمة."],
    },
    "Att-danger": {
        "short": "!", "title": "Autres dangers", "title_ar": "خطر",
        "meaning": "Signale un danger particulier. Ralentir et redoubler d'attention.",
        "tips": [],
        "meaning_ar": "تشير إلى خطر خاص. خفّف السرعة وضاعف الانتباه.",
        "tips_ar": [],
    },
    "Att-eboulement": {
        "short": "!", "title": "Risque d'éboulement", "title_ar": "خطر تساقط الصخور",
        "meaning": "Des pierres ou des rochers peuvent tomber ou se trouver sur la chaussée.",
        "tips": ["Ne pas s'arrêter dans la zone signalée."],
        "meaning_ar": "قد تتساقط حجارة أو صخور أو توجد على الطريق.",
        "tips_ar": ["لا تتوقف في المنطقة المشار إليها."],
    },
    "Att-intersection ou vous etes prioritaire": {
        "short": "+", "title": "Intersection où vous êtes prioritaire", "title_ar": "تقاطع لك فيه الأولوية",
        "meaning": "Vous avez la priorité à la prochaine intersection sur les routes venant de droite et de gauche.",
        "tips": ["Restez prudent : un autre conducteur peut ne pas respecter la priorité."],
        "meaning_ar": "لك الأولوية في التقاطع القادم على الطرق القادمة من اليمين ومن اليسار.",
        "tips_ar": ["ابقَ حذرًا: قد لا يحترم سائق آخر الأولوية."],
    },
    "Att-passage animaux sauvages": {
        "short": "!", "title": "Passage d'animaux sauvages", "title_ar": "ممر حيوانات برية",
        "meaning": "Des animaux sauvages peuvent traverser la route.",
        "tips": ["Soyez particulièrement vigilant la nuit."],
        "meaning_ar": "قد تعبر حيوانات برية الطريق.",
        "tips_ar": ["كن يقظًا بشكل خاص في الليل."],
    },
    "Att-passage enfants": {
        "short": "!", "title": "Passage d'enfants", "title_ar": "ممر أطفال",
        "meaning": "Zone fréquentée par des enfants (école, terrain de jeux). Ralentir.",
        "tips": ["Les enfants peuvent surgir brusquement entre les voitures."],
        "meaning_ar": "منطقة يرتادها الأطفال (مدرسة، ملعب). خفّف السرعة.",
        "tips_ar": ["قد يظهر الأطفال فجأة بين السيارات."],
    },
    "Att-passage pietons": {
        "short": "!", "title": "Passage piétons (danger)", "title_ar": "ممر الراجلين",
        "meaning": "Annonce un passage pour piétons. Ralentir et être prêt à s'arrêter.",
        "tips": ["Le piéton engagé sur le passage est prioritaire."],
        "meaning_ar": "تنبيه إلى ممر للراجلين. خفّف السرعة وكن مستعدًا للتوقف.",
        "tips_ar": ["الراجل الذي دخل الممر له الأولوية."],
    },
    "Att-ralentisseurs": {
        "short": "!", "title": "Ralentisseur", "title_ar": "مخفض السرعة",
        "meaning": "Annonce un dos-d'âne ou un ralentisseur sur la chaussée.",
        "tips": ["Ralentir avant l'obstacle pour ne pas abîmer le véhicule."],
        "meaning_ar": "تنبيه إلى وجود مخفض سرعة على الطريق.",
        "tips_ar": ["خفّف السرعة قبل الحاجز حتى لا تتضرر العربة."],
    },
    "Att-rond point": {
        "short": "↻", "title": "Carrefour giratoire", "title_ar": "ملتقى دائري",
        "meaning": "Annonce un rond-point. Céder le passage aux véhicules déjà engagés dans l'anneau.",
        "tips": [],
        "meaning_ar": "تنبيه إلى ملتقى دائري. أفسح الطريق للعربات التي دخلت الملتقى.",
        "tips_ar": [],
    },
    "Att-route a double voie": {
        "short": "⇅", "title": "Circulation dans les deux sens", "title_ar": "طريق ذو اتجاهين",
        "meaning": "La route passe à une circulation dans les deux sens. Attention aux véhicules en face.",
        "tips": [],
        "meaning_ar": "تتحول الطريق إلى حركة مرور في الاتجاهين. انتبه للعربات القادمة من الأمام.",
        "tips_ar": [],
    },
    "Att-route glissante": {
        "short": "!", "title": "Chaussée glissante", "title_ar": "طريق زلق",
        "meaning": "La chaussée peut être glissante (pluie, huile, gravillons).",
        "tips": ["Réduire la vitesse et augmenter les distances de sécurité."],
        "meaning_ar": "قد تكون الطريق زلقة (مطر، زيت، حصى).",
        "tips_ar": ["خفّف السرعة وزِد في مسافة الأمان."],
    },
    "Att-route prioritaire": {
        "short": "◆", "title": "Route prioritaire", "title_ar": "طريق ذو أولوية",
        "meaning": "Vous circulez sur une route prioritaire : les véhicules des routes transversales doivent vous céder le passage.",
        "tips": [],
        "meaning_ar": "أنت تسير على طريق ذات أولوية: يجب على العربات القادمة من الطرق المتقاطعة أن تفسح لك الطريق.",
        "tips_ar": [],
    },
    "Att-succession de virages": {
        "short": "≀", "title": "Succession de virages", "title_ar": "منعرجات متتالية",
        "meaning": "Plusieurs virages se suivent. Adapter la vitesse.",
        "tips": ["Ne pas dépasser dans cette zone."],
        "meaning_ar": "عدة منعرجات متتالية. لائم سرعتك.",
        "tips_ar": ["لا تتجاوز في هذه المنطقة."],
    },
    "Att-travaux": {
        "short": "!", "title": "Travaux", "title_ar": "أشغال",
        "meaning": "Des travaux sont en cours sur la route. Ralentir et suivre la signalisation temporaire.",
        "tips": ["Attention aux ouvriers et aux engins."],
        "meaning_ar": "توجد أشغال على الطريق. خفّف السرعة واتبع الإشارات المؤقتة.",
        "tips_ar": ["انتبه للعمال وللآلات."],
    },
    "Att-virage a droite": {
        "short": "↱", "title": "Virage à droite", "title_ar": "منعرج نحو اليمين",
        "meaning": "Annonce un virage dangereux à droite.",
        "tips": ["Ralentir avant d'entrer dans le virage."],
        "meaning_ar": "تنبيه إلى منعرج خطير نحو اليمين.",
        "tips_ar": ["خفّف السرعة قبل دخول المنعرج."],
    },
    "Att-virage a gauche": {
        "short": "↰", "title": "Virage à gauche", "title_ar": "منعرج نحو اليسار",
        "meaning": "Annonce un virage dangereux à gauche.",
        "tips": ["Ralentir avant d'entrer dans le virage."],
        "meaning_ar": "تنبيه إلى منعرج خطير نحو اليسار.",
        "tips_ar": ["خفّف السرعة قبل دخول المنعرج."],
    },
    "Feu rouge": {
        "short": "●", "title": "Feu rouge", "title_ar": "الضوء الأحمر",
        "meaning": "Arrêt obligatoire avant la ligne d'arrêt ou le feu.",
        "tips": ["Griller un feu rouge est une infraction grave."],
        "meaning_ar": "توقف إجباري قبل خط التوقف أو الضوء.",
        "tips_ar": ["تجاوز الضوء الأحمر مخالفة خطيرة."],
    },
    "Feu vert": {
        "short": "●", "title": "Feu vert", "title_ar": "الضوء الأخضر",
        "meaning": "Le passage est autorisé, à condition que la voie soit libre.",
        "tips": ["Ne pas s'engager si le carrefour est encombré."],
        "meaning_ar": "المرور مسموح، بشرط أن تكون الطريق خالية.",
        "tips_ar": ["لا تدخل التقاطع إذا كان مزدحمًا."],
    },
    "Indic-autoroute": {
        "short": "A", "title": "Autoroute", "title_ar": "طريق سيار",
        "meaning": "Début d'autoroute : les règles particulières de l'autoroute s'appliquent.",
        "tips": ["Piétons, vélos et véhicules lents y sont interdits."],
        "meaning_ar": "بداية الطريق السيارة: تُطبَّق القواعد الخاصة بالطريق السيارة.",
        "tips_ar": ["يُمنع فيها الراجلون والدراجات والعربات البطيئة."],
    },
    "Indic-circulation a sens unique": {
        "short": "→", "title": "Sens unique", "title_ar": "اتجاه وحيد",
        "meaning": "La route est à sens unique dans la direction indiquée.",
        "tips": [],
        "meaning_ar": "الطريق ذات اتجاه وحيد في الاتجاه المشار إليه.",
        "tips_ar": [],
    },
    "Indic-parking": {
        "short": "P", "title": "Parking", "title_ar": "موقف السيارات",
        "meaning": "Indique un lieu aménagé pour le stationnement.",
        "tips": [],
        "meaning_ar": "تشير إلى مكان مهيأ لوقوف السيارات.",
        "tips_ar": [],
    },
    "Indic-passage pietons": {
        "short": "⚐", "title": "Passage pour piétons", "title_ar": "ممر الراجلين",
        "meaning": "Indique l'emplacement d'un passage pour piétons.",
        "tips": ["Le piéton engagé sur le passage est prioritaire."],
        "meaning_ar": "تشير إلى موقع ممر للراجلين.",
        "tips_ar": ["الراجل الذي دخل الممر له الأولوية."],
    },
    "Indic-station bus": {
        "short": "BUS", "title": "Arrêt de bus", "title_ar": "محطة الحافلات",
        "meaning": "Indique un arrêt d'autobus. Le stationnement y est interdit.",
        "tips": ["Attention aux piétons qui descendent du bus."],
        "meaning_ar": "تشير إلى محطة حافلات. يُمنع الوقوف فيها.",
        "tips_ar": ["انتبه للراجلين النازلين من الحافلة."],
    },
    "Inter-arret et stationnement": {
        "short": "✕", "title": "Arrêt et stationnement interdits", "title_ar": "ممنوع التوقف والوقوف",
        "meaning": "Il est interdit de s'arrêter et de stationner à partir de ce panneau.",
        "tips": [],
        "meaning_ar": "يُمنع التوقف والوقوف ابتداءً من هذه العلامة.",
        "tips_ar": [],
    },
    "Inter-de depasser": {
        "short": "⇉", "title": "Interdiction de dépasser", "title_ar": "ممنوع التجاوز",
        "meaning": "Interdiction de dépasser les véhicules à moteur autres que les deux-roues.",
        "tips": [],
        "meaning_ar": "يُمنع تجاوز العربات ذات المحرك باستثناء العربات ذات العجلتين.",
        "tips_ar": [],
    },
    "Inter-de faire demi-tour": {
        "short": "↶", "title": "Demi-tour interdit", "title_ar": "ممنوع الدوران إلى الخلف",
        "meaning": "Il est interdit de faire demi-tour jusqu'à la prochaine intersection.",
        "tips": [],
        "meaning_ar": "يُمنع الدوران إلى الخلف إلى غاية التقاطع القادم.",
        "tips_ar": [],
    },
    "Inter-de tourner a droite": {
        "short": "↱", "title": "Interdiction de tourner à droite", "title_ar": "ممنوع الانعطاف يمينا",
        "meaning": "Il est interdit de tourner à droite à la prochaine intersection.",
        "tips": [],
        "meaning_ar": "يُمنع الانعطاف يمينًا في التقاطع القادم.",
        "tips_ar": [],
    },
    "Inter-de tourner a gauche": {
        "short": "↰", "title": "Interdiction de tourner à gauche", "title_ar": "ممنوع الانعطاف يسارا",
        "meaning": "Il est interdit de tourner à gauche à la prochaine intersection.",
        "tips": [],
        "meaning_ar": "يُمنع الانعطاف يسارًا في التقاطع القادم.",
        "tips_ar": [],
    },
    "Inter-sens": {
        "short": "—", "title": "Sens interdit", "title_ar": "اتجاه ممنوع",
        "meaning": "Accès interdit à tous les véhicules dans ce sens.",
        "tips": ["Emprunter un sens interdit est très dangereux."],
        "meaning_ar": "يُمنع الدخول على جميع العربات في هذا الاتجاه.",
        "tips_ar": ["الدخول في اتجاه ممنوع خطير جدًا."],
    },
    "Inter-stationnement": {
        "short": "P", "title": "Stationnement interdit", "title_ar": "ممنوع الوقوف",
        "meaning": "Le stationnement est interdit, mais l'arrêt bref reste autorisé.",
        "tips": [],
        "meaning_ar": "يُمنع الوقوف، لكن التوقف القصير مسموح.",
        "tips_ar": [],
    },
    "Inter-vitesse limitee a -100km-h-": _speed(100),
    "Inter-vitesse limitee a -120km-h-": _speed(120),
    "Inter-vitesse limitee a -20km-h-": _speed(20),
    "Inter-vitesse limitee a -30km-h-": _speed(30),
    "Inter-vitesse limitee a -40km-h-": _speed(40),
    "Inter-vitesse limitee a -50km-h-": _speed(50),
    "Inter-vitesse limitee a -60km-h-": _speed(60),
    "Inter-vitesse limitee a -80km-h-": _speed(80),
    "Oblig-continuez a droite": {
        "short": "↘", "title": "Contournement obligatoire par la droite", "title_ar": "إجباري المرور على اليمين",
        "meaning": "Obligation de passer à droite de l'obstacle ou du panneau.",
        "tips": [],
        "meaning_ar": "إجبارية المرور على يمين الحاجز أو العلامة.",
        "tips_ar": [],
    },
    "Oblig-continuez a gauche": {
        "short": "↙", "title": "Contournement obligatoire par la gauche", "title_ar": "إجباري المرور على اليسار",
        "meaning": "Obligation de passer à gauche de l'obstacle ou du panneau.",
        "tips": [],
        "meaning_ar": "إجبارية المرور على يسار الحاجز أو العلامة.",
        "tips_ar": [],
    },
    "Oblig-continuez tout droit": {
        "short": "↑", "title": "Direction obligatoire tout droit", "title_ar": "إجباري الاتجاه إلى الأمام",
        "meaning": "Obligation de continuer tout droit à la prochaine intersection.",
        "tips": [],
        "meaning_ar": "إجبارية مواصلة السير إلى الأمام في التقاطع القادم.",
        "tips_ar": [],
    },
    "Oblig-continuez tout droit ou tournez a droite": {
        "short": "↑↱", "title": "Tout droit ou à droite obligatoire", "title_ar": "إجباري إلى الأمام أو اليمين",
        "meaning": "Seules les directions tout droit et à droite sont autorisées.",
        "tips": [],
        "meaning_ar": "لا يُسمح إلا بالاتجاه إلى الأمام أو إلى اليمين.",
        "tips_ar": [],
    },
    "Oblig-continuez tout droit ou tournez a gauche": {
        "short": "↰↑", "title": "Tout droit ou à gauche obligatoire", "title_ar": "إجباري إلى الأمام أو اليسار",
        "meaning": "Seules les directions tout droit et à gauche sont autorisées.",
        "tips": [],
        "meaning_ar": "لا يُسمح إلا بالاتجاه إلى الأمام أو إلى اليسار.",
        "tips_ar": [],
    },
    "Oblig-tournez a droite": {
        "short": "↱", "title": "Obligation de tourner à droite", "title_ar": "إجباري الانعطاف يمينا",
        "meaning": "Obligation de tourner à droite à la prochaine intersection.",
        "tips": [],
        "meaning_ar": "إجبارية الانعطاف يمينًا في التقاطع القادم.",
        "tips_ar": [],
    },
    "Oblig-tournez a gauche": {
        "short": "↰", "title": "Obligation de tourner à gauche", "title_ar": "إجباري الانعطاف يسارا",
        "meaning": "Obligation de tourner à gauche à la prochaine intersection.",
        "tips": [],
        "meaning_ar": "إجبارية الانعطاف يسارًا في التقاطع القادم.",
        "tips_ar": [],
    },
    "Oblig-tournez le rond point": {
        "short": "↻", "title": "Sens giratoire obligatoire", "title_ar": "إجباري الدوران حول الملتقى",
        "meaning": "Obligation de tourner autour du rond-point dans le sens indiqué.",
        "tips": [],
        "meaning_ar": "إجبارية الدوران حول الملتقى الدائري في الاتجاه المشار إليه.",
        "tips_ar": [],
    },
}


def load_classes():
    """Liste des classes YOLO (id, raw, category, label_fr)."""
    with open(_CLASSES_FILE, encoding="utf-8") as f:
        return json.load(f)


_CLASSES = {c["id"]: c for c in load_classes()}


def class_info(class_id):
    """Renvoie la classe + ses textes. Ne plante jamais (textes par defaut si absent)."""
    cls = _CLASSES.get(class_id, {"id": class_id, "raw": f"classe-{class_id}", "category": "Autre",
                                  "label_fr": f"classe {class_id}"})
    info = CATALOG.get(cls["raw"], {})
    return {
        "class_id": cls["id"],
        "raw": cls["raw"],
        "category": cls["category"],
        "short": info.get("short", "?"),
        "title": info.get("title", cls["label_fr"]),
        "title_ar": info.get("title_ar", ""),
        "meaning": info.get("meaning", ""),
        "tips": info.get("tips", []),
        "meaning_ar": info.get("meaning_ar", ""),
        "tips_ar": info.get("tips_ar", []),
    }


def all_signs():
    return [class_info(cid) for cid in sorted(_CLASSES)]
