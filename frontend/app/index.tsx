import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { COLORS } from '../src/theme';
import { useAuth } from '../src/auth';

export default function Splash() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    const t = setTimeout(() => {
      router.replace(user ? ('/(tabs)/home' as any) : ('/login' as any));
    }, 1500);
    return () => clearTimeout(t);
  }, [router, loading, user]);

  return (
    <View testID="splash-screen" style={styles.container}>
      <View style={styles.iconCircle}>
        <MaterialCommunityIcons name="baby-face" size={120} color={COLORS.primary} />
      </View>
      <Text style={styles.title}>Edukasi Gizi</Text>
      <Text style={styles.subtitle}>Buku KMS Digital</Text>
      <Text style={styles.tagline}>Pantau Tumbuh Kembang{'\n'}dan Gizi Anak Lebih Mudah</Text>
      <View style={{ flexDirection: 'row', gap: 12, marginTop: 22, alignItems: 'center' }}>
        <MaterialCommunityIcons name="food-apple" size={28} color="#FF9800" />
        <MaterialCommunityIcons name="scale-bathroom" size={28} color={COLORS.blue} />
        <MaterialCommunityIcons name="heart" size={26} color={COLORS.primary} />
      </View>
      {loading && <ActivityIndicator color={COLORS.primary} style={{ marginTop: 20 }} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFEAF1', alignItems: 'center', justifyContent: 'center', padding: 24 },
  iconCircle: { width: 200, height: 200, borderRadius: 100, backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center', marginBottom: 24 },
  title: { fontSize: 34, fontWeight: '800', color: COLORS.primary },
  subtitle: { fontSize: 18, color: COLORS.primaryDark, marginBottom: 20, fontWeight: '500' },
  tagline: { textAlign: 'center', color: COLORS.text, fontSize: 14, lineHeight: 22 },
});
