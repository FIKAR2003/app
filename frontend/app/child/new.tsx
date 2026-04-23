import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import ScreenHeader from '../../src/components/ScreenHeader';
import DatePickerField from '../../src/components/DatePickerField';
import { api } from '../../src/api';
import { COLORS, RADIUS, SHADOW } from '../../src/theme';

export default function DataAnak() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editing = !!id;

  const [name, setName] = useState('');
  const [birth, setBirth] = useState('');
  const [gender, setGender] = useState<'perempuan' | 'laki-laki'>('perempuan');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id) {
      api.getChild(id).then((c) => {
        setName(c.name);
        setBirth(c.birth_date);
        setGender(c.gender as any);
      }).catch(() => {});
    }
  }, [id]);

  const onSave = async () => {
    if (!name.trim()) return Alert.alert('Lengkapi data', 'Nama anak wajib diisi');
    if (!birth) return Alert.alert('Lengkapi data', 'Tanggal lahir wajib diisi');
    try {
      setSaving(true);
      if (editing) {
        await api.updateChild(id!, { name, birth_date: birth, gender });
      } else {
        await api.createChild({ name, birth_date: birth, gender, avatar_color: gender === 'laki-laki' ? 'blue' : 'pink' });
      }
      router.back();
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setSaving(false);
    }
  };

  const onDelete = () => {
    Alert.alert('Hapus anak?', 'Data dan seluruh riwayatnya akan dihapus.', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus', style: 'destructive', onPress: async () => {
          await api.deleteChild(id!);
          router.back();
        } },
    ]);
  };

  return (
    <SafeAreaView testID="data-anak-screen" edges={['top']} style={styles.safe}>
      <ScreenHeader title="Data Anak" rightIcon={editing ? 'trash-outline' : undefined} onRightPress={editing ? onDelete : undefined} rightTestID="delete-child-btn" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
          <View style={styles.avatarBig}>
            <MaterialCommunityIcons name={gender === 'laki-laki' ? 'baby-face-outline' : 'baby-face'} size={100} color={gender === 'laki-laki' ? COLORS.blue : COLORS.primary} />
          </View>

          <Text style={styles.label}>Nama Anak</Text>
          <TextInput
            testID="input-name"
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Masukkan nama anak"
            placeholderTextColor="#B8B8B8"
          />

          <DatePickerField testID="input-birthdate" label="Tanggal Lahir" value={birth} onChange={setBirth} />

          <Text style={styles.label}>Jenis Kelamin</Text>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <TouchableOpacity testID="gender-perempuan" style={styles.radio} onPress={() => setGender('perempuan')}>
              <View style={[styles.radioOuter, gender === 'perempuan' && styles.radioOuterActive]}>
                {gender === 'perempuan' && <Ionicons name="checkmark" size={14} color="#fff" />}
              </View>
              <Text style={styles.radioLabel}>Perempuan</Text>
            </TouchableOpacity>
            <TouchableOpacity testID="gender-laki" style={styles.radio} onPress={() => setGender('laki-laki')}>
              <View style={[styles.radioOuter, gender === 'laki-laki' && styles.radioOuterActive]}>
                {gender === 'laki-laki' && <Ionicons name="checkmark" size={14} color="#fff" />}
              </View>
              <Text style={styles.radioLabel}>Laki-laki</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity testID="save-child-btn" disabled={saving} style={[styles.saveBtn, saving && { opacity: 0.6 }]} onPress={onSave}>
            <Text style={styles.saveText}>{saving ? 'Menyimpan...' : 'Simpan'}</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  avatarBig: {
    alignSelf: 'center', width: 150, height: 150, borderRadius: 75,
    backgroundColor: COLORS.pinkBg, alignItems: 'center', justifyContent: 'center',
    marginVertical: 10, ...SHADOW,
  },
  label: { fontSize: 14, color: COLORS.text, marginTop: 14, marginBottom: 8, fontWeight: '500' },
  input: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.md,
    paddingHorizontal: 14, paddingVertical: 14,
    borderWidth: 1, borderColor: COLORS.border, fontSize: 15, color: COLORS.text,
  },
  radio: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: COLORS.white, padding: 14, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border },
  radioOuter: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  radioOuterActive: { backgroundColor: COLORS.primary },
  radioLabel: { color: COLORS.text, fontWeight: '600' },
  saveBtn: { marginTop: 30, backgroundColor: COLORS.primary, padding: 16, borderRadius: RADIUS.pill, alignItems: 'center' },
  saveText: { color: COLORS.white, fontWeight: '800', fontSize: 16 },
});
