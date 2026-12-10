import React, { useMemo, useState } from 'react';
import {
  View, Text, Pressable, ScrollView, ImageBackground, KeyboardAvoidingView, Platform, StyleSheet, StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LogoMark from '../components/logoMark';
import Input from '../components/input';
import Button from '../components/button';
import { validateEmail, validatePassword } from '../validation';
import { colors } from '../colors';
import { login } from '../api';
import { useAuth } from '../auth';
import { useAppTheme } from '../theme';
import { useLang } from '../i18n';
import LangSwitch from '../components/langSwitch';

export default function LoginScreen({ navigation, route }) {
  const { c } = useAppTheme();
  const { t, tMsg, dir } = useLang();
  const { signIn } = useAuth();
  const styles = useMemo(() => makeStyles(c), [c]);
  const registered = route.params?.registered; // vient de l'écran Register
  const [email, setEmail] = useState(route.params?.email ?? '');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const submit = async () => {
    if (loading) return;
    const e = { email: validateEmail(email), password: validatePassword(password) };
    setErrors(e);
    setServerError('');
    if (e.email || e.password) return;

    setLoading(true);
    try {
      const data = await login(email, password);
      await signIn(data.token, data.user); // sauvegarde la session
      navigation.replace('Welcome');
    } catch (err) {
      setErrors(err.fields || {});
      setServerError(err.fields ? '' : err.message); // ex: "Incorrect email or password."
    } finally {
      setLoading(false);
    }
  };

  return (
    <ImageBackground source={require('../../assets/login-bg.jpg')} style={{ flex: 1 }} resizeMode="cover">
      <StatusBar barStyle="light-content" />
      <View style={styles.overlay} />
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <LangSwitch onDark style={{ marginBottom: 16 }} />
            <View style={styles.logo}>
              <LogoMark size={80} />
              <Text style={styles.brand}>FAHEMNI</Text>
            </View>

            <View style={styles.card}>
              <Text style={[styles.title, dir.text]}>{t('login.title')}</Text>
              <Text style={[styles.sub, dir.text]}>{t('login.sub')}</Text>

              {registered && (
                <View style={styles.notice}>
                  <Text style={styles.noticeText}>{t('login.created')}</Text>
                </View>
              )}

              <Input label={t('field.email')} icon="mail-outline" placeholder="you@example.com" keyboardType="email-address"
                value={email} onChangeText={setEmail} error={errors.email} />
              <Input label={t('field.password')} icon="lock-closed-outline" placeholder={t('login.passwordPh')} secure
                value={password} onChangeText={setPassword} error={errors.password} />

              <Pressable style={[styles.forgot, dir.end]} onPress={() => navigation.navigate('ForgotPassword', { email })}>
                <Text style={styles.link}>{t('login.forgot')}</Text>
              </Pressable>
              {!!serverError && <Text style={styles.serverError}>{tMsg(serverError)}</Text>}
              <Button label={loading ? t('wait') : t('login.submit')} onPress={submit} />

              <View style={[styles.row, dir.row]}>
                <Text style={styles.muted}>{t('login.noAccount')}</Text>
                <Pressable onPress={() => navigation.replace('Register')}>
                  <Text style={styles.link}>{t('login.signUp')}</Text>
                </Pressable>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ImageBackground>
  );
}

const makeStyles = (c) =>
  StyleSheet.create({
    overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(16,42,67,0.82)' },
    scroll: { flexGrow: 1, justifyContent: 'center', padding: 22 },
    logo: { alignItems: 'center', marginBottom: 22 },
    brand: { color:colors.night, fontSize: 24, fontWeight: '800', letterSpacing: 2, marginTop: 6 },
    card: { backgroundColor: c.surface, borderRadius: 24, padding: 22 },
    title: { fontSize: 22, fontWeight: '800', color: c.text },
    sub: { color: c.subtext, fontSize: 13, marginTop: 4, marginBottom: 20 },
    notice: { backgroundColor: 'rgba(46,139,87,0.15)', borderRadius: 10, padding: 10, marginBottom: 14 },
    noticeText: { color: colors.green, fontSize: 13, fontWeight: '600', textAlign: 'center' },
    forgot: { alignSelf: 'flex-end', marginBottom: 18 },
    link: { color: c.link, fontWeight: '700', fontSize: 13, textDecorationLine: 'underline' },
    muted: { color: c.subtext, fontSize: 13 },
    row: { flexDirection: 'row', justifyContent: 'center', marginTop: 18 },
    serverError: { color: colors.red, fontSize: 13, textAlign: 'center', marginBottom: 12 },
  });
