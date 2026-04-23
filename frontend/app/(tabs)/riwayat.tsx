import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import ScreenHeader from '../../src/components/ScreenHeader';
import Avatar from '../../src/components/Avatar';
import { api, Child, WeightEntry, formatAge, formatDate, ageInMonths } from '../../src/api';
import { COLORS, RADIUS, SHADOW } from '../../src/theme';

export default function Riwayat() {
  const router = useRouter();
  const [children, setChildren] = useState<Child[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [weights, setWeights] = useState<WeightEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const loadChildren = useCallback(async () => {
    setLoading(true);
    const data = await api.listChildren();
    setChildren(data);
    if (data.length > 0 && !selectedId) setSelectedId(data[0].id);
    setLoading(false);
  }, [selectedId]);

  useFocusEffect(useCallback(() => { loadChildren(); }, [loadChildren]));

  useEffect(() => {
    if (!selectedId) return;
    api.listWeights(selectedId).then(setWeights).catch(() => setWeights([]));
  }, [selectedId]);

  const selected = children.find((c) => c.id === selectedId);

  return (
    <SafeAreaView testID="riwayat-screen" edges={['top']} style={styles.safe}>
      <ScreenHeader title="Riwayat Berat Badan" showBack={false} />
      {loading ? (
        <ActivityIndicator color={COLORS.primary} style={{ marginTop: 40 }} />
      ) : children.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Belum ada data anak. Tambah anak terlebih dahulu.</Text>
          <TouchableOpacity style={styles.addBtn} onPress={() => router.push('/child/new' as any)}>
            <Text style={styles.addBtnText}>+ Tambah Anak</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingRight: 16 }}>
            {children.map((c) => (
              <TouchableOpacity
                testID={`chip-${c.id}`}
                key={c.id}
                onPress={() => setSelectedId(c.id)}
                style={[styles.chip, selectedId === c.id && styles.chipActive]}
              >
                <Text style={[styles.chipText, selectedId === c.id && styles.chipTextActive]}>{c.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {selected && (
            <View style={styles.childBar}>
              <Avatar gender={selected.gender} size={48} />
              <View style={{ marginLeft: 12 }}>
                <Text style={styles.childName}>{selected.name}</Text>
                <Text style={styles.childMeta}>
                  {selected.gender === 'laki-laki' ? 'Laki-laki' : 'Perempuan'}, {formatAge(selected.birth_date)}
                </Text>
              </View>
            </View>
          )}

          <View style={styles.table}>
            <View style={styles.thead}>
              <Text style={[styles.th, { flex: 1.3 }]}>Tanggal</Text>
              <Text style={[styles.th, { flex: 1 }]}>Umur</Text>
              <Text style={[styles.th, { flex: 1 }]}>Berat (kg)</Text>
              <Text style={[styles.th, { flex: 1.4 }]}>Keterangan</Text>
            </View>
            {weights.length === 0 ? (
              <Text style={styles.noData}>Belum ada riwayat berat badan</Text>
            ) : (
              weights.slice().reverse().map((w) => {
                const ageAt = selected ? ageInMonthsFrom(selected.birth_date, w.date) : 0;
                return (
                  <View key={w.id} style={styles.tr}>
                    <Text style={[styles.td, { flex: 1.3 }]}>{formatDate(w.date)}</Text>
                    <Text style={[styles.td, { flex: 1 }]}>{ageAt} bln</Text>
                    <Text style={[styles.td, { flex: 1 }]}>{w.weight_kg}</Text>
                    <Text style={[styles.td, { flex: 1.4 }]} numberOfLines={1}>{w.note || '-'}</Text>
                  </View>
                );
              })
            )}
          </View>

          {selected && (
            <TouchableOpacity
              testID="view-chart-btn"
              style={styles.chartBtn}
              onPress={() => router.push(`/chart/${selected.id}` as any)}
            >
              <Text style={styles.chartBtnText}>Lihat Grafik KMS</Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function ageInMonthsFrom(birth: string, at: string): number {
  const bd = new Date(birth);
  const ad = new Date(at);
  const months = (ad.getFullYear() - bd.getFullYear()) * 12 + (ad.getMonth() - bd.getMonth());
  return Math.max(0, months);
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  empty: { alignItems: 'center', marginTop: 80, paddingHorizontal: 24 },
  emptyText: { color: COLORS.textMuted, textAlign: 'center' },
  addBtn: { marginTop: 18, backgroundColor: COLORS.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: RADIUS.pill },
  addBtnText: { color: COLORS.white, fontWeight: '700' },
  chip: { backgroundColor: COLORS.white, borderColor: COLORS.border, borderWidth: 1, paddingHorizontal: 16, paddingVertical: 8, borderRadius: RADIUS.pill },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { color: COLORS.text, fontWeight: '600' },
  chipTextActive: { color: COLORS.white },
  childBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.pinkBg, padding: 12, borderRadius: RADIUS.lg, marginTop: 14 },
  childName: { fontWeight: '800', color: COLORS.primary, fontSize: 15 },
  childMeta: { color: COLORS.text, marginTop: 2, fontSize: 12 },
  table: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, marginTop: 14, overflow: 'hidden', ...SHADOW },
  thead: { flexDirection: 'row', backgroundColor: COLORS.pinkBg, paddingVertical: 10, paddingHorizontal: 12 },
  th: { fontSize: 12, fontWeight: '800', color: COLORS.primary },
  tr: { flexDirection: 'row', paddingVertical: 12, paddingHorizontal: 12, borderTopWidth: 1, borderTopColor: COLORS.grayLight },
  td: { fontSize: 13, color: COLORS.text },
  noData: { textAlign: 'center', color: COLORS.textMuted, padding: 24 },
  chartBtn: { marginTop: 16, backgroundColor: COLORS.primary, padding: 14, borderRadius: RADIUS.pill, alignItems: 'center' },
  chartBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 15 },
});
