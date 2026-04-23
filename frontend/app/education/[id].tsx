import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import ScreenHeader from '../../src/components/ScreenHeader';
import { api, EduDetail, assetUrl } from '../../src/api';
import { COLORS, RADIUS, SHADOW } from '../../src/theme';

export default function EducationDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [item, setItem] = useState<EduDetail | null>(null);

  useEffect(() => {
    if (id) api.getEducation(id).then(setItem).catch(() => {});
  }, [id]);

  if (!item) {
    return (
      <SafeAreaView edges={['top']} style={styles.safe}>
        <ScreenHeader title="Edukasi" />
        <ActivityIndicator color={COLORS.primary} style={{ marginTop: 40 }} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView testID="edu-detail-screen" edges={['top']} style={styles.safe}>
      <ScreenHeader title={item.title} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <View style={[styles.hero, { backgroundColor: item.color }]}>
          <MaterialCommunityIcons name={item.icon as any} size={120} color={COLORS.primary} />
        </View>
        <Text style={styles.heading}>{item.heading}</Text>
        <Text style={styles.body}>{item.body}</Text>

        <View style={styles.tipsBox}>
          <Text style={styles.tipsTitle}>Tips Penting</Text>
          {item.tips.map((t, i) => (
            <View key={i} style={styles.tipRow}>
              <Ionicons name="checkmark-circle" size={18} color={COLORS.primary} />
              <Text style={styles.tipText}>{t}</Text>
            </View>
          ))}
        </View>

        <View style={styles.reminder}>
          <View style={{ flex: 1 }}>
            <Text style={styles.reminderLabel}>Ingat!</Text>
            <Text style={styles.reminderText}>{item.reminder}</Text>
          </View>
          <Ionicons name="heart" size={24} color={COLORS.primary} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  hero: { height: 200, borderRadius: RADIUS.lg, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', ...SHADOW },
  heading: { fontSize: 18, fontWeight: '800', color: COLORS.primary, marginTop: 20, marginBottom: 10 },
  body: { fontSize: 14, lineHeight: 22, color: COLORS.text },
  tipsBox: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 16, marginTop: 18, ...SHADOW },
  tipsTitle: { fontSize: 15, fontWeight: '800', color: COLORS.primary, marginBottom: 10 },
  tipRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, paddingVertical: 6 },
  tipText: { flex: 1, fontSize: 14, color: COLORS.text, lineHeight: 20 },
  reminder: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: COLORS.pinkBg, borderRadius: RADIUS.lg, padding: 14, marginTop: 18 },
  reminderLabel: { fontWeight: '800', color: COLORS.primary, marginBottom: 4 },
  reminderText: { fontSize: 13, color: COLORS.text, lineHeight: 19 },
});
