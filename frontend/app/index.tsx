import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { COLORS } from '../src/theme';

export default function Splash() {
  const router = useRouter();
  useEffect(() => {
    const t = setTimeout(() => router.replace('/(tabs)/home'), 1800);
    return () => clearTimeout(t);
  }, [router]);

  return (
    <View testID="splash-screen" style={styles.container}>
      <View style={styles.cloudTop} />
      <View style={styles.iconWrap}>
        <View style={styles.iconCircle}>
          <MaterialCommunityIcons name="baby-face" size={120} color={COLORS.primary} />
        </View>
        <MaterialCommunityIcons name="heart" size={28} color={COLORS.primaryLight} style={styles.heart1} />
        <MaterialCommunityIcons name="heart" size={22} color={COLORS.primaryLight} style={styles.heart2} />
      </View>
      <Text style={styles.title}>Edukasi Gizi</Text>
      <Text style={styles.subtitle}>Buku KMS Digital</Text>
      <Text style={styles.tagline}>Pantau Tumbuh Kembang{'\n'}dan Gizi Anak Lebih Mudah</Text>
      <View style={styles.cloudBottom} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFEAF1',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  cloudTop: { position: 'absolute', top: 40, left: 30, width: 80, height: 30, borderRadius: 20, backgroundColor: '#FFF' },
  cloudBottom: { position: 'absolute', bottom: 60, right: 40, width: 60, height: 24, borderRadius: 16, backgroundColor: '#FFF', opacity: 0.8 },
  iconWrap: { marginBottom: 28 },
  iconCircle: {
    width: 200, height: 200, borderRadius: 100,
    backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center',
    shadowColor: COLORS.primary, shadowOpacity: 0.2, shadowRadius: 20, shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  heart1: { position: 'absolute', top: -4, right: 6 },
  heart2: { position: 'absolute', bottom: 20, left: -8 },
  title: { fontSize: 34, fontWeight: '800', color: COLORS.primary, letterSpacing: 0.5 },
  subtitle: { fontSize: 18, color: COLORS.primaryDark, marginBottom: 24, fontWeight: '500' },
  tagline: { textAlign: 'center', color: COLORS.text, fontSize: 14, lineHeight: 22 },
});
