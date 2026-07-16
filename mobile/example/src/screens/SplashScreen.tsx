import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { Colors, FontSize, Spacing } from '../theme';

interface SplashScreenProps {
  message?: string;
}

export function SplashScreen({ message = 'Loading…' }: SplashScreenProps) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Logo mark */}
        <View style={styles.logoBox}>
          <Text style={styles.logoText}>🔐</Text>
        </View>

        <Text style={styles.appName}>OIDC Auth Example</Text>
        <Text style={styles.tagline}>dinocollab-oidc-auth-native</Text>

        <ActivityIndicator
          size="large"
          color={Colors.primary}
          style={styles.spinner}
        />
        <Text style={styles.message}>{message}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  logoBox: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: Colors.bgCard,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  logoText: {
    fontSize: 40,
  },
  appName: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  tagline: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    fontFamily: 'monospace',
    marginBottom: Spacing.xxl,
  },
  spinner: {
    marginBottom: Spacing.md,
  },
  message: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
});
