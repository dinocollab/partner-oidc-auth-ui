import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Image,
  Alert,
} from 'react-native';
import {
  useOidcAuth,
  useOidcLogout,
  useOidcRefresh,
} from 'dinocollab-oidc-auth-native';
import { Colors, FontSize, Spacing, Radius } from '../theme';

interface HomeScreenProps {
  onNavigateAdmin?: () => void;
}

export function HomeScreen({ onNavigateAdmin }: HomeScreenProps) {
  const { userName, avatar, roles, user } = useOidcAuth();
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
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} bounces={false}>

        {/* ── Header ── */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            {avatar ? (
              <Image source={{ uri: avatar }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarFallback}>
                <Text style={styles.avatarInitial}>
                  {(userName ?? 'U').charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
            <View>
              <Text style={styles.greeting}>Welcome back 👋</Text>
              <Text style={styles.userName}>{userName ?? 'User'}</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.logoutBtn}
            onPress={logout}
            disabled={logoutLoading}
            activeOpacity={0.8}
          >
            <Text style={styles.logoutText}>
              {logoutLoading ? '…' : 'Sign Out'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* ── Status card ── */}
        <View style={styles.card}>
          <View style={styles.cardRow}>
            <Text style={styles.statusDot}>🟢</Text>
            <Text style={styles.statusText}>Authenticated</Text>
          </View>

          {/* Roles */}
          <View style={styles.rolesSection}>
            <Text style={styles.sectionLabel}>Roles</Text>
            <View style={styles.rolesList}>
              {roles.length > 0 ? (
                roles.map((role) => (
                  <View key={role} style={styles.roleBadge}>
                    <Text style={styles.roleBadgeText}>{role}</Text>
                  </View>
                ))
              ) : (
                <Text style={styles.noRoles}>No roles assigned</Text>
              )}
            </View>
          </View>
        </View>

        {/* ── Claims inspector ── */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>ID Token Claims</Text>
          <View style={styles.claimsBox}>
            <Text style={styles.claimsJson}>
              {JSON.stringify(user, null, 2)}
            </Text>
          </View>
        </View>

        {/* ── Actions ── */}
        <View style={styles.actionsGrid}>

          {/* Refresh token */}
          <TouchableOpacity
            style={[styles.actionBtn, styles.actionRefresh]}
            onPress={handleRefresh}
            disabled={refreshLoading}
            activeOpacity={0.8}
          >
            <Text style={styles.actionIcon}>{refreshed ? '✅' : '🔄'}</Text>
            <Text style={styles.actionLabel}>
              {refreshLoading ? 'Refreshing…' : refreshed ? 'Refreshed!' : 'Refresh Token'}
            </Text>
          </TouchableOpacity>

          {/* Admin area (only shown if user has admin role) */}
          {isAdmin && onNavigateAdmin && (
            <TouchableOpacity
              style={[styles.actionBtn, styles.actionAdmin]}
              onPress={onNavigateAdmin}
              activeOpacity={0.8}
            >
              <Text style={styles.actionIcon}>🛡️</Text>
              <Text style={styles.actionLabel}>Admin Area</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* ── Errors ── */}
        {(logoutError || refreshError) && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{logoutError ?? refreshError}</Text>
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  scroll: {
    padding: Spacing.lg,
    paddingTop: Spacing.xl,
    gap: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: Radius.full,
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  avatarFallback: {
    width: 48,
    height: 48,
    borderRadius: Radius.full,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitial: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: '#fff',
  },
  greeting: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  userName: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  logoutBtn: {
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  logoutText: {
    color: Colors.error,
    fontSize: FontSize.sm,
    fontWeight: '600',
  },
  card: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.md,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  statusDot: {
    fontSize: 14,
  },
  statusText: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.success,
  },
  sectionLabel: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  rolesSection: {
    gap: Spacing.sm,
  },
  rolesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  roleBadge: {
    backgroundColor: Colors.roleBadge,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderWidth: 1,
    borderColor: '#3730a3',
  },
  roleBadgeText: {
    color: Colors.roleBadgeText,
    fontSize: FontSize.sm,
    fontWeight: '600',
  },
  noRoles: {
    color: Colors.textMuted,
    fontSize: FontSize.sm,
    fontStyle: 'italic',
  },
  claimsBox: {
    backgroundColor: Colors.bg,
    borderRadius: Radius.sm,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  claimsJson: {
    color: Colors.primaryLight,
    fontSize: FontSize.xs,
    fontFamily: 'monospace',
    lineHeight: 18,
  },
  actionsGrid: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  actionBtn: {
    flex: 1,
    borderRadius: Radius.md,
    padding: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.sm,
    borderWidth: 1,
  },
  actionRefresh: {
    backgroundColor: '#0c2a1e',
    borderColor: '#166534',
  },
  actionAdmin: {
    backgroundColor: '#1e1b4b',
    borderColor: '#3730a3',
  },
  actionIcon: {
    fontSize: 28,
  },
  actionLabel: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  errorBox: {
    backgroundColor: '#450a0a',
    borderRadius: Radius.sm,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: '#7f1d1d',
  },
  errorText: {
    color: '#fca5a5',
    fontSize: FontSize.sm,
  },
});
