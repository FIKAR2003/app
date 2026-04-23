import React from 'react';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#FFF8FA' } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="child/new" />
        <Stack.Screen name="weight/new" />
        <Stack.Screen name="chart/[id]" />
        <Stack.Screen name="education/[id]" />
      </Stack>
    </SafeAreaProvider>
  );
}
