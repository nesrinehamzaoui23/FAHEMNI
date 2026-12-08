import React, { useMemo } from 'react';
import { View, Text, Pressable, StyleSheet, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import LogoMark from '../components/logoMark';
import Button from '../components/button';
import { useAppTheme } from '../theme';

const FEATURES = [
  { icon: 'scan-outline', text: 'Photographie un panneau' },
  { icon: 'checkmark-circle-outline', text: 'Découvre sa signification' },
  { icon: 'volume-medium-outline', text: "Écoute l'explication, en FR ou en arabe" },
];

export default function WelcomeScreen({ navigation }) {
  const { c, isDark } = useAppTheme();
  const styles = useMemo(() => makeStyles(c), [c]);
  const go = () => navigation.replace('Scan');

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <View style={styles.hero}>
        <LogoMark size={110} />
        <Text style={styles.title}>FAHEMNI</Text>
        <Text style={styles.tagline}>Comprends chaque panneau.</Text>
      </View>

      <View style={styles.features}>
        {FEATURES.map((f) => (
          <View key={f.text} style={styles.row}>
            <View style={styles.iconBox}>
              <Ionicons name={f.icon} size={20} color={c.accentText} />
            </View>
            <Text style={styles.featureText}>{f.text}</Text>
          </View>
        ))}
      </View>

      <View style={styles.footer}>
        <Button label="Commencer" onPress={go} style={{ alignSelf: 'stretch' }} />
        <Pressable onPress={go} style={{ marginTop: 18 }}>
          <Text style={styles.skip}>Passer l&apos;introduction</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const makeStyles = (c) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: c.bg, paddingHorizontal: 24 },
    hero: { flex: 1.1, alignItems: 'center', justifyContent: 'center' },
    title: { color: c.text, fontSize: 30, fontWeight: '800', letterSpacing: 2, marginTop: 16 },
    tagline: { color: c.subtext, fontSize: 15, marginTop: 8 },
    features: { gap: 14, marginBottom: 28 },
    row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
    iconBox: { width: 36, height: 36, borderRadius: 8, backgroundColor: c.soft, alignItems: 'center', justifyContent: 'center' },
    featureText: { color: c.text, fontSize: 14, flex: 1 },
    footer: { alignItems: 'center', paddingBottom: 12 },
    skip: { color: c.subtext, fontSize: 13, textDecorationLine: 'underline' },
  });
