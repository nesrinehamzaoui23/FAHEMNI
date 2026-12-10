import React, { useMemo, useRef, useState } from 'react';
import { View, Text, Pressable, StyleSheet, StatusBar, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import ScanFrame from '../components/scanFrame';
import Button from '../components/button';
import Avatar from '../components/avatar';
import { colors } from '../colors';
import { SPEED_50 } from '../signs';
import { useAppTheme } from '../theme';
import { useAuth } from '../auth';
import { predictSign } from '../predict'; // [IA]
import { useLang } from '../i18n';

export default function ScanScreen({ navigation }) {
  const { c, isDark } = useAppTheme();
  const { user } = useAuth();
  const styles = useMemo(() => makeStyles(c), [c]);
  const [permission, requestPermission] = useCameraPermissions();
  const [torch, setTorch] = useState(false);
  const { lang, setLang, t, tMsg, dir } = useLang(); // langue globale (partagée et mémorisée)
  const cameraRef = useRef(null); // [IA]
  const [busy, setBusy] = useState(false); // [IA] analyse en cours

  // [IA] Envoie la photo au serveur puis ouvre l'écran Résultat
  // imageSize = { width, height } de la photo, pour recadrer le panneau détecté
  const analyze = async (uri, imageSize) => {
    setBusy(true);
    try {
      const data = await predictSign(uri);
      if (data.detected) {
        navigation.navigate('Result', { sign: data.sign, lang, imageUri: uri, imageSize });
      } else {
        Alert.alert(t('scan.noSign'), data.message ? tMsg(data.message) : t('scan.noSignMsg'));
      }
    } catch (e) {
      if (e.status === 401) {
        Alert.alert(t('scan.expired'), t('scan.expiredMsg'));
        return;
      }
      // Serveur injoignable ou IA indisponible : l'app ne bloque pas, on propose le mode démo
      Alert.alert(t('scan.failed'), tMsg(e.message), [
        { text: 'OK', style: 'cancel' },
        { text: t('scan.demo'), onPress: () => navigation.navigate('Result', { sign: SPEED_50, lang, imageUri: uri }) },
      ]);
    } finally {
      setBusy(false);
    }
  };

  // Prendre une photo avec la caméra
  const capture = async () => {
    if (busy) return;
    if (!permission?.granted || !cameraRef.current) {
      Alert.alert(t('scan.cameraTitle'), t('scan.cameraAllow'));
      return;
    }
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.7 });
      await analyze(photo.uri, { width: photo.width, height: photo.height });
    } catch {
      Alert.alert(t('error'), t('scan.photoFail'));
    }
  };

  // Importer une photo depuis la galerie
  const pickFromGallery = async () => {
    if (busy) return;
    let res;
    try {
      res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
    } catch {
      Alert.alert(t('error'), t('scan.galleryFail'));
      return;
    }
    if (res.canceled) return;
    const asset = res.assets[0];
    await analyze(asset.uri, { width: asset.width, height: asset.height }); // [IA]
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      {/* Header */}
      <View style={[styles.header, dir.row]}>
        <View style={[styles.brand, dir.row]}>
          <MaterialCommunityIcons name="line-scan" size={22} color={c.accentText} />
          <Text style={styles.brandText}>Fahemni</Text>
        </View>
        <View style={[styles.right, dir.row]}>
          <Pressable style={styles.langBtn} onPress={() => setLang(lang === 'FR' ? 'AR' : 'FR')}>
            <Text style={styles.langText}>{lang === 'FR' ? 'FR | عربي' : 'عربي | FR'}</Text>
          </Pressable>
          <Avatar name={user?.name} onPress={() => navigation.navigate('Profile')} />
        </View>
      </View>

      {/* Caméra */}
      <View style={styles.cameraWrap}>
        {permission?.granted ? (
          <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing="back" enableTorch={torch} />
        ) : (
          <View style={styles.permission}>
            <Text style={styles.permText}>{t('scan.camera')}</Text>
            <Button label={t('scan.allow')} onPress={requestPermission} style={{ paddingHorizontal: 24 }} />
          </View>
        )}

        <View style={styles.frameWrap} pointerEvents="none">
          <ScanFrame size={170} />
          <View style={styles.badge}>
            {busy ? (
              <ActivityIndicator size="small" color={colors.night} />
            ) : (
              <Text style={styles.badgeText}>{t('scan.aim')}</Text>
            )}
          </View>
        </View>
      </View>

      <Text style={styles.hint}>{t('scan.hint')}</Text>

      {/* Contrôles */}
      <View style={styles.controls}>
        <Pressable style={styles.roundBtn} onPress={pickFromGallery}>
          <Ionicons name="image-outline" size={22} color={c.text} />
        </Pressable>
        <Pressable onPress={capture} disabled={busy} style={[styles.shutterOuter, busy && { opacity: 0.5 }]}>
          <View style={styles.shutterInner} />
        </Pressable>
        <Pressable style={styles.roundBtn} onPress={() => setTorch(!torch)}>
          <Ionicons name={torch ? 'flash' : 'flash-outline'} size={22} color={c.accentText} />
        </Pressable>
      </View>

      {/* Barre d'onglets */}
      <View style={[styles.tabs, dir.row]}>
        <Tab styles={styles} c={c} icon="scan" label={t('tab.scan')} active />
        <Tab styles={styles} c={c} icon="grid-outline" label={t('tab.signs')} onPress={() => navigation.navigate('Signs')} />
        <Tab styles={styles} c={c} icon="time-outline" label={t('tab.history')} onPress={() => navigation.navigate('History')} />
      </View>
    </SafeAreaView>
  );
}

function Tab({ icon, label, active, onPress, styles, c }) {
  // [IA] onglet cliquable
  return (
    <Pressable style={styles.tab} onPress={onPress} disabled={!onPress}>
      <Ionicons name={icon} size={20} color={active ? c.accentText : c.muted} />
      <Text style={[styles.tabText, active && { color: c.accentText }]}>{label}</Text>
    </Pressable>
  );
}

const makeStyles = (c) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: c.bg },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingVertical: 10,
    },
    brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    brandText: { color: c.text, fontSize: 18, fontWeight: '800' },
    right: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    langBtn: { borderWidth: 1, borderColor: c.border, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 },
    langText: { color: c.text, fontSize: 12 },
    cameraWrap: {
      flex: 1,
      marginHorizontal: 16,
      borderRadius: 20,
      overflow: 'hidden',
      backgroundColor: '#1B3B5E',
      alignItems: 'center',
      justifyContent: 'center',
    },
    permission: { alignItems: 'center', gap: 14, padding: 20 },
    permText: { color: colors.white, textAlign: 'center' },
    frameWrap: { alignItems: 'center' },
    badge: { backgroundColor: colors.yellow, borderRadius: 6, paddingHorizontal: 10, paddingVertical: 4, marginTop: 14 },
    badgeText: { color: colors.night, fontWeight: '700', fontSize: 12 },
    hint: { color: c.subtext, textAlign: 'center', marginVertical: 12, fontSize: 13 },
    controls: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      alignItems: 'center',
      paddingHorizontal: 30,
      marginBottom: 14,
    },
    roundBtn: { width: 48, height: 48, borderRadius: 24, backgroundColor: c.soft, alignItems: 'center', justifyContent: 'center' },
    shutterOuter: {
      width: 76,
      height: 76,
      borderRadius: 38,
      borderWidth: 4,
      borderColor: colors.yellow,
      alignItems: 'center',
      justifyContent: 'center',
    },
    shutterInner: { width: 58, height: 58, borderRadius: 29, backgroundColor: colors.yellow },
    tabs: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      backgroundColor: c.tabBar,
      paddingVertical: 10,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: c.border,
    },
    tab: { alignItems: 'center', gap: 3 },
    tabText: { color: c.muted, fontSize: 11 },
  });
