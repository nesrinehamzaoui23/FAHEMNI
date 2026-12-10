import React, { useEffect, useMemo, useRef } from 'react';
import { View, Text, Animated, StyleSheet, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import LogoMark from '../components/logoMark';
import ScanFrame from '../components/scanFrame';
import { colors } from '../colors';
import { useAppTheme } from '../theme';
import { useAuth } from '../auth';
import { useLang } from '../i18n';

export default function SplashScreen({ navigation }) {
  const { c, isDark } = useAppTheme();
  const { t, isRTL } = useLang();
  const { restoreSession } = useAuth();
  const styles = useMemo(() => makeStyles(c), [c]);
  const fade = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.85)).current;
  const bar = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, friction: 6, useNativeDriver: true }),
    ]).start();
    Animated.timing(bar, { toValue: 1, duration: 2400, useNativeDriver: false }).start();

    // Attend l'animation ET la vérification de la session sauvegardée
    let cancelled = false;
    Promise.all([restoreSession(), new Promise((r) => setTimeout(r, 2800))]).then(([loggedIn]) => {
      if (!cancelled) navigation.replace(loggedIn ? 'Scan' : 'Login');
    });
    return () => {
      cancelled = true;
    };
  }, [fade, scale, bar, navigation, restoreSession]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <Animated.View style={[styles.center, { opacity: fade, transform: [{ scale }] }]}>
        <ScanFrame size={190}>
          <LogoMark size={110} />
        </ScanFrame>
        <Text style={styles.title}>FAHEMNI</Text>
        <Text style={[styles.slogan, { writingDirection: isRTL ? 'rtl' : 'ltr' }]}>{t('splash.slogan')}</Text>
        <View style={styles.icons}>
          <MaterialCommunityIcons name="school-outline" size={22} color={c.muted} />
          <MaterialCommunityIcons name="robot-happy-outline" size={22} color={c.accentText} />
          <MaterialCommunityIcons name="lightbulb-on-outline" size={22} color={c.muted} />
        </View>
      </Animated.View>

      <View style={styles.track}>
        <Animated.View
          style={[styles.fill, { width: bar.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]}
        />
      </View>
    </SafeAreaView>
  );
}

const makeStyles = (c) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center' },
    center: { alignItems: 'center' },
    title: { color: c.text, fontSize: 30, fontWeight: '800', letterSpacing: 2, marginTop: 24 },
    slogan: { color: c.subtext, fontSize: 18, marginTop: 8, writingDirection: 'rtl' },
    icons: { flexDirection: 'row', gap: 18, marginTop: 22 },
    track: { position: 'absolute', bottom: 70, width: 160, height: 5, borderRadius: 3, backgroundColor: c.soft, overflow: 'hidden' },
    fill: { height: '100%', backgroundColor: colors.yellow, borderRadius: 3 },
  });
