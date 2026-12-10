// [IA] Écran Historique : les analyses de l'utilisateur, les plus récentes en premier.
import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, Pressable, FlatList, StyleSheet, StatusBar, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import SignBadge from '../components/signBadge';
import Button from '../components/button';
import { colors } from '../colors';
import { useAppTheme } from '../theme';
import { getHistory } from '../predict';
import { useLang, signText } from '../i18n';

// La date du serveur est en UTC sans fuseau ("2026-12-09T18:20:31.123456") -> heure locale du téléphone
function formatDate(iso, at = 'à') {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(iso || '');
  if (!m) return '';
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]));
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${at} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// Une photo peut contenir plusieurs panneaux : on garde le plus sûr par analyse
function onePerAnalysis(items) {
  const best = new Map();
  for (const it of items) {
    if (!it.app_sign) continue;
    const key = it.analysis_id || `h-${it.id}`;
    const prev = best.get(key);
    if (!prev || it.confidence > prev.confidence) best.set(key, it);
  }
  return [...best.values()].sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
}

export default function HistoryScreen({ navigation }) {
  const { c, isDark } = useAppTheme();
  const styles = useMemo(() => makeStyles(c), [c]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const { lang, t, tMsg, dir, isRTL } = useLang();

  const load = useCallback(async () => {
    setError('');
    try {
      setItems(onePerAnalysis(await getHistory()));
    } catch (e) {
      setError(e.status === 401 ? 'expired' : e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Recharge à chaque fois qu'on revient sur l'écran
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const renderItem = ({ item }) => (
    <Pressable
      style={({ pressed }) => [styles.row, dir.row, pressed && { opacity: 0.8 }]}
      onPress={() => navigation.navigate('Result', { sign: item.app_sign, lang })}
    >
      <SignBadge value={item.app_sign.value} category={item.app_sign.category} id={item.app_sign.id} />
      <View style={{ flex: 1 }}>
        <Text style={[styles.title, dir.text]} numberOfLines={2}>
          {signText(item.app_sign, lang).title}
        </Text>
        <Text style={[styles.date, dir.text]}>{formatDate(item.created_at, t('history.at'))}</Text>
      </View>
      <Text style={styles.conf}>{item.app_sign.reliability} %</Text>
      <Ionicons name={isRTL ? 'chevron-back' : 'chevron-forward'} size={18} color={c.muted} />
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <View style={[styles.header, dir.row]}>
        <Pressable style={styles.back} onPress={() => navigation.goBack()}>
          <Ionicons name={dir.back} size={22} color={c.text} />
        </Pressable>
        <Text style={styles.headerTitle}>{t('history.title')}</Text>
        <View style={{ width: 40 }} />
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={colors.yellow} />
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.empty}>{error === 'expired' ? t('history.expired') : tMsg(error)}</Text>
          <Button label={t('retry')} onPress={() => { setLoading(true); load(); }} style={{ paddingHorizontal: 30 }} />
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(it) => String(it.id)}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}
          ListEmptyComponent={
            <View style={styles.center}>
              <Ionicons name="time-outline" size={44} color={c.muted} />
              <Text style={styles.empty}>{t('history.empty')}</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const makeStyles = (c) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: c.bg, paddingHorizontal: 20 },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10, marginBottom: 10 },
    back: { width: 40, height: 40, borderRadius: 20, backgroundColor: c.soft, alignItems: 'center', justifyContent: 'center' },
    headerTitle: { color: c.text, fontSize: 18, fontWeight: '800' },
    row: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: c.surface, borderRadius: 14, padding: 12 },
    title: { color: c.text, fontSize: 15, fontWeight: '700' },
    date: { color: c.subtext, fontSize: 12, marginTop: 3 },
    conf: { color: colors.green, fontSize: 13, fontWeight: '700' },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, paddingTop: 40 },
    empty: { color: c.subtext, textAlign: 'center', fontSize: 14, lineHeight: 20 },
  });
