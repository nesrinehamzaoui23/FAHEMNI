import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { getItem, setItem, removeItem } from './storage';
import { getMe } from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  // Appelée après un login réussi : garde le token sur le téléphone
  const signIn = useCallback(async (token, u) => {
    await setItem('fahmni_token', token);
    await setItem('fahmni_user', JSON.stringify(u));
    setUser(u);
  }, []);

  const signOut = useCallback(async () => {
    await removeItem('fahmni_token');
    await removeItem('fahmni_user');
    setUser(null);
  }, []);

  // Appelée au démarrage : retrouve la session. Renvoie true si connecté.
  const restoreSession = useCallback(async () => {
    const token = await getItem('fahmni_token');
    if (!token) return false;
    try {
      const data = await getMe(token);
      setUser(data.user);
      await setItem('fahmni_user', JSON.stringify(data.user));
      return true;
    } catch (e) {
      if (e.status) {
        // le serveur a refusé le token (expiré, invalide, utilisateur supprimé)
        await signOut();
        return false;
      }
      // serveur injoignable : on garde la session locale
      const raw = await getItem('fahmni_user');
      if (raw) {
        setUser(JSON.parse(raw));
        return true;
      }
      return false;
    }
  }, [signOut]);

  const value = useMemo(() => ({ user, signIn, signOut, restoreSession }), [user, signIn, signOut, restoreSession]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
