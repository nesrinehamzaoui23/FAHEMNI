// URL du backend : définie dans le fichier .env (EXPO_PUBLIC_API_URL)
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://192.168.1.9:5000';

async function request(path, { method = 'POST', body, token } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000); // coupe après 10 s

  try {
    const headers = {};
    if (body) headers['Content-Type'] = 'application/json';
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    let data = {};
    try {
      data = await res.json();
    } catch {}

    if (!res.ok) {
      const err = new Error(data.error || 'Something went wrong.');
      err.fields = data.fields; // erreurs par champ (email, password...)
      err.status = res.status;
      throw err;
    }
    return data;
  } catch (e) {
    if (e.status) throw e; // le serveur a répondu avec une erreur
    throw new Error('Cannot reach the server. Check your network and try again.');
  } finally {
    clearTimeout(timer);
  }
}

export const login = (email, password) => request('/api/auth/login', { body: { email, password } });

export const register = (name, email, password) =>
  request('/api/auth/register', { body: { name, email, password } });

export const getMe = (token) => request('/api/auth/me', { method: 'GET', token });
