import React, { useMemo, useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../colors';
import { useAppTheme } from '../theme';

export default function Input({ label, icon, error, secure = false, ...props }) {
  const { c } = useAppTheme();
  const styles = useMemo(() => makeStyles(c), [c]);
  const [hidden, setHidden] = useState(secure);
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.box, focused && { borderColor: colors.yellow }, !!error && { borderColor: colors.red }]}>
        <Ionicons name={icon} size={20} color={focused ? c.accentText : c.subtext} />
        <TextInput
          {...props}
          secureTextEntry={hidden}
          placeholderTextColor="#94A3B8"
          autoCapitalize={props.autoCapitalize ?? 'none'}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={styles.input}
        />
        {secure && (
          <Pressable onPress={() => setHidden(!hidden)} hitSlop={10}>
            <Ionicons name={hidden ? 'eye-off-outline' : 'eye-outline'} size={20} color={c.subtext} />
          </Pressable>
        )}
      </View>
      {!!error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const makeStyles = (c) =>
  StyleSheet.create({
    wrap: { marginBottom: 14 },
    label: { color: c.text, fontWeight: '600', fontSize: 12, marginBottom: 6 },
    box: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 14,
      paddingVertical: 4,
      backgroundColor: c.field,
      borderRadius: 12,
      borderWidth: 1.5,
      borderColor: c.border,
    },
    input: { flex: 1, fontSize: 14, color: c.text, paddingVertical: 12 },
    error: { color: colors.red, fontSize: 12, marginTop: 5, marginLeft: 4 },
  });
