import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { useRouter, Link } from 'expo-router';
import { useAuth } from '../src/auth';
import { COLORS, RADIUS, SHADOW } from '../src/theme';

export default function Register() {
  const router = useRouter();
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const onSubmit = async () => {
    if (!name.trim() || !email.trim() || !password) return Alert.alert('Lengkapi', 'Semua field wajib diisi');
    if (password.length < 6) return Alert.alert('Password lemah', 'Minimal 6 karakter');
    try {
      setBusy(true);
      await register(email.trim(), password, name.trim());
      router.replace('/(tabs)/home' as any);
    } catch (e: any) {
      Alert.alert('Gagal daftar', e.message);
    } finally { setBusy(false); }
  };

  return (
    <SafeAreaView testID="register-screen" edges={['top']} style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          <View style={styles.logoWrap}>
            <View style={styles.logoCircle}>
              <MaterialCommunityIcons name="account-plus" size={60} color={COLORS.primary} />
            </View>
            <Text style={styles.title}>Daftar Akun</Text>
            <Text style={styles.subtitle}>Pantau gizi anak lebih mudah</Text>
          </View>

          <Text style={styles.label}>Nama</Text>
          <View style={styles.inputRow}>
            <Ionicons name="person-outline" size={18} color={COLORS.primary} />
            <TextInput testID="reg-name" style={styles.input} value={name} onChangeText={setName} placeholder="Nama lengkap" placeholderTextColor="#B8B8B8" />
          </View>

          <Text style={styles.label}>Email</Text>
          <View style={styles.inputRow}>
            <Ionicons name="mail-outline" size={18} color={COLORS.primary} />
            <TextInput testID="reg-email" style={styles.input} value={email} onChangeText={setEmail} placeholder="email@contoh.com" placeholderTextColor="#B8B8B8" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />
          </View>

          <Text style={styles.label}>Password</Text>
          <View style={styles.inputRow}>
            <Ionicons name="lock-closed-outline" size={18} color={COLORS.primary} />
            <TextInput testID="reg-password" style={styles.input} value={password} onChangeText={setPassword} placeholder="Minimal 6 karakter" placeholderTextColor="#B8B8B8" secureTextEntry autoCapitalize="none" />
          </View>

          <TouchableOpacity testID="reg-submit" disabled={busy} style={[styles.btn, busy && { opacity: 0.6 }]} onPress={onSubmit}>
            <Text style={styles.btnText}>{busy ? 'Memproses...' : 'Daftar'}</Text>
          </TouchableOpacity>

          <View style={styles.switchRow}>
            <Text style={styles.switchText}>Sudah punya akun? </Text>
            <Link href="/login" asChild>
              <TouchableOpacity testID="goto-login"><Text style={styles.switchLink}>Masuk</Text></TouchableOpacity>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  logoWrap: { alignItems: 'center', marginTop: 20, marginBottom: 20 },
  logoCircle: { width: 110, height: 110, borderRadius: 55, backgroundColor: COLORS.pinkBg, alignItems: 'center', justifyContent: 'center', ...SHADOW },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.primary, marginTop: 14 },
  subtitle: { color: COLORS.textMuted, marginTop: 4 },
  label: { fontSize: 14, color: COLORS.text, marginTop: 14, marginBottom: 8, fontWeight: '500' },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: COLORS.white, borderRadius: RADIUS.md, paddingHorizontal: 14, borderWidth: 1, borderColor: COLORS.border },
  input: { flex: 1, paddingVertical: 14, fontSize: 15, color: COLORS.text },
  btn: { marginTop: 24, backgroundColor: COLORS.primary, padding: 16, borderRadius: RADIUS.pill, alignItems: 'center' },
  btnText: { color: COLORS.white, fontWeight: '800', fontSize: 16 },
  switchRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  switchText: { color: COLORS.text },
  switchLink: { color: COLORS.primary, fontWeight: '800' },
});
