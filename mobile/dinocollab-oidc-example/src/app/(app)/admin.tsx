import { StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useOidcAuth } from 'dinocollab-oidc-auth-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing, MaxContentWidth } from '@/constants/theme';
import { useColorScheme } from 'react-native';
import { Colors } from '@/constants/theme';

const REQUIRED_ROLES = ['admin', 'superadmin'];

export default function AdminScreen() {
  const router = useRouter();
  const { roles, userName } = useOidcAuth();
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'unspecified' ? 'light' : scheme];

  const isAdmin = roles.some((r) =>
    REQUIRED_ROLES.includes(r.toLowerCase())
  );

  if (!isAdmin) {
    return (
      <ThemedView style={styles.container}>
        <SafeAreaView style={[styles.safeArea, { justifyContent: 'center', alignItems: 'center' }]}>
          <ThemedText style={{ fontSize: 64 }}>🚫</ThemedText>
          <ThemedText type="title" style={{ color: '#ef4444', marginTop: Spacing.three }}>Access Denied</ThemedText>
          <ThemedText style={{ textAlign: 'center', marginTop: Spacing.two }}>
            You need the admin or superadmin role to view this page.
          </ThemedText>
          <TouchableOpacity onPress={() => router.back()} style={[styles.backBtn, { borderColor: colors.backgroundSelected }]}>
            <ThemedText>← Go Back</ThemedText>
          </TouchableOpacity>
        </SafeAreaView>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedView style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <ThemedText type="small" style={{ opacity: 0.7 }}>← Back</ThemedText>
          </TouchableOpacity>
          <ThemedText type="title" style={{ marginTop: Spacing.two }}>🛡️ Admin Panel</ThemedText>
          <ThemedText style={{ marginTop: Spacing.one }}>Signed in as {userName}</ThemedText>
        </ThemedView>

        <ThemedView type="backgroundElement" style={[styles.card, { borderColor: '#166534', borderWidth: 1 }]}>
          <ThemedText style={{ color: '#22c55e', fontWeight: 'bold' }}>✅ Role-based access verified</ThemedText>
          <ThemedText type="small" style={{ color: '#22c55e', marginTop: Spacing.one }}>Your roles: {roles.join(', ')}</ThemedText>
        </ThemedView>

        <ThemedView type="backgroundElement" style={styles.card}>
          <ThemedText type="small" style={{ fontWeight: 'bold', textTransform: 'uppercase', opacity: 0.6 }}>👥 User Management</ThemedText>
          <ThemedText type="small" style={{ marginTop: Spacing.two }}>Alice Johnson — admin</ThemedText>
          <ThemedText type="small" style={{ marginTop: Spacing.one }}>Bob Smith — editor</ThemedText>
        </ThemedView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    gap: Spacing.four,
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    width: '100%',
  },
  header: {
    marginTop: Spacing.four,
  },
  card: {
    padding: Spacing.four,
    borderRadius: Spacing.four,
  },
  backBtn: {
    marginTop: Spacing.four,
    borderWidth: 1,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.two,
  },
});
