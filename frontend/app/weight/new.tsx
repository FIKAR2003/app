import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import ScreenHeader from '../../src/components/ScreenHeader';
import DatePickerField from '../../src/components/DatePickerField';
import Avatar from '../../src/components/Avatar';
import { api, Child, formatAge } from '../../src/api';
import { COLORS, RADIUS, SHADOW } from '../../src/theme';

export default function InputBeratBadan() {
  const router = useRouter();
  const [children, setChildren] = useState<Child[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.listChildren().then((d) => {
      setChildren(d);
      if (d.length > 0) setSelectedId(d[0].id);
    });
  }, []);

  const selected = children.find((c) => c.id === selectedId);

  const onSave = async () => {
    if (!selectedId) return Alert.alert('Pilih anak', 'Silakan pilih anak terlebih dahulu. Tambah anak dari menu Anak.');
    const w = parseFloat(weight.replace(',', '.'));
    if (!w || w <= 0) return Alert.alert('Berat tidak valid', 'Masukkan berat badan (kg)');
    try {
      setSaving(true);
      const h = height ? parseFloat(height.replace(',', '.')) : undefined;
      await api.createWeight({ child_id: selectedId, date, weight_kg: w, height_cm: h, note });
      router.back();
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView testID="input-bb-screen" edges={['top']} style={styles.safe}>
      <ScreenHeader title="Input Berat Badan" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
          {children.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>Belum ada anak. Tambah data anak terlebih dahulu.</Text>
              <TouchableOpacity style={styles.addBtn} onPress={() => router.replace('/child/new' as any)}>
                <Text style={styles.addBtnText}>+ Tambah Anak</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <Text style={styles.label}>Pilih Anak</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
                {children.map((c) => (
                  <TouchableOpacity
                    testID={`select-child-${c.id}`}
                    key={c.id}
                    onPress={() => setSelectedId(c.id)}
                    style={[styles.childChip, selectedId === c.id && styles.childChipActive]}
                  >
                    <Avatar gender={c.gender} size={36} />
                    <Text style={[styles.chipName, selectedId === c.id && { color: COLORS.primary }]}>{c.name}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {selected && (
                <View style={styles.selectedBar}>
                  <Avatar gender={selected.gender} size={48} />
                  <View style={{ marginLeft: 12 }}>
                    <Text style={styles.selName}>{selected.name}</Text>
                    <Text style={styles.selMeta}>
                      {selected.gender === 'laki-laki' ? 'Laki-laki' : 'Perempuan'}, {formatAge(selected.birth_date)}
                    </Text>
                  </View>
                </View>
              )}

              <DatePickerField testID="input-date" label="Tanggal / Bulan" value={date} onChange={setDate} />

              <Text style={styles.label}>Berat Badan (kg)</Text>
              <TextInput
                testID="input-weight"
                style={styles.input}
                value={weight}
                onChangeText={setWeight}
                placeholder="Contoh: 9.2"
                keyboardType="decimal-pad"
                placeholderTextColor="#B8B8B8"
              />

              <Text style={styles.label}>Tinggi Badan (cm) <Text style={styles.optional}>opsional</Text></Text>
              <TextInput
                testID="input-height"
                style={styles.input}
                value={height}
                onChangeText={setHeight}
                placeholder="Contoh: 75"
                keyboardType="decimal-pad"
                placeholderTextColor="#B8B8B8"
              />

              <Text style={styles.label}>Keterangan <Text style={styles.optional}>opsional</Text></Text>
              <TextInput
                testID="input-note"
                style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
                value={note}
                onChangeText={setNote}
                placeholder="Contoh: Sehat, nafsu makan baik"
                multiline
                placeholderTextColor="#B8B8B8"
              />

              <TouchableOpacity testID="save-weight-btn" disabled={saving} style={[styles.saveBtn, saving && { opacity: 0.6 }]} onPress={onSave}>
                <Text style={styles.saveText}>{saving ? 'Menyimpan...' : 'Simpan'}</Text>
              </TouchableOpacity>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  label: { fontSize: 14, color: COLORS.text, marginTop: 14, marginBottom: 8, fontWeight: '500' },
  optional: { color: COLORS.textMuted, fontWeight: '400', fontSize: 12 },
  input: { backgroundColor: COLORS.white, borderRadius: RADIUS.md, paddingHorizontal: 14, paddingVertical: 14, borderWidth: 1, borderColor: COLORS.border, fontSize: 15, color: COLORS.text },
  childChip: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 12, paddingVertical: 8, borderRadius: RADIUS.pill },
  childChipActive: { borderColor: COLORS.primary, backgroundColor: COLORS.pinkBg },
  chipName: { color: COLORS.text, fontWeight: '600' },
  selectedBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.pinkBg, padding: 12, borderRadius: RADIUS.lg, marginTop: 14, ...SHADOW },
  selName: { fontWeight: '800', color: COLORS.primary, fontSize: 15 },
  selMeta: { color: COLORS.text, marginTop: 2, fontSize: 12 },
  saveBtn: { marginTop: 30, backgroundColor: COLORS.primary, padding: 16, borderRadius: RADIUS.pill, alignItems: 'center' },
  saveText: { color: COLORS.white, fontWeight: '800', fontSize: 16 },
  empty: { alignItems: 'center', padding: 24 },
  emptyText: { color: COLORS.textMuted, textAlign: 'center' },
  addBtn: { marginTop: 16, backgroundColor: COLORS.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: RADIUS.pill },
  addBtnText: { color: COLORS.white, fontWeight: '700' },
});
