import { Platform, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useOidcAuth, useOidcLogout, useOidcRefresh } from 'dinocollab-oidc-auth-native';
import { useState } from 'react';

import { HintRow } from '@/components/hint-row';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing, Colors } from '@/constants/theme';
import { useColorScheme } from 'react-native';

export default function HomeScreen() {
  const router = useRouter();
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'unspecified' ? 'light' : scheme];

  const { userName, roles, user } = useOidcAuth();
  const { logout, loading: logoutLoading, error: logoutError } = useOidcLogout({
    onChangeStatus: (s) => {
      if (!s.IsOpen && s.message) Alert.alert('Logout Error', s.message);
    },
  });
  const { refresh, loading: refreshLoading, error: refreshError } = useOidcRefresh();

  const [refreshed, setRefreshed] = useState(false);

  const handleRefresh = async () => {
    await refresh();
    setRefreshed(true);
    setTimeout(() => setRefreshed(false), 2000);
  };

  const isAdmin = roles.some((r) =>
    ['admin', 'superadmin'].includes(r.toLowerCase())
  );

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedView style={styles.header}>
          <ThemedText type="title">Welcome, {userName ?? 'User'} 👋</ThemedText>
          <TouchableOpacity onPress={logout} disabled={logoutLoading} style={styles.logoutBtn}>
            <ThemedText type="small" style={{ color: '#ef4444' }}>{logoutLoading ? '…' : 'Sign Out'}</ThemedText>
          </TouchableOpacity>
        </ThemedView>

        <ThemedView type="backgroundElement" style={styles.card}>
          <HintRow
            title="Status"
            hint={<ThemedText type="small" style={{ color: '#22c55e', fontWeight: 'bold' }}>🟢 Authenticated</ThemedText>}
          />
          <HintRow 
            title="Roles" 
            hint={<ThemedText type="small" style={{ fontWeight: 'bold' }}>{roles.length > 0 ? roles.join(', ') : 'None'}</ThemedText>} 
          />
        </ThemedView>

        <ThemedView type="backgroundElement" style={styles.card}>
          <ThemedText type="small" style={{ marginBottom: Spacing.two, fontWeight: 'bold', textTransform: 'uppercase', opacity: 0.6 }}>ID Token Claims</ThemedText>
          <ThemedText type="code" style={{ fontSize: 12 }}>
            {JSON.stringify(user, null, 2)}
          </ThemedText>
        </ThemedView>

        <ThemedView style={styles.actionsGrid}>
          <TouchableOpacity style={[styles.actionBtn, { borderColor: colors.backgroundSelected }]} onPress={handleRefresh} disabled={refreshLoading}>
            <ThemedText type="small">{refreshLoading ? 'Refreshing…' : refreshed ? '✅ Refreshed!' : '🔄 Refresh Token'}</ThemedText>
          </TouchableOpacity>

          {isAdmin && (
            <TouchableOpacity style={[styles.actionBtn, { borderColor: colors.backgroundSelected }]} onPress={() => router.push('/admin')}>
              <ThemedText type="small">🛡️ Admin Area</ThemedText>
            </TouchableOpacity>
          )}
        </ThemedView>

        {(logoutError || refreshError) && (
           <ThemedView type="backgroundElement" style={[styles.card, { borderColor: '#7f1d1d', borderWidth: 1 }]}>
             <ThemedText style={{ color: '#ef4444' }}>{logoutError ?? refreshError}</ThemedText>
           </ThemedView>
        )}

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
    paddingBottom: BottomTabInset + Spacing.three,
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    width: '100%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.four,
    width: '100%',
  },
  logoutBtn: {
    padding: Spacing.two,
  },
  card: {
    gap: Spacing.three,
    alignSelf: 'stretch',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.four,
    borderRadius: Spacing.four,
    width: '100%',
  },
  actionsGrid: {
    flexDirection: 'row',
    gap: Spacing.three,
    width: '100%',
  },
  actionBtn: {
    flex: 1,
    borderWidth: 1,
    borderRadius: Spacing.three,
    padding: Spacing.three,
    alignItems: 'center',
  },
});
