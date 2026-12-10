import React, { useMemo, useState } from 'react';
import { View, Text, Pressable, ScrollView, KeyboardAvoidingView, Platform, StyleSheet, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import LogoMark from '../components/logoMark';
import Input from '../components/input';
import Button from '../components/button';
import { validateEmail, validatePassword, validateName, validateConfirm } from '../validation';
import { colors } from '../colors';
import { register } from '../api';
import { useAppTheme } from '../theme';
import { useLang } from '../i18n';
import LangSwitch from '../components/langSwitch';

export default function RegisterScreen({ navigation }) {
  const { c, isDark } = useAppTheme();
  const { t, tMsg, dir, isRTL } = useLang();
  const styles = useMemo(() => makeStyles(c), [c]);
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const set = (key) => (value) => setForm({ ...form, [key]: value });

  const submit = async () => {
    if (loading) return;
    const e = {
      name: validateName(form.name),
      email: validateEmail(form.email),
      password: validatePassword(form.password),
      confirm: validateConfirm(form.password, form.confirm),
      terms: agree ? '' : 'You must accept the Terms and Conditions.',
    };
    setErrors(e);
    setServerError('');
    if (Object.values(e).some(Boolean)) return;

    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      // Compte créé : on envoie vers Login (email déjà rempli)
      navigation.replace('Login', { registered: true, email: form.email.trim() });
    } catch (err) {
      setErrors(err.fields || {});
      setServerError(err.fields ? '' : err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <LangSwitch style={{ marginTop: 6 }} />
          <View style={styles.logo}>
            <LogoMark size={70} />
          </View>

          <View style={styles.card}>
            <Text style={[styles.title, dir.text]}>{t('register.title')}</Text>
            <Text style={[styles.sub, dir.text]}>{t('register.sub')}</Text>

            <Input label={t('register.name')} icon="person-outline" placeholder={t('register.namePh')} autoCapitalize="words"
              value={form.name} onChangeText={set('name')} error={errors.name} />
            <Input label={t('field.email')} icon="mail-outline" placeholder="you@example.com" keyboardType="email-address"
              value={form.email} onChangeText={set('email')} error={errors.email} />
            <Input label={t('field.password')} icon="lock-closed-outline" placeholder={t('register.passwordPh')} secure
              value={form.password} onChangeText={set('password')} error={errors.password} />
            <Input label={t('register.confirm')} icon="shield-checkmark-outline" placeholder={t('register.confirmPh')} secure
              value={form.confirm} onChangeText={set('confirm')} error={errors.confirm} />

            <Pressable style={[styles.check, dir.row]} onPress={() => setAgree(!agree)}>
              <View style={[styles.box, agree && { backgroundColor: colors.yellow, borderColor: colors.yellow }]}>
                {agree && <Ionicons name="checkmark" size={16} color={colors.night} />}
              </View>
              <Text style={[styles.terms, dir.text]}>
                {t('register.agree')}
                <Text style={styles.link} onPress={() => navigation.navigate('Terms')}>{t('register.terms')}</Text>
              </Text>
            </Pressable>
            {!!errors.terms && (
              <Text style={[styles.error, dir.text, isRTL && { marginLeft: 0, marginRight: 4 }]}>{tMsg(errors.terms)}</Text>
            )}
            {!!serverError && <Text style={styles.serverError}>{tMsg(serverError)}</Text>}
            <Button label={loading ? t('wait') : t('register.submit')} onPress={submit} style={{ marginTop: 18 }} />

            <View style={[styles.row, dir.row]}>
              <Text style={styles.muted}>{t('register.haveAccount')}</Text>
              <Pressable onPress={() => navigation.replace('Login')}>
                <Text style={styles.link}>{t('login.submit')}</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const makeStyles = (c) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: c.bg },
    scroll: { padding: 20, paddingBottom: 36 },
    logo: { alignItems: 'center', marginVertical: 16 },
    card: { backgroundColor: c.surface, borderRadius: 24, padding: 22 },
    title: { fontSize: 22, fontWeight: '800', color: c.text },
    sub: { color: c.subtext, fontSize: 13, marginTop: 4, marginBottom: 20 },
    check: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 },
    box: {
      width: 22, height: 22, borderRadius: 6, borderWidth: 1.5, borderColor: c.border,
      backgroundColor: c.field, alignItems: 'center', justifyContent: 'center',
    },
    terms: { flex: 1, color: c.subtext, fontSize: 13 },
    link: { color: c.link, fontWeight: '700', fontSize: 13, textDecorationLine: 'underline' },
    error: { color: colors.red, fontSize: 12, marginTop: 5, marginLeft: 4 },
    muted: { color: c.subtext, fontSize: 13 },
    row: { flexDirection: 'row', justifyContent: 'center', marginTop: 18 },
    serverError: { color: colors.red, fontSize: 13, textAlign: 'center', marginTop: 10 },
  });
