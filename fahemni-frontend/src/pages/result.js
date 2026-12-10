import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, Share, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Button from '../components/button';
import SignBadge from '../components/signBadge';
import DetectedSign from '../components/detectedSign';
import { colors } from '../colors';
import { useAppTheme } from '../theme';
import { useLang, signText } from '../i18n';
import { speak, stop } from '../speech';

// Panneau dessiné avec sa forme réelle (triangle, rond, octogone...) au lieu d'un rond rouge fixe
function SpeedSign({ sign, size = 120 }) {
  return <SignBadge value={sign.value} category={sign.category} id={sign.id} size={size} />;
}

export default function ResultScreen({ navigation, route }) {
  const { sign, imageUri, imageSize } = route.params; // la langue vient de l'état global (useLang), plus du paramètre
  const { c } = useAppTheme();
  const { lang, t, tCat, dir, isRTL } = useLang();
  const styles = useMemo(() => makeStyles(c), [c]);
  const [saved, setSaved] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const txt = signText(sign, lang);

  useEffect(() => () => stop(), []); // coupe la voix en quittant l'écran

  const listen = () => {
    if (speaking) {
      stop();
      setSpeaking(false);
      return;
    }
    speak(`${txt.title}. ${txt.meaning}`, lang, {
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
    });
  };

  const share = () => Share.share({ message: `${txt.title} — ${txt.meaning}` });

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        {/* Haut */}
        <View style={styles.top}>
          <Pressable style={[styles.back, isRTL && { left: undefined, right: 16 }]} onPress={() => navigation.goBack()}>
            <Ionicons name={dir.back} size={22} color={c.text} />
          </Pressable>
          {/* Miniature de la photo importée depuis la galerie */}
          {!!imageUri && <Image source={{ uri: imageUri }} style={[styles.thumb, isRTL && { right: undefined, left: 16 }]} />}
          <View style={styles.signPole}>
            {/* La vraie plaque détectée dans la photo ; sinon (historique, démo) le dessin réaliste */}
            {imageUri && sign.box ? (
              <DetectedSign
                uri={imageUri}
                box={sign.box}
                width={imageSize?.width}
                height={imageSize?.height}
                size={150}
                style={styles.detected}
                fallback={<SpeedSign sign={sign} />}
              />
            ) : (
              <SpeedSign sign={sign} />
            )}
            <View style={styles.pole} />
          </View>
        </View>

        {/* Carte */}
        <View style={styles.card}>
          <View style={[styles.tag, dir.row, dir.start]}>
            <Ionicons name="ellipse" size={8} color={colors.red} />
            <Text style={styles.tagText}>{tCat(sign.category)}</Text>
          </View>

          <View style={[styles.titleRow, dir.row]}>
            <Text style={[styles.title, dir.text]}>{txt.title}</Text>
          </View>
          <Text style={[styles.titleAr, isRTL && { writingDirection: 'ltr' }]}>{txt.other}</Text>

          <View style={[styles.reliabRow, dir.row]}>
            <Text style={styles.reliabLabel}>{t('result.reliability')}</Text>
            <View style={styles.barBg}>
              <View style={[styles.barFill, { width: `${sign.reliability}%` }]} />
            </View>
            <Text style={styles.reliabValue}>{sign.reliability} %</Text>
          </View>

          {/* letterSpacing coupe les lettres arabes liées : on l'enlève en arabe */}
          <Text style={[styles.section, dir.text, isRTL && { letterSpacing: 0 }]}>{t('result.meaning')}</Text>
          <View style={styles.meaningBox}>
            <Text style={[styles.meaning, dir.text]}>{txt.meaning}</Text>
          </View>

          <Text style={[styles.section, dir.text, isRTL && { letterSpacing: 0 }]}>{t('result.tips')}</Text>
          {txt.tips.map((tip) => (
            <View key={tip} style={[styles.tipRow, dir.row]}>
              <View style={styles.dot} />
              <Text style={[styles.tip, dir.text]}>{tip}</Text>
            </View>
          ))}

          <View style={[styles.actions, dir.row]}>
            <ActionBtn
              styles={styles}
              c={c}
              icon={speaking ? 'stop-circle-outline' : 'volume-high-outline'}
              label={speaking ? t('stop') : t('listen')}
              onPress={listen}
              active={speaking}
            />
            <ActionBtn
              styles={styles}
              c={c}
              icon={saved ? 'bookmark' : 'bookmark-outline'}
              label={t('result.keep')}
              onPress={() => setSaved(!saved)}
            />
            <ActionBtn styles={styles} c={c} icon="share-social-outline" label={t('result.share')} onPress={share} />
          </View>

          <Button
            label={t('result.again')}
            onPress={() => navigation.goBack()}
            style={{ marginTop: 14 }}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function ActionBtn({ icon, label, onPress, styles, c, active }) {
  return (
    <Pressable style={[styles.action, active && styles.actionActive]} onPress={onPress}>
      <Ionicons name={icon} size={18} color={active ? colors.night : c.text} />
      <Text style={[styles.actionText, active && { color: colors.night }]}>{label}</Text>
    </Pressable>
  );
}

const makeStyles = (c) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: c.top },
    top: { height: 230, alignItems: 'center', justifyContent: 'flex-end', backgroundColor: c.top },
    back: {
      position: 'absolute',
      top: 12,
      left: 16,
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: c.surface,
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 2,
    },
    thumb: {
      position: 'absolute',
      top: 12,
      right: 16,
      width: 64,
      height: 64,
      borderRadius: 12,
      borderWidth: 2,
      borderColor: colors.yellow,
      zIndex: 2,
    },
    signPole: { alignItems: 'center' },
    pole: { width: 6, height: 50, backgroundColor: '#9AA7B5' },
    detected: { borderWidth: 3, borderColor: colors.white, boxShadow: '0 6px 16px rgba(16, 42, 67, 0.25)' },
    card: {
      backgroundColor: c.surface,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      padding: 20,
      minHeight: 500,
    },
    tag: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      alignSelf: 'flex-start',
      borderWidth: 1,
      borderColor: colors.red,
      borderRadius: 14,
      paddingHorizontal: 10,
      paddingVertical: 3,
    },
    tagText: { color: colors.red, fontSize: 12, fontWeight: '600' },
    titleRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 14 },
    title: { flex: 1, fontSize: 22, fontWeight: '800', color: c.text },
    titleAr: { marginTop: 6, fontSize: 14, color: c.subtext, textAlign: 'right', writingDirection: 'rtl' },
    reliabRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 16 },
    reliabLabel: { fontSize: 12, color: c.text, fontWeight: '600' },
    barBg: { flex: 1, height: 6, borderRadius: 3, backgroundColor: c.track },
    barFill: { height: 6, borderRadius: 3, backgroundColor: colors.green },
    reliabValue: { fontSize: 12, color: colors.green, fontWeight: '700' },
    section: { fontSize: 11, fontWeight: '700', color: c.subtext, letterSpacing: 1, marginTop: 20, marginBottom: 8 },
    meaningBox: { backgroundColor: c.field, borderRadius: 10, padding: 12 },
    meaning: { fontSize: 13, color: c.text, lineHeight: 19 },
    tipRow: { flexDirection: 'row', gap: 8, marginBottom: 6 },
    dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.yellow, marginTop: 7 },
    tip: { flex: 1, fontSize: 13, color: c.text, lineHeight: 19 },
    actions: { flexDirection: 'row', gap: 10, marginTop: 20 },
    action: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      borderWidth: 1,
      borderColor: c.border,
      borderRadius: 10,
      paddingVertical: 11,
    },
    actionActive: { backgroundColor: colors.yellow, borderColor: colors.yellow },
    actionText: { fontSize: 12, color: c.text, fontWeight: '600' },
  });
