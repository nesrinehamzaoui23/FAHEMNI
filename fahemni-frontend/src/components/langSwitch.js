// Sélecteur de langue FR | عربي (change la langue de toute l'app, mémorisée).
import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { colors } from '../colors';
import { useAppTheme } from '../theme';
import { useLang } from '../i18n';

const OPTIONS = [
  { code: 'FR', label: 'FR' },
  { code: 'AR', label: 'عربي' },
];

// onDark : à utiliser sur un fond sombre (écran de connexion)
export default function LangSwitch({ style, onDark = false }) {
  const { c } = useAppTheme();
  const { lang, setLang } = useLang();
  const text = onDark ? colors.white : c.text;

  return (
    <View style={[styles.wrap, { borderColor: onDark ? 'rgba(255,255,255,0.4)' : c.border }, style]}>
      {OPTIONS.map((o) => {
        const active = lang === o.code;
        return (
          <Pressable
            key={o.code}
            onPress={() => setLang(o.code)}
            style={[styles.option, active && styles.active]}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
          >
            <Text style={[styles.label, { color: active ? colors.night : text }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  // Toujours FR à gauche, عربي à droite (repère fixe, quelle que soit la langue)
  wrap: { flexDirection: 'row', borderWidth: 1, borderRadius: 18, padding: 2, alignSelf: 'center' },
  option: { paddingHorizontal: 14, paddingVertical: 5, borderRadius: 16 },
  active: { backgroundColor: colors.yellow },
  label: { fontSize: 13, fontWeight: '700' },
});
