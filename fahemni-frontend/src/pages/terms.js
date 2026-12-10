// [TERMS] Écran "Terms and Conditions" (ouvert depuis l'écran Register).
// À RELIRE avec ton binôme : adaptez les textes (nom de l'université, contact...) avant la soutenance.
import React, { useMemo } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Button from '../components/button';
import { colors } from '../colors';
import { useAppTheme } from '../theme';

const LAST_UPDATE = 'December 2026';

const SECTIONS = [
  {
    title: '1. About FAHEMNI',
    body:
      'FAHEMNI is a student project that helps users recognise road signs. You take a photo of a sign, ' +
      'and the app shows its name (in French and Arabic), its meaning and safety tips.',
  },
  {
    title: '2. Your account',
    body:
      'To use the app you create an account with your name, email and a password. You are responsible ' +
      'for keeping your password secret. Your password is stored encrypted (hashed); nobody can read it.',
  },
  {
    title: '3. Photos and history',
    body:
      'When you scan a sign, the photo is sent to the FAHEMNI server to be analysed by an artificial ' +
      'intelligence model. The photo and the result are saved in your history so you can see them later. ' +
      'Do not photograph people or private information.',
  },
  {
    title: '4. Accuracy of results',
    body:
      'Recognition is done automatically and can be wrong (bad light, distance, unknown sign). FAHEMNI is a ' +
      'learning aid only. It does not replace the official Highway Code, a driving school or your own ' +
      'attention on the road. Never use the app while driving.',
  },
  {
    title: '5. Your data',
    body:
      'Your data is used only to run the app. It is not sold or shared with third parties. Your email is used ' +
      'only to log in and to send you a password reset code when you ask for one.',
  },
  {
    title: '6. Acceptable use',
    body:
      'Do not try to break, overload or misuse the app or its server, and do not create accounts for other people ' +
      'without their permission.',
  },
  {
    title: '7. Changes',
    body:
      'These terms may be updated as the project evolves. Continuing to use the app means you accept the latest version.',
  },
];

export default function TermsScreen({ navigation }) {
  const { c, isDark } = useAppTheme();
  const styles = useMemo(() => makeStyles(c), [c]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <View style={styles.header}>
        <Pressable style={styles.back} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={22} color={c.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Terms and Conditions</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.updated}>Last updated: {LAST_UPDATE}</Text>
        {SECTIONS.map((s) => (
          <View key={s.title} style={styles.card}>
            <Text style={styles.title}>{s.title}</Text>
            <Text style={styles.body}>{s.body}</Text>
          </View>
        ))}
        <Button label="I understand" onPress={() => navigation.goBack()} style={{ marginTop: 10 }} />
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
