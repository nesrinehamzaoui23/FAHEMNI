// [TERMS] Écran "Terms and Conditions" (ouvert depuis l'écran Register).
// À RELIRE avec ton binôme : adaptez les textes (nom de l'université, contact...) avant la soutenance.
import React, { useMemo } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Button from '../components/button';
import { colors } from '../colors';
import { useAppTheme } from '../theme';
import { useLang } from '../i18n';

// Les textes des conditions (FR / AR) sont dans src/i18n.js (clé 'terms.sections')
export default function TermsScreen({ navigation }) {
  const { c, isDark } = useAppTheme();
  const { t, dir } = useLang();
  const styles = useMemo(() => makeStyles(c), [c]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <View style={[styles.header, dir.row]}>
        <Pressable style={styles.back} onPress={() => navigation.goBack()}>
          <Ionicons name={dir.back} size={22} color={c.text} />
        </Pressable>
        <Text style={styles.headerTitle}>{t('terms.header')}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.updated}>{t('terms.updated')}</Text>
        {t('terms.sections').map((s) => (
          <View key={s.title} style={styles.card}>
            <Text style={[styles.title, dir.text]}>{s.title}</Text>
            <Text style={[styles.body, dir.text]}>{s.body}</Text>
          </View>
        ))}
        <Button label={t('terms.ok')} onPress={() => navigation.goBack()} style={{ marginTop: 10 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (c) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: c.bg, paddingHorizontal: 20 },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10 },
    back: { width: 40, height: 40, borderRadius: 20, backgroundColor: c.soft, alignItems: 'center', justifyContent: 'center' },
    headerTitle: { color: c.text, fontSize: 18, fontWeight: '800' },
    scroll: { paddingTop: 10, paddingBottom: 30 },
    updated: { color: c.subtext, fontSize: 12, marginBottom: 14, textAlign: 'center' },
    card: { backgroundColor: c.surface, borderRadius: 14, padding: 14, marginBottom: 12 },
    title: { color: colors.yellow, fontSize: 15, fontWeight: '800', marginBottom: 6 },
    body: { color: c.text, fontSize: 13, lineHeight: 20 },
  });
