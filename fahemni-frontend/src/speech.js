// Lecture vocale (bouton « Écouter ») dans la langue choisie.
import { Alert } from 'react-native';
import * as Speech from 'expo-speech';
import { STRINGS } from './i18n';

const NOT_LATIN = '(?![A-Za-zÀ-ÿ])'; // fin d'unité : pas suivie d'une lettre
const NOT_ARABIC = '(?![\\u0600-\\u06FF])';
const BEFORE = '(^|[^A-Za-zÀ-ÿ])'; // début d'unité : pas précédée d'une lettre (marche aussi après un chiffre : "50km")

// Ordre important : km/h avant km.
const RULES = {
  FR: [
    [new RegExp(`${BEFORE}km\\s*/\\s*h${NOT_LATIN}`, 'gi'), '$1 kilomètres par heure '],
    [new RegExp(`${BEFORE}km${NOT_LATIN}`, 'gi'), '$1 kilomètres '],
    [new RegExp(`(\\d)\\s*m${NOT_LATIN}`, 'g'), '$1 mètres '],
    [new RegExp(`(\\d)\\s*t${NOT_LATIN}`, 'g'), '$1 tonnes '],
  ],
  AR: [
    [new RegExp(`كم\\s*/\\s*س${NOT_ARABIC}`, 'g'), ' كيلومتر في الساعة '],
    [new RegExp(`${BEFORE}km\\s*/\\s*h${NOT_LATIN}`, 'gi'), '$1 كيلومتر في الساعة '],
    [new RegExp(`(\\d)\\s*كم${NOT_ARABIC}`, 'g'), '$1 كيلومتر '],
    [new RegExp(`${BEFORE}km${NOT_LATIN}`, 'gi'), '$1 كيلومتر '],
    [new RegExp(`(\\d)\\s*م${NOT_ARABIC}`, 'g'), '$1 متر '],
    [new RegExp(`(\\d)\\s*m${NOT_LATIN}`, 'g'), '$1 متر '],
    [new RegExp(`(\\d)\\s*t${NOT_LATIN}`, 'g'), '$1 طن '],
  ],
};

// Uniquement pour le texte envoyé à la voix : "50 km/h" -> "50 kilomètres par heure".
export function normalizeForSpeech(text, lang) {
  let out = String(text ?? '');
  for (const [re, rep] of RULES[lang] || RULES.FR) out = out.replace(re, rep);
  return out.replace(/\s+([.,;:!?،])/g, '$1').replace(/\s{2,}/g, ' ').trim();
}

const norm = (l) => (l || '').toLowerCase().replace('_', '-');

// Les voix se chargent parfois après le démarrage (web : événement voiceschanged) : on réessaie un peu.
let voices = [];
async function getVoices() {
  for (let i = 0; i < 5 && !voices.length; i++) {
    try {
      voices = (await Speech.getAvailableVoicesAsync()) || [];
    } catch {
      return [];
    }
    if (!voices.length) await new Promise((r) => setTimeout(r, 300));
  }
  return voices;
}

/**
 * Lit le texte dans la langue choisie ('FR' | 'AR').
 * callbacks : onStart, onEnd (fin, arrêt ou erreur). Renvoie false si la lecture n'a pas pu démarrer.
 */
export async function speak(text, lang, { onStart, onEnd } = {}) {
  await Speech.stop(); // coupe la lecture en cours (évite que les voix se chevauchent)

  const wanted = lang === 'AR' ? 'ar-sa' : 'fr-fr';
  const prefix = wanted.slice(0, 2);
  const list = await getVoices();
  const matches = list.filter((v) => norm(v.language).startsWith(prefix));

  // Liste des voix connue mais aucune voix arabe : message clair plutôt qu'un silence
  if (lang === 'AR' && list.length && !matches.length) {
    Alert.alert(STRINGS.AR['voice.missingTitle'], STRINGS.AR['voice.missingAr']);
    onEnd?.();
    return false;
  }

  const voice = matches.find((v) => norm(v.language) === wanted) || matches[0];
  Speech.speak(normalizeForSpeech(text, lang), {
    language: voice?.language || (lang === 'AR' ? 'ar-SA' : 'fr-FR'),
    voice: voice?.identifier,
    onStart,
    onDone: onEnd,
    onStopped: onEnd,
    onError: onEnd,
  });
  return true;
}

export const stop = () => Speech.stop();
