// [IA] Écran Panneaux : catalogue des 47 panneaux reconnus, filtrable par catégorie.
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, Pressable, FlatList, ScrollView, StyleSheet, StatusBar, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Speech from 'expo-speech';
import { Ionicons } from '@expo/vector-icons';
import SignBadge from '../components/signBadge';
import Button from '../components/button';
import { colors } from '../colors';
import { useAppTheme } from '../theme';
import { getSigns } from '../predict';

const CATEGORIES = ['Tous', 'Avertissement', 'Interdiction', 'Obligation', 'Indication', 'Feu'];

export default function SignsListScreen({ navigation }) {
  const { c, isDark } = useAppTheme();
  const styles = useMemo(() => makeStyles(c), [c]);
  const [signs, setSigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [category, setCategory] = useState('Tous');
  const [openId, setOpenId] = useState(null); // panneau déplié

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
    return () => Speech.stop();
  }, [load]);

  const shown = category === 'Tous' ? signs : signs.filter((s) => s.category === category);

  const listen = (s) => {
    Speech.stop();
    Speech.speak(`${s.title}. ${s.meaning}`, { language: 'fr-FR' });
  };

  const renderItem = ({ item }) => {
    const open = openId === item.class_id;
    return (
      <Pressable style={styles.card} onPress={() => setOpenId(open ? null : item.class_id)}>
        <View style={styles.row}>
          <SignBadge value={item.short} category={item.category} />
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.titleAr}>{item.title_ar}</Text>
          </View>
          <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={c.muted} />
        </View>

        {open && (
          <View style={styles.details}>
            <Text style={styles.category}>{item.category}</Text>
            <Text style={styles.meaning}>{item.meaning}</Text>
            {item.tips.map((t) => (
              <View key={t} style={styles.tipRow}>
                <View style={styles.dot} />
                <Text style={styles.tip}>{t}</Text>
              </View>
            ))}
            <Pressable style={styles.listen} onPress={() => listen(item)}>
              <Ionicons name="volume-medium-outline" size={18} color={c.text} />
              <Text style={styles.listenText}>Écouter</Text>
            </Pressable>
          </View>
        )}
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <View style={styles.header}>
        <Pressable style={styles.back} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={22} color={c.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Panneaux</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Filtres par catégorie */}
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {CATEGORIES.map((cat) => (
            <Pressable
              key={cat}
              onPress={() => setCategory(cat)}
              style={[styles.chip, category === cat && styles.chipActive]}
            >
              <Text style={[styles.chipText, category === cat && styles.chipTextActive]}>{cat}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={colors.yellow} />
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.empty}>{error}</Text>
          <Button label="Réessayer" onPress={load} style={{ paddingHorizontal: 30 }} />
        </View>
      ) : (
        <FlatList
          data={shown}
          keyExtractor={(s) => String(s.class_id)}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 24 }}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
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
    card: { backgroundColor: c.surface, borderRadius: 14, padding: 12 },
    row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    title: { color: c.text, fontSize: 15, fontWeight: '700' },
    titleAr: { color: c.subtext, fontSize: 13, marginTop: 2, textAlign: 'left', writingDirection: 'rtl' },
    details: { marginTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.border, paddingTop: 12 },
    category: { color: c.accentText, fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 6 },
    meaning: { color: c.text, fontSize: 13, lineHeight: 19, marginBottom: 8 },
    tipRow: { flexDirection: 'row', gap: 8, marginBottom: 6 },
    dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.yellow, marginTop: 7 },
    tip: { flex: 1, fontSize: 13, color: c.text, lineHeight: 19 },
    listen: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      borderWidth: 1,
      borderColor: c.border,
      borderRadius: 10,
      paddingVertical: 10,
      marginTop: 6,
    },
    listenText: { fontSize: 13, color: c.text, fontWeight: '600' },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 },
    empty: { color: c.subtext, textAlign: 'center', fontSize: 14 },
  });
