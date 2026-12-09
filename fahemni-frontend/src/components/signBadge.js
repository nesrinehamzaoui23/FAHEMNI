// [IA] Petit rond qui affiche le symbole court d'un panneau ("50", "STOP", "P"...)
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../colors';

// Couleur du bord selon la catégorie du panneau
const BORDER = {
  Interdiction: colors.red,
  Avertissement: colors.red,
  Obligation: '#1D4ED8',
  Indication: '#1D4ED8',
  Feu: colors.night,
};

export default function SignBadge({ value, category, size = 44 }) {
  const text = String(value ?? '?');
  const fontSize = size * (text.length > 3 ? 0.22 : text.length > 2 ? 0.28 : 0.36);
  return (
    <View
      style={[
        styles.outer,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: BORDER[category] ?? colors.gray },
      ]}
    >
      <View style={[styles.inner, { width: size * 0.76, height: size * 0.76, borderRadius: size * 0.38 }]}>
        <Text style={{ fontSize, fontWeight: '800', color: colors.night }} numberOfLines={1}>
          {text}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: { alignItems: 'center', justifyContent: 'center' },
  inner: { backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
});
