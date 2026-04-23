import React, { useCallback, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import ScreenHeader from '../../src/components/ScreenHeader';
import { api, EduItem } from '../../src/api';
import { COLORS, RADIUS, SHADOW } from '../../src/theme';

export default function Edukasi() {
  const router = useRouter();
  const [items, setItems] = useState<EduItem[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(useCallback(() => {
    let mounted = true;
    api.listEducation().then((d) => { if (mounted) { setItems(d); setLoading(false); } });
    return () => { mounted = false; };
  }, []));

  return (
    <SafeAreaView testID="edukasi-screen" edges={['top']} style={styles.safe}>
      <ScreenHeader title="Edukasi Gizi" showBack={false} />
      {loading ? (
        <ActivityIndicator color={COLORS.primary} style={{ marginTop: 40 }} />
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 40 }}>
          {items.map((it) => (
            <TouchableOpacity
              testID={`edu-${it.id}`}
              key={it.id}
              style={styles.card}
              activeOpacity={0.85}
              onPress={() => router.push(`/education/${it.id}` as any)}
            >
              <View style={[styles.iconWrap, { backgroundColor: it.color }]}>
                <MaterialCommunityIcons name={it.icon as any} size={36} color={COLORS.primary} />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.title}>{it.title}</Text>
                <Text style={styles.subtitle}>{it.subtitle}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={COLORS.primary} />
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 14, ...SHADOW,
  },
  iconWrap: { width: 68, height: 68, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 16, fontWeight: '800', color: COLORS.text },
  subtitle: { fontSize: 13, color: COLORS.textMuted, marginTop: 4 },
});
