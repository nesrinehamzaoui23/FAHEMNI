// [IA] Appels au serveur pour la reconnaissance des panneaux, l'historique et le catalogue.
// Fichier séparé de api.js pour ne pas toucher au code d'authentification.
import { API_URL } from './api';
import { getItem } from './storage';

/**
 * Envoie la photo (uri locale) à POST /api/ai/predict.
 * On utilise XMLHttpRequest car le fetch d'Expo ne gère pas les fichiers { uri, name, type } dans FormData.
 * Renvoie { detected: true, sign, detections } ou { detected: false, message }.
 */
export async function predictSign(uri) {
  const token = await getItem('fahmni_token');

  const name = uri.split('/').pop() || 'photo.jpg';
  const ext = (name.split('.').pop() || 'jpg').toLowerCase();
  const type = ext === 'png' ? 'image/png' : 'image/jpeg';

  const form = new FormData();
  form.append('image', { uri, name: name.includes('.') ? name : 'photo.jpg', type });

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${API_URL}/api/ai/predict`);
    if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    xhr.timeout = 30000; // l'analyse peut prendre quelques secondes

    xhr.onload = () => {
      let data = {};
      try {
        data = JSON.parse(xhr.responseText);
      } catch {}
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(data);
      } else {
        const err = new Error(data.error || "L'analyse a échoué.");
        err.status = xhr.status;
        reject(err);
      }
    };

    const networkError = () => {
      const err = new Error('Cannot reach the server. Check your network and try again.');
      err.network = true;
      reject(err);
    };
    xhr.onerror = networkError;
    xhr.ontimeout = networkError;

    xhr.send(form);
  });
}

// Petite requête GET JSON (fetch marche très bien ici, pas de fichier à envoyer)
async function getJson(path, withToken) {
  const headers = {};
  if (withToken) {
    const token = await getItem('fahmni_token');
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  let res;
  try {
    res = await fetch(`${API_URL}${path}`, { headers });
  } catch {
    const err = new Error('Cannot reach the server. Check your network and try again.');
    err.network = true;
    throw err;
  }
  let data = {};
  try {
    data = await res.json();
  } catch {}
  if (!res.ok) {
    const err = new Error(data.error || 'Something went wrong.');
    err.status = res.status;
    throw err;
  }
  return data;
}

// Historique de l'utilisateur connecté (50 dernières analyses)
export const getHistory = () => getJson('/api/ai/history', true).then((d) => d.history || []);

// Catalogue des 47 panneaux
export const getSigns = () => getJson('/api/ai/signs', false).then((d) => d.signs || []);
