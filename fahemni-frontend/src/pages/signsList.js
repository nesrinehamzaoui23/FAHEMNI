// [IA] Écran Panneaux : catalogue des 47 panneaux reconnus, filtrable par catégorie.
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  FlatList,
  ScrollView,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import SignBadge, { BORDER } from '../components/signBadge';
import Button from '../components/button';
import { colors } from '../colors';
import { useAppTheme } from '../theme';
import { getSigns } from '../predict';
import { useLang, signText } from '../i18n';
import { speak, stop } from '../speech';

const CATEGORIES = ['Tous', 'Avertissement', 'Interdiction', 'Obligation', 'Indication', 'Feu'];
const CARD_MIN = 220; // largeur mini d'une carte (grille responsive)
const GAP = 12;

export default function SignsListScreen({ navigation }) {
  const { c, isDark } = useAppTheme();
  const styles = useMemo(() => makeStyles(c), [c]);
  const [signs, setSigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [category, setCategory] = useState('Tous');
  const [openId, setOpenId] = useState(null); // panneau déplié
  const [speakingId, setSpeakingId] = useState(null); // panneau en cours de lecture
  const { lang, t, tCat, tMsg, dir, isRTL } = useLang();

  // Grille : 1 colonne sur mobile, 2-3 sur tablette, 4+ sur grand écran
  const { width } = useWindowDimensions();
  const inner = width - 40; // paddingHorizontal du conteneur
  const numColumns = Math.max(1, Math.floor((inner + GAP) / (CARD_MIN + GAP)));
  const cardWidth = numColumns > 1 ? (inner - GAP * (numColumns - 1)) / numColumns : undefined;

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setSigns(await getSigns());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    return () => stop();
  }, [load]);

  const shown = category === 'Tous' ? signs : signs.filter((s) => s.category === category);

  const listen = (s) => {
    const id = s.class_id;
    if (speakingId === id) {
      stop();
      setSpeakingId(null);
      return;
    }
    const txt = signText(s, lang);
    speak(`${txt.title}. ${txt.meaning}`, lang, {
      onStart: () => setSpeakingId(id),
      onEnd: () => setSpeakingId((cur) => (cur === id ? null : cur)),
    });
  };

  const renderItem = ({ item }) => {
    const open = openId === item.class_id;
    const speaking = speakingId === item.class_id;
    const txt = signText(item, lang);
    const catColor = BORDER[item.category] ?? colors.gray;
    return (
      <Pressable
        style={({ pressed, hovered }) => [
          styles.card,
          cardWidth && { width: cardWidth },
          (pressed || hovered) && styles.cardRaised,
        ]}
        onPress={() => setOpenId(open ? null : item.class_id)}
      >
        <View style={[styles.row, dir.row]}>
          <View style={styles.badgeBox}>
            <SignBadge value={item.short} category={item.category} id={item.class_id} size={52} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, dir.text]}>{txt.title}</Text>
            <Text
              style={[
                styles.titleAr,
                { textAlign: isRTL ? 'right' : 'left', writingDirection: isRTL ? 'ltr' : 'rtl' },
              ]}
            >
              {txt.other}
            </Text>
          </View>
          <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={c.muted} />
        </View>

        {open && (
          <View style={styles.details}>
            <Text style={[styles.category, dir.start, { backgroundColor: catColor }]}>{tCat(item.category)}</Text>
            <Text style={[styles.meaning, dir.text]}>{txt.meaning}</Text>
            {txt.tips.map((tip) => (
              <View key={tip} style={[styles.tipRow, dir.row]}>
                <View style={styles.dot} />
                <Text style={[styles.tip, dir.text]}>{tip}</Text>
              </View>
            ))}
            <Pressable style={[styles.listen, dir.row, speaking && styles.listenActive]} onPress={() => listen(item)}>
              <Ionicons
                name={speaking ? 'stop-circle-outline' : 'volume-high'}
                size={18}
                color={speaking ? colors.white : colors.night}
              />
              <Text style={[styles.listenText, speaking && { color: colors.white }]}>
                {speaking ? t('stop') : t('listen')}
              </Text>
            </Pressable>
          </View>
        )}
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <View style={[styles.header, dir.row]}>
        <Pressable style={styles.back} onPress={() => navigation.goBack()}>
          <Ionicons name={dir.back} size={22} color={c.text} />
        </Pressable>
        <Text style={styles.headerTitle}>{t('signs.title')}</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Filtres par catégorie */}
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[styles.chips, dir.row]}>
          {CATEGORIES.map((cat) => (
            <Pressable
              key={cat}
              onPress={() => setCategory(cat)}
              style={[styles.chip, category === cat && styles.chipActive]}
            >
              <Text style={[styles.chipText, category === cat && styles.chipTextActive]}>{tCat(cat)}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={colors.yellow} />
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.empty}>{tMsg(error)}</Text>
          <Button label={t('retry')} onPress={load} style={{ paddingHorizontal: 30 }} />
        </View>
      ) : (
        <FlatList
          key={numColumns} // FlatList doit être recréée quand le nombre de colonnes change
          data={shown}
          numColumns={numColumns}
          keyExtractor={(s) => String(s.class_id)}
          renderItem={renderItem}
          extraData={speakingId}
          columnWrapperStyle={numColumns > 1 ? [styles.gridRow, dir.row] : undefined}
          contentContainerStyle={{ paddingBottom: 24, paddingTop: 4 }}
          ItemSeparatorComponent={() => <View style={{ height: GAP }} />}
        />
      )}
    </SafeAreaView>
  );
}

const makeStyles = (c) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: c.bg, paddingHorizontal: 20 },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10 },
    back: { width: 40, height: 40, borderRadius: 20, backgroundColor: c.soft, alignItems: 'center', justifyContent: 'center' },
    headerTitle: { color: c.text, fontSize: 18, fontWeight: '800' },
    chips: { gap: 8, paddingVertical: 12 },
    chip: { borderWidth: 1, borderColor: c.border, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 6 },
    chipActive: { backgroundColor: colors.yellow, borderColor: colors.yellow },
    chipText: { color: c.text, fontSize: 13 },
    chipTextActive: { color: colors.night, fontWeight: '700' },
    gridRow: { gap: GAP, alignItems: 'flex-start' },
    card: {
      backgroundColor: c.surface,
      borderRadius: 14,
      padding: 14,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: c.border,
      boxShadow: '0 2px 8px rgba(16, 42, 67, 0.08)',
      transform: [{ translateY: 0 }],
      ...Platform.select({ web: { transitionProperty: 'transform, box-shadow', transitionDuration: '180ms' }, default: {} }),
    },
    cardRaised: { transform: [{ translateY: -4 }], boxShadow: '0 10px 22px rgba(16, 42, 67, 0.18)' },
    row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    badgeBox: {
      width: 64,
      height: 64,
      borderRadius: 12,
      backgroundColor: c.field,
      alignItems: 'center',
      justifyContent: 'center',
    },
    title: { color: c.text, fontSize: 15, fontWeight: '800' },
    titleAr: { color: c.subtext, fontSize: 13, marginTop: 3, textAlign: 'left', writingDirection: 'rtl' },
    details: { marginTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.border, paddingTop: 12 },
    category: {
      color: colors.white,
      fontSize: 11,
      fontWeight: '700',
      marginBottom: 8,
      paddingHorizontal: 10,
      paddingVertical: 3,
      borderRadius: 10,
      overflow: 'hidden',
      alignSelf: 'flex-start',
    },
    meaning: { color: c.subtext, fontSize: 13, lineHeight: 19, marginBottom: 8 },
    tipRow: { flexDirection: 'row', gap: 8, marginBottom: 6 },
    dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.yellow, marginTop: 7 },
    tip: { flex: 1, fontSize: 13, color: c.subtext, lineHeight: 19 },
    listen: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      backgroundColor: colors.yellow,
      borderRadius: 10,
      paddingVertical: 11,
      marginTop: 8,
    },
    listenActive: { backgroundColor: colors.night },
    listenText: { fontSize: 14, color: colors.night, fontWeight: '700' },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 },
    empty: { color: c.subtext, textAlign: 'center', fontSize: 14 },
  });
