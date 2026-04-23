import React from 'react';
import { View, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '../theme';

type Props = {
  gender?: string;
  size?: number;
  color?: string;
};

export default function Avatar({ gender = 'perempuan', size = 56, color }: Props) {
  const bg = color || (gender === 'laki-laki' ? '#D6EBFF' : COLORS.pinkBg);
  const iconColor = gender === 'laki-laki' ? COLORS.blue : COLORS.primary;
  return (
    <View style={[styles.wrap, { width: size, height: size, borderRadius: size / 2, backgroundColor: bg }]}>
      <MaterialCommunityIcons
        name={gender === 'laki-laki' ? 'baby-face-outline' : 'baby-face'}
        size={size * 0.6}
        color={iconColor}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center' },
});
