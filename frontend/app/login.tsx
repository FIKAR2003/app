import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { useRouter, Link } from 'expo-router';
import { useAuth } from '../src/auth';
import { COLORS, RADIUS, SHADOW } from '../src/theme';

export default function Login() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);

  const onSubmit = async () => {
    if (!email.trim() || !password) return Alert.alert('Lengkapi', 'Email dan password wajib diisi');
    try {
      setBusy(true);
      await login(email.trim(), password);
      router.replace('/(tabs)/home' as any);
    } catch (e: any) {
      Alert.alert('Gagal masuk', e.message);
    } finally { setBusy(false); }
  };

  return (
    <SafeAreaView testID="login-screen" edges={['top']} style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          <View style={styles.logoWrap}>
            <View style={styles.logoCircle}>
              <MaterialCommunityIcons name="baby-face" size={72} color={COLORS.primary} />
            </View>
            <Text style={styles.title}>Masuk</Text>
            <Text style={styles.subtitle}>Selamat datang kembali, Bu 💕</Text>
          </View>

          <Text style={styles.label}>Email</Text>
          <View style={styles.inputRow}>
            <Ionicons name="mail-outline" size={18} color={COLORS.primary} />
            <TextInput
              testID="login-email"
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="email@contoh.com"
              placeholderTextColor="#B8B8B8"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <Text style={styles.label}>Password</Text>
          <View style={styles.inputRow}>
            <Ionicons name="lock-closed-outline" size={18} color={COLORS.primary} />
            <TextInput
              testID="login-password"
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="Masukkan password"
              placeholderTextColor="#B8B8B8"
              secureTextEntry={!showPw}
              autoCapitalize="none"
            />
            <TouchableOpacity onPress={() => setShowPw((s) => !s)}>
              <Ionicons name={showPw ? 'eye-off-outline' : 'eye-outline'} size={18} color={COLORS.textMuted} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity testID="login-submit" disabled={busy} style={[styles.btn, busy && { opacity: 0.6 }]} onPress={onSubmit}>
            <Text style={styles.btnText}>{busy ? 'Memproses...' : 'Masuk'}</Text>
          </TouchableOpacity>

          <TouchableOpacity testID="forgot-password-btn" onPress={() => Alert.alert('Lupa Password', 'Fitur reset password via email akan hadir. Untuk demo, gunakan akun:\n\n📧 admin@edukasigizi.id\n🔑 admin123\n\nAtau hubungi admin untuk reset.')}>
            <Text style={{ color: COLORS.primary, textAlign: 'center', marginTop: 14, fontWeight: '600' }}>Lupa password?</Text>
          </TouchableOpacity>

          <View style={styles.switchRow}>
            <Text style={styles.switchText}>Belum punya akun? </Text>
            <Link href="/register" asChild>
              <TouchableOpacity testID="goto-register"><Text style={styles.switchLink}>Daftar</Text></TouchableOpacity>
            </Link>
          </View>

          <View style={styles.hintBox}>
            <Text style={styles.hintTitle}>Coba akun demo:</Text>
            <Text style={styles.hintText}>📧 admin@edukasigizi.id</Text>
            <Text style={styles.hintText}>🔑 admin123</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  logoWrap: { alignItems: 'center', marginTop: 20, marginBottom: 24 },
  logoCircle: { width: 120, height: 120, borderRadius: 60, backgroundColor: COLORS.pinkBg, alignItems: 'center', justifyContent: 'center', ...SHADOW },
  title: { fontSize: 26, fontWeight: '800', color: COLORS.primary, marginTop: 14 },
  subtitle: { color: COLORS.textMuted, marginTop: 4 },
  label: { fontSize: 14, color: COLORS.text, marginTop: 14, marginBottom: 8, fontWeight: '500' },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: COLORS.white, borderRadius: RADIUS.md, paddingHorizontal: 14, borderWidth: 1, borderColor: COLORS.border },
  input: { flex: 1, paddingVertical: 14, fontSize: 15, color: COLORS.text },
  btn: { marginTop: 24, backgroundColor: COLORS.primary, padding: 16, borderRadius: RADIUS.pill, alignItems: 'center' },
  btnText: { color: COLORS.white, fontWeight: '800', fontSize: 16 },
  switchRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  switchText: { color: COLORS.text },
  switchLink: { color: COLORS.primary, fontWeight: '800' },
  hintBox: { marginTop: 28, padding: 14, backgroundColor: COLORS.pinkBg, borderRadius: RADIUS.lg },
  hintTitle: { color: COLORS.primary, fontWeight: '800', marginBottom: 4 },
  hintText: { color: COLORS.text, fontSize: 13 },
});
