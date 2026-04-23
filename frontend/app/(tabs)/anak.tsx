import React, { useCallback, useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import ScreenHeader from '../../src/components/ScreenHeader';
import Avatar from '../../src/components/Avatar';
import { api, Child, formatDate } from '../../src/api';
import { COLORS, RADIUS, SHADOW } from '../../src/theme';

export default function DaftarAnak() {
  const router = useRouter();
  const params = useLocalSearchParams<{ mode?: string }>();
  const [children, setChildren] = useState<Child[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.listChildren();
      setChildren(data);
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const onChildPress = (c: Child) => {
    if (params.mode === 'chart') {
      router.push(`/chart/${c.id}` as any);
    } else {
      router.push(`/child/new?id=${c.id}` as any);
    }
  };

  return (
    <SafeAreaView testID="anak-screen" edges={['top']} style={styles.safe}>
      <ScreenHeader
        title="Daftar Anak"
        showBack={false}
        rightIcon="add"
        onRightPress={() => router.push('/child/new' as any)}
        rightTestID="add-child-btn"
      />
      {loading ? (
        <ActivityIndicator color={COLORS.primary} style={{ marginTop: 40 }} />
      ) : children.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="people-outline" size={60} color={COLORS.primaryLight} />
          <Text style={styles.emptyText}>Belum ada data anak</Text>
          <TouchableOpacity
            testID="empty-add-child-btn"
            style={styles.emptyBtn}
            onPress={() => router.push('/child/new' as any)}
          >
            <Text style={styles.emptyBtnText}>+ Tambah Anak</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={children}
          keyExtractor={(i) => i.id}
          contentContainerStyle={{ padding: 16, gap: 12 }}
          renderItem={({ item }) => (
            <TouchableOpacity
              testID={`child-card-${item.id}`}
              style={styles.card}
              activeOpacity={0.85}
              onPress={() => onChildPress(item)}
            >
              <Avatar gender={item.gender} size={56} />
              <View style={{ flex: 1, marginLeft: 14 }}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.meta}>{item.gender === 'laki-laki' ? 'Laki-laki' : 'Perempuan'}</Text>
                <Text style={styles.meta}>{formatDate(item.birth_date)}</Text>
              </View>
              <Ionicons name="chevron-forward" size={22} color={COLORS.primary} />
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.white, borderRadius: RADIUS.lg,
    padding: 14, ...SHADOW,
  },
  name: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  meta: { fontSize: 13, color: COLORS.textMuted, marginTop: 2 },
  empty: { alignItems: 'center', marginTop: 80, paddingHorizontal: 24 },
  emptyText: { color: COLORS.textMuted, marginTop: 12, fontSize: 15 },
  emptyBtn: {
    marginTop: 18, backgroundColor: COLORS.primary,
    paddingHorizontal: 24, paddingVertical: 12, borderRadius: RADIUS.pill,
  },
  emptyBtnText: { color: COLORS.white, fontWeight: '700' },
});
