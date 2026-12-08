import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import { colors as base } from './colors';
import { getItem, setItem } from './storage';

const dark = {
  bg: base.night,
  surface: '#17395C',
  field: '#1B3B5E',
  text: base.white,
  subtext: '#B8C4D2',
  border: 'rgba(255,255,255,0.18)',
  tabBar: '#0A2038',
  soft: 'rgba(255,255,255,0.1)',
  muted: '#8FA0B3',
  top: '#0A2038',
  track: 'rgba(255,255,255,0.15)',
  accentText: base.yellow, // jaune lisible sur fond sombre
  link: base.yellow,
};

const light = {
  bg: base.mist,
  surface: base.white,
  field: base.mist,
  text: base.night,
  subtext: base.gray,
  border: '#D5DCE5',
  tabBar: base.white,
  soft: 'rgba(16,42,67,0.08)',
  muted: '#8FA0B3',
  top: '#DCE6F2',
  track: '#E3E8EE',
  accentText: '#B7791F', // jaune foncé lisible sur fond clair
  link: base.night,
};

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const system = useColorScheme();
  const [saved, setSaved] = useState(null); // 'dark' | 'light' | null (= suit le téléphone)

  useEffect(() => {
    getItem('fahmni_theme').then((v) => {
      if (v === 'dark' || v === 'light') setSaved(v);
    });
  }, []);

  const mode = saved ?? (system === 'light' ? 'light' : 'dark');
  const isDark = mode === 'dark';

  const setMode = useCallback((m) => {
    setSaved(m);
    setItem('fahmni_theme', m);
  }, []);

  const value = useMemo(
    () => ({ mode, isDark, c: isDark ? dark : light, setMode, toggle: () => setMode(isDark ? 'light' : 'dark') }),
    [mode, isDark, setMode]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useAppTheme = () => useContext(ThemeContext);
