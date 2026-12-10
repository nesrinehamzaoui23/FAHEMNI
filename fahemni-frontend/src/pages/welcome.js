import React, { useMemo } from 'react';
import { View, Text, Pressable, StyleSheet, StatusBar } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import LogoMark from '../components/logoMark';
import Button from '../components/button';
import { useAppTheme } from '../theme';
import { useLang } from '../i18n';
import LangSwitch from '../components/langSwitch';

// text = clé de traduction (src/i18n.js)
const FEATURES = [
  { icon: 'scan-outline', text: 'welcome.f1' },
  { icon: 'checkmark-circle-outline', text: 'welcome.f2' },
  { icon: 'volume-medium-outline', text: 'welcome.f3' },
];

export default function WelcomeScreen({ navigation }) {
  const { c, isDark } = useAppTheme();
  const { t, dir } = useLang();
  const styles = useMemo(() => makeStyles(c), [c]);
  const insets = useSafeAreaInsets();
  const go = () => navigation.replace('Scan');

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      {/* Sélecteur flottant : il ne pousse plus le logo vers le bas */}
      <View style={[styles.langBar, { top: insets.top + 10 }]}>
        <LangSwitch />
      </View>
      <View style={styles.hero}>
        <LogoMark size={110} />
        <Text style={styles.title}>FAHEMNI</Text>
        <Text style={styles.tagline}>{t('welcome.tagline')}</Text>
      </View>

      <View style={styles.features}>
        {FEATURES.map((f) => (
          <View key={f.text} style={[styles.row, dir.row]}>
            <View style={styles.iconBox}>
              <Ionicons name={f.icon} size={20} color={c.accentText} />
            </View>
            <Text style={[styles.featureText, dir.text]}>{t(f.text)}</Text>
          </View>
        ))}
      </View>

      <View style={styles.footer}>
        <Button label={t('welcome.start')} onPress={go} style={{ alignSelf: 'stretch' }} />
        <Pressable onPress={go} style={{ marginTop: 18 }}>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const makeStyles = (c) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: c.bg, paddingHorizontal: 24 },
    langBar: { position: 'absolute', left: 0, right: 0, alignItems: 'center', zIndex: 2 },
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
