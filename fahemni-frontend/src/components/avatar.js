import React from 'react';
import { Pressable, Text } from 'react-native';
import { colors } from '../colors';

// Cercle avec la première lettre du nom de l'utilisateur
export default function Avatar({ name = '', size = 38, onPress }) {
  const letter = (name.trim()[0] || '?').toUpperCase();
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      hitSlop={8}
      style={({ pressed }) => [
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: colors.yellow,
          alignItems: 'center',
          justifyContent: 'center',
        },
        pressed && { opacity: 0.8 },
      ]}
    >
      <Text style={{ color: colors.night, fontWeight: '800', fontSize: size * 0.45 }}>{letter}</Text>
    </Pressable>
  );
}
