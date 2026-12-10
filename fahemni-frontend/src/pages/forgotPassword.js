// [RESET] Écran "Forgot password" en 2 étapes : e-mail -> code + nouveau mot de passe.
import React, { useMemo, useState } from 'react';
import { View, Text, Pressable, ScrollView, KeyboardAvoidingView, Platform, StyleSheet, StatusBar, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Input from '../components/input';
import Button from '../components/button';
import { validateEmail, validatePassword, validateConfirm } from '../validation';
import { colors } from '../colors';
import { useAppTheme } from '../theme';
import { requestResetCode, resetPassword } from '../passwordReset';

export default function ForgotPasswordScreen({ navigation, route }) {
  const { c, isDark } = useAppTheme();
  const styles = useMemo(() => makeStyles(c), [c]);
  const [step, setStep] = useState(1); // 1 = e-mail, 2 = code + nouveau mot de passe
  const [email, setEmail] = useState(route.params?.email ?? '');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);

  const sendCode = async () => {
    if (loading) return;
    const e = { email: validateEmail(email) };
    setErrors(e);
    setServerError('');
    if (e.email) return;
    setLoading(true);
    try {
      const data = await requestResetCode(email.trim());
      setInfo(data.message);
      setStep(2);
    } catch (err) {
      setErrors(err.fields || {});
      setServerError(err.fields ? '' : err.message);
    } finally {
      setLoading(false);
    }
  };

  const submitNewPassword = async () => {
    if (loading) return;
    const e = {
      code: /^\d{6}$/.test(code.trim()) ? '' : 'Enter the 6-digit code.',
      password: validatePassword(password),
      confirm: validateConfirm(password, confirm),
    };
    setErrors(e);
    setServerError('');
    if (e.code || e.password || e.confirm) return;
    setLoading(true);
    try {
      await resetPassword(email.trim(), code.trim(), password);
      Alert.alert('Password updated', 'You can now log in with your new password.');
      navigation.replace('Login', { email: email.trim() });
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
      <View style={styles.header}>
        <Pressable style={styles.back} onPress={() => (step === 2 ? setStep(1) : navigation.goBack())}>
          <Ionicons name="chevron-back" size={22} color={c.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Forgot Password</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.iconWrap}>
            <Ionicons name={step === 1 ? 'mail-unread-outline' : 'key-outline'} size={44} color={colors.yellow} />
          </View>

          {step === 1 ? (
            <>
              <Text style={styles.title}>Reset your password</Text>
              <Text style={styles.sub}>Enter your account email. We will send you a 6-digit code.</Text>
              <Input label="Email" icon="mail-outline" placeholder="you@example.com" keyboardType="email-address"
                value={email} onChangeText={setEmail} error={errors.email} />
              {!!serverError && <Text style={styles.serverError}>{serverError}</Text>}
              <Button label={loading ? 'Please wait...' : 'Send code'} onPress={sendCode} />
            </>
          ) : (
            <>
              <Text style={styles.title}>Enter the code</Text>
              <Text style={styles.sub}>{info || 'Check your inbox (and spam folder).'}</Text>
              <Text style={styles.email}>{email.trim()}</Text>
              <Input label="Code" icon="keypad-outline" placeholder="123456" keyboardType="number-pad" maxLength={6}
                value={code} onChangeText={setCode} error={errors.code} />
              <Input label="New password" icon="lock-closed-outline" placeholder="At least 8 characters" secure
                value={password} onChangeText={setPassword} error={errors.password} />
              <Input label="Confirm password" icon="lock-closed-outline" placeholder="Repeat the password" secure
                value={confirm} onChangeText={setConfirm} error={errors.confirm} />
              {!!serverError && <Text style={styles.serverError}>{serverError}</Text>}
              <Button label={loading ? 'Please wait...' : 'Change password'} onPress={submitNewPassword} />
              <Pressable onPress={sendCode} style={{ marginTop: 18, alignSelf: 'center' }}>
                <Text style={styles.link}>Resend code</Text>
              </Pressable>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const makeStyles = (c) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: c.bg, paddingHorizontal: 20 },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10 },
    back: { width: 40, height: 40, borderRadius: 20, backgroundColor: c.soft, alignItems: 'center', justifyContent: 'center' },
    headerTitle: { color: c.text, fontSize: 18, fontWeight: '800' },
    scroll: { paddingTop: 20, paddingBottom: 30 },
    iconWrap: {
      alignSelf: 'center', width: 84, height: 84, borderRadius: 42, backgroundColor: c.soft,
      alignItems: 'center', justifyContent: 'center', marginBottom: 20,
    },
    title: { color: c.text, fontSize: 22, fontWeight: '800', textAlign: 'center' },
    sub: { color: c.subtext, fontSize: 14, textAlign: 'center', marginTop: 8, marginBottom: 20, lineHeight: 20 },
    email: { color: c.accentText, fontWeight: '700', textAlign: 'center', marginTop: -10, marginBottom: 18 },
    serverError: { color: colors.red, fontSize: 13, textAlign: 'center', marginBottom: 12 },
    link: { color: c.link, fontWeight: '700', fontSize: 13, textDecorationLine: 'underline' },
  });
