import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform, Modal } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS } from '../theme';
import { formatDate } from '../api';

type Props = {
  label?: string;
  value: string; // YYYY-MM-DD
  onChange: (v: string) => void;
  testID?: string;
};

export default function DatePickerField({ label, value, onChange, testID }: Props) {
  const [show, setShow] = useState(false);
  const current = value ? new Date(value) : new Date();

  const handleChange = (_e: any, selected?: Date) => {
    if (Platform.OS !== 'ios') setShow(false);
    if (selected) {
      const iso = selected.toISOString().slice(0, 10);
      onChange(iso);
    }
  };

  return (
    <View style={{ marginBottom: 12 }}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TouchableOpacity testID={testID} style={styles.field} onPress={() => setShow(true)}>
        <Text style={styles.text}>{value ? formatDate(value) : 'Pilih tanggal'}</Text>
        <Ionicons name="calendar-outline" size={20} color={COLORS.primary} />
      </TouchableOpacity>
      {Platform.OS === 'ios' ? (
        <Modal visible={show} transparent animationType="slide">
          <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={() => setShow(false)}>
            <View style={styles.iosPicker}>
              <DateTimePicker value={current} mode="date" display="spinner" onChange={handleChange} />
              <TouchableOpacity style={styles.doneBtn} onPress={() => setShow(false)}>
                <Text style={styles.doneText}>Selesai</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </Modal>
      ) : show ? (
        <DateTimePicker value={current} mode="date" display="default" onChange={handleChange} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 14, color: COLORS.text, marginBottom: 6, fontWeight: '500' },
  field: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: COLORS.white, borderRadius: RADIUS.md,
    paddingHorizontal: 14, paddingVertical: 14,
    borderWidth: 1, borderColor: COLORS.border,
  },
  text: { color: COLORS.text, fontSize: 15 },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  iosPicker: { backgroundColor: '#fff', paddingBottom: 24 },
  doneBtn: { alignSelf: 'flex-end', padding: 16 },
  doneText: { color: COLORS.primary, fontWeight: '700' },
});
