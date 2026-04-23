import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import ScreenHeader from '../../src/components/ScreenHeader';
import { COLORS, RADIUS, SHADOW } from '../../src/theme';

export default function Tentang() {
  return (
    <SafeAreaView testID="tentang-screen" edges={['top']} style={styles.safe}>
      <ScreenHeader title="Tentang Aplikasi" showBack={false} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.logoCircle}>
          <MaterialCommunityIcons name="baby-face" size={90} color={COLORS.primary} />
          <View style={styles.kmsBadge}>
            <Text style={styles.kmsText}>KMS</Text>
          </View>
        </View>
        <Text style={styles.title}>Aplikasi Edukasi Gizi</Text>
        <Text style={styles.version}>Versi 1.0.0</Text>

        <View style={styles.card}>
          <Text style={styles.body}>
            Aplikasi ini membantu Ibu dan Kader Posyandu dalam memantau tumbuh kembang anak serta memberikan edukasi gizi yang mudah dipahami.
          </Text>
        </View>

        <View style={styles.featureCard}>
          <Text style={styles.featTitle}>Fitur Utama</Text>
          <Feature icon="baby-face" text="Kelola data beberapa anak" />
          <Feature icon="scale-bathroom" text="Input & riwayat berat badan" />
          <Feature icon="chart-line" text="Grafik KMS interaktif (BB/U, TB/U, BB/TB)" />
          <Feature icon="book-open-variant" text="Materi edukasi gizi lengkap" />
        </View>

        <Text style={styles.copyright}>© 2024 – Semua Hak Dilindungi</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function Feature({ icon, text }: { icon: any; text: string }) {
  return (
    <View style={styles.featRow}>
      <MaterialCommunityIcons name={icon} size={22} color={COLORS.primary} />
      <Text style={styles.featText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 20, alignItems: 'center', paddingBottom: 40 },
  logoCircle: {
    width: 140, height: 140, borderRadius: 32,
    backgroundColor: COLORS.pinkBg, alignItems: 'center', justifyContent: 'center',
    marginTop: 10, marginBottom: 16,
  },
  kmsBadge: {
    position: 'absolute', bottom: 8,
    backgroundColor: COLORS.primary, paddingHorizontal: 14, paddingVertical: 4, borderRadius: 10,
  },
  kmsText: { color: COLORS.white, fontWeight: '800', fontSize: 12, letterSpacing: 1 },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.primary },
  version: { color: COLORS.textMuted, marginBottom: 18 },
  card: { backgroundColor: COLORS.white, padding: 16, borderRadius: RADIUS.lg, ...SHADOW, width: '100%' },
  body: { color: COLORS.text, lineHeight: 22, textAlign: 'center', fontSize: 14 },
  featureCard: { backgroundColor: COLORS.white, padding: 16, borderRadius: RADIUS.lg, ...SHADOW, width: '100%', marginTop: 14 },
  featTitle: { fontWeight: '800', color: COLORS.primary, marginBottom: 10, fontSize: 15 },
  featRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6, gap: 10 },
  featText: { color: COLORS.text, fontSize: 14 },
  copyright: { marginTop: 20, color: COLORS.textMuted, fontSize: 12 },
});
