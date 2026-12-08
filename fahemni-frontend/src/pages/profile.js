import React, { useMemo } from 'react';
import { View, Text, Pressable, Switch, StyleSheet, StatusBar, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Avatar from '../components/avatar';
import { colors } from '../colors';
import { useAppTheme } from '../theme';
import { useAuth } from '../auth';

export default function ProfileScreen({ navigation }) {
  const { c, isDark, toggle } = useAppTheme();
  const { user, signOut } = useAuth();
  const styles = useMemo(() => makeStyles(c), [c]);

  const doLogout = async () => {
    await signOut(); // efface le token du téléphone
    navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
  };

  const confirmLogout = () =>
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: doLogout },
    ]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <View style={styles.header}>
        <Pressable style={styles.back} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={22} color={c.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Profile</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.identity}>
        <Avatar name={user?.name} size={96} />
        <Text style={styles.name}>{user?.name ?? 'Guest'}</Text>
        <Text style={styles.email}>{user?.email ?? ''}</Text>
      </View>

      <View style={styles.card}>
        <Row styles={styles} c={c} icon="person-outline" label="Full name" value={user?.name} />
        <View style={styles.sep} />
        <Row styles={styles} c={c} icon="mail-outline" label="Email" value={user?.email} />
        <View style={styles.sep} />
        <View style={styles.row}>
          <Ionicons name={isDark ? 'moon-outline' : 'sunny-outline'} size={20} color={c.accentText} />
          <Text style={[styles.label, { flex: 1 }]}>Dark mode</Text>
          <Switch
            value={isDark}
            onValueChange={toggle}
            trackColor={{ true: colors.yellow, false: '#94A3B8' }}
            thumbColor={colors.white}
          />
        </View>
      </View>

      <Pressable style={({ pressed }) => [styles.logout, pressed && { opacity: 0.8 }]} onPress={confirmLogout}>
        <Ionicons name="log-out-outline" size={20} color={colors.red} />
        <Text style={styles.logoutText}>Log out</Text>
      </Pressable>
    </SafeAreaView>
  );
}

function Row({ icon, label, value, styles, c }) {
  return (
    <View style={styles.row}>
      <Ionicons name={icon} size={20} color={c.accentText} />
      <View style={{ flex: 1 }}>
        <Text style={styles.small}>{label}</Text>
        <Text style={styles.label}>{value ?? '-'}</Text>
      </View>
    </View>
  );
}

const makeStyles = (c) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: c.bg, paddingHorizontal: 20 },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10 },
    back: { width: 40, height: 40, borderRadius: 20, backgroundColor: c.soft, alignItems: 'center', justifyContent: 'center' },
    headerTitle: { color: c.text, fontSize: 18, fontWeight: '800' },
    identity: { alignItems: 'center', marginTop: 20, marginBottom: 24 },
    name: { color: c.text, fontSize: 22, fontWeight: '800', marginTop: 14 },
    email: { color: c.subtext, fontSize: 14, marginTop: 4 },
    card: { backgroundColor: c.surface, borderRadius: 18, paddingHorizontal: 16, paddingVertical: 6 },
    row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14 },
    sep: { height: StyleSheet.hairlineWidth, backgroundColor: c.border },
    small: { color: c.subtext, fontSize: 12 },
    label: { color: c.text, fontSize: 15, fontWeight: '600' },
    logout: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      marginTop: 24,
      paddingVertical: 15,
      borderRadius: 12,
      borderWidth: 1.5,
      borderColor: colors.red,
    },
    logoutText: { color: colors.red, fontSize: 16, fontWeight: '700' },
  });
