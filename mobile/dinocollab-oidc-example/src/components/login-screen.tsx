import React, { useState } from 'react';
import { StyleSheet, ActivityIndicator, Alert, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useOidcLogin } from 'dinocollab-oidc-auth-native';

import { AnimatedIcon } from '@/components/animated-icon';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing, MaxContentWidth, BottomTabInset, Colors } from '@/constants/theme';
import { DEMO_MODE } from '@/config';
import { useColorScheme } from 'react-native';

export function LoginScreen({ onDemoLogin }: { onDemoLogin?: () => void }) {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'unspecified' ? 'light' : scheme];
  const { login, loading, error } = useOidcLogin({
    onChangeStatus: (s) => {
      if (!s.IsOpen && s.message) {
        Alert.alert('Auth Error', s.message);
      }
    },
  });

  const [pressed, setPressed] = useState(false);

  const handlePress = async () => {
    if (DEMO_MODE && onDemoLogin) {
      onDemoLogin();
      return;
    }
    setPressed(true);
    await login();
    setPressed(false);
  };

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedView style={styles.heroSection}>
          <AnimatedIcon />
          <ThemedText type="title" style={styles.title}>
            Welcome Back
          </ThemedText>
          <ThemedText style={{ textAlign: 'center', marginTop: Spacing.two }}>
            Sign in with your organization account to continue.
          </ThemedText>
        </ThemedView>

        {DEMO_MODE && (
          <ThemedView type="backgroundElement" style={[styles.stepContainer, { borderColor: '#92400e', borderWidth: 1 }]}>
            <ThemedText style={{ color: '#f59e0b', textAlign: 'center', fontWeight: 'bold' }}>⚡ DEMO MODE — No real server needed</ThemedText>
          </ThemedView>
        )}

        {error ? (
          <ThemedView type="backgroundElement" style={[styles.stepContainer, { borderColor: '#7f1d1d', borderWidth: 1 }]}>
            <ThemedText style={{ color: '#ef4444' }}>⚠️ {error}</ThemedText>
          </ThemedView>
        ) : null}

        <TouchableOpacity
          style={[styles.button, { backgroundColor: colors.text }, (loading || pressed) && styles.buttonDisabled]}
          onPress={handlePress}
          disabled={loading || pressed}
          activeOpacity={0.8}
        >
          {loading || pressed ? (
            <ActivityIndicator color={colors.background} />
          ) : (
            <ThemedText style={[styles.buttonText, { color: colors.background }]}>
              {DEMO_MODE ? 'Enter Demo Mode' : 'Sign In with OIDC'}
            </ThemedText>
          )}
        </TouchableOpacity>

        <ThemedText type="small" style={{ marginTop: Spacing.five, opacity: 0.7 }}>
          Redirect URI: dinocollaboidcexample://authentication/login-callback
        </ThemedText>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    flexDirection: 'row',
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    alignItems: 'center',
    gap: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.three,
    maxWidth: MaxContentWidth,
  },
  heroSection: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    paddingHorizontal: Spacing.four,
    gap: Spacing.four,
  },
  title: {
    textAlign: 'center',
  },
  stepContainer: {
    gap: Spacing.three,
    alignSelf: 'stretch',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.four,
    borderRadius: Spacing.four,
  },
  button: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Spacing.three,
    paddingVertical: Spacing.three,
    marginTop: Spacing.four,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '700',
  },
});
