// [RESET] Appels serveur pour "Forgot password".
import { API_URL } from './api';

async function post(path, body) {
  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error('Cannot reach the server. Check your network and try again.');
  }
  let data = {};
  try {
    data = await res.json();
  } catch {}
  if (!res.ok) {
    const err = new Error(data.error || 'Something went wrong.');
    err.fields = data.fields;
    err.status = res.status;
    throw err;
  }
  return data;
}

// Étape 1 : demande un code par e-mail
export const requestResetCode = (email) => post('/api/auth/forgot-password', { email });

// Étape 2 : code reçu + nouveau mot de passe
export const resetPassword = (email, code, password) =>
  post('/api/auth/reset-password', { email, code, password });
