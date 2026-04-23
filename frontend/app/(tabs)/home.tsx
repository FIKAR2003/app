import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { COLORS, RADIUS, SHADOW } from '../../src/theme';

const MENU = [
  { id: 'data', title: 'Data Anak', icon: 'baby-face' as const, color: '#FFE4EC', iconColor: COLORS.primary, route: '/(tabs)/anak' },
  { id: 'weight', title: 'Input Berat Badan', icon: 'scale-bathroom' as const, color: '#E3F2FD', iconColor: COLORS.blue, route: '/weight/new' },
  { id: 'chart', title: 'Grafik KMS', icon: 'chart-line' as const, color: '#FFE4EC', iconColor: COLORS.primary, route: '/(tabs)/anak?mode=chart' },
  { id: 'edu', title: 'Edukasi Gizi', icon: 'book-open-variant' as const, color: '#FFF4E0', iconColor: COLORS.orange, route: '/(tabs)/edukasi' },
];

export default function Home() {
  const router = useRouter();

  const onMenuPress = (m: typeof MENU[number]) => {
    router.push(m.route as any);
  };

  return (
    <SafeAreaView testID="home-screen" edges={['top']} style={styles.safe}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={styles.headerHero}>
          <View style={styles.headerRow}>
            <View style={styles.avatar}>
              <MaterialCommunityIcons name="baby-face" size={34} color={COLORS.primary} />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.helloTitle}>Halo, Ibu</Text>
              <Text style={styles.helloSub}>Selamat datang kembali ✨</Text>
            </View>
            <TouchableOpacity testID="bell-btn" style={styles.bell}>
              <Ionicons name="notifications-outline" size={22} color={COLORS.white} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.grid}>
          {MENU.map((m) => (
            <TouchableOpacity
              testID={`menu-${m.id}`}
              key={m.id}
              style={styles.card}
              activeOpacity={0.85}
              onPress={() => onMenuPress(m)}
            >
              <View style={[styles.iconBox, { backgroundColor: m.color }]}>
                <MaterialCommunityIcons name={m.icon} size={40} color={m.iconColor} />
              </View>
              <Text style={styles.cardTitle}>{m.title}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.tipCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.tipTitle}>Tips Hari Ini</Text>
            <Text style={styles.tipBody}>Berikan makanan bergizi seimbang untuk tumbuh kembang optimal.</Text>
          </View>
          <MaterialCommunityIcons name="food-apple" size={50} color={COLORS.orange} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  headerHero: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20, paddingTop: 20, paddingBottom: 30,
    borderBottomLeftRadius: 32, borderBottomRightRadius: 32,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center' },
  avatar: {
    width: 54, height: 54, borderRadius: 27,
    backgroundColor: '#FFE4EC', alignItems: 'center', justifyContent: 'center',
  },
  helloTitle: { fontSize: 20, fontWeight: '800', color: COLORS.white },
  helloSub: { fontSize: 13, color: '#FFE4EC', marginTop: 2 },
  bell: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  grid: {
    flexDirection: 'row', flexWrap: 'wrap',
    paddingHorizontal: 16, marginTop: 18, gap: 12,
  },
  card: {
    width: '48%', backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg, padding: 16, alignItems: 'center',
    ...SHADOW,
  },
  iconBox: {
    width: 72, height: 72, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center', marginBottom: 10,
  },
  cardTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text, textAlign: 'center' },
  tipCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: COLORS.pinkBg, borderRadius: RADIUS.lg,
    padding: 16, marginHorizontal: 16, marginTop: 16,
  },
  tipTitle: { fontSize: 15, fontWeight: '800', color: COLORS.primary, marginBottom: 4 },
  tipBody: { fontSize: 13, color: COLORS.text, lineHeight: 18 },
});
