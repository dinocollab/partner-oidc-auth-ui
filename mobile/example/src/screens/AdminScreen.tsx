import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { useOidcAuth } from 'dinocollab-oidc-auth-native';
import { Colors, FontSize, Spacing, Radius } from '../theme';

const REQUIRED_ROLES = ['admin', 'superadmin'];

interface AdminScreenProps {
  onBack: () => void;
}

export function AdminScreen({ onBack }: AdminScreenProps) {
  const { roles, userName } = useOidcAuth();

  const isAdmin = roles.some((r) =>
    REQUIRED_ROLES.includes(r.toLowerCase())
  );

  // ── Access denied ──
  if (!isAdmin) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.deniedContent}>
          <Text style={styles.deniedIcon}>🚫</Text>
          <Text style={styles.deniedTitle}>Access Denied</Text>
          <Text style={styles.deniedDesc}>
            You need the <Text style={styles.highlight}>admin</Text> or{' '}
            <Text style={styles.highlight}>superadmin</Text> role to view this page.
          </Text>
          <Text style={styles.yourRoles}>
            Your current roles:{' '}
            <Text style={styles.highlight}>
              {roles.length > 0 ? roles.join(', ') : 'none'}
            </Text>
          </Text>
          <TouchableOpacity style={styles.backBtn} onPress={onBack} activeOpacity={0.8}>
            <Text style={styles.backBtnText}>← Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ── Admin panel ──
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>

        {/* Header */}
        <View style={styles.adminHeader}>
          <TouchableOpacity onPress={onBack} style={styles.backLink}>
            <Text style={styles.backLinkText}>← Back</Text>
          </TouchableOpacity>
          <View style={styles.titleRow}>
            <Text style={styles.shieldIcon}>🛡️</Text>
            <Text style={styles.title}>Admin Panel</Text>
          </View>
          <Text style={styles.subtitle}>
            Signed in as <Text style={styles.highlight}>{userName}</Text>
          </Text>
        </View>

        {/* Role confirmation */}
        <View style={[styles.card, styles.successCard]}>
          <Text style={styles.successText}>
            ✅ Role-based access verified
          </Text>
          <Text style={styles.successSubtext}>
            Required: admin or superadmin · Your roles: {roles.join(', ')}
          </Text>
        </View>

        {/* Mock admin sections */}
        {MOCK_SECTIONS.map((section) => (
          <View key={section.id} style={styles.card}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionIcon}>{section.icon}</Text>
              <Text style={styles.sectionTitle}>{section.title}</Text>
            </View>
            <Text style={styles.sectionDesc}>{section.description}</Text>

            <View style={styles.mockItems}>
              {section.items.map((item, idx) => (
                <View key={idx} style={styles.mockItem}>
                  <View style={styles.mockItemDot} />
                  <Text style={styles.mockItemText}>{item}</Text>
                </View>
              ))}
            </View>
          </View>
        ))}

      </ScrollView>
    </SafeAreaView>
  );
}

const MOCK_SECTIONS = [
  {
    id: 'users',
    icon: '👥',
    title: 'User Management',
    description: 'Manage registered users, roles, and permissions.',
    items: ['Alice Johnson — admin', 'Bob Smith — editor', 'Carol White — viewer'],
  },
  {
    id: 'audit',
    icon: '📋',
    title: 'Audit Log',
    description: 'Recent authentication events from the OIDC server.',
    items: [
      'Login · alice@example.com · just now',
      'Token refresh · bob@example.com · 2m ago',
      'Logout · carol@example.com · 15m ago',
    ],
  },
  {
    id: 'settings',
    icon: '⚙️',
    title: 'System Settings',
    description: 'Configure token lifetimes, scopes, and client settings.',
    items: [
      'Access token lifetime: 3600s',
      'Refresh token lifetime: 86400s',
      'Allowed scopes: openid profile email',
    ],
  },
];

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  scroll: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  // Access denied state
  deniedContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  deniedIcon: {
    fontSize: 64,
    marginBottom: Spacing.sm,
  },
  deniedTitle: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: Colors.error,
  },
  deniedDesc: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  yourRoles: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    textAlign: 'center',
  },
  backBtn: {
    marginTop: Spacing.lg,
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  backBtnText: {
    color: Colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: '600',
  },
  // Admin panel
  adminHeader: {
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  backLink: {
    alignSelf: 'flex-start',
  },
  backLinkText: {
    color: Colors.primaryLight,
    fontSize: FontSize.md,
    fontWeight: '500',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  shieldIcon: {
    fontSize: 28,
  },
  title: {
    fontSize: FontSize.xxl,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  highlight: {
    color: Colors.primaryLight,
    fontWeight: '600',
  },
  card: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.sm,
  },
  successCard: {
    backgroundColor: '#0c2a1e',
    borderColor: '#166534',
  },
  successText: {
    color: Colors.success,
    fontSize: FontSize.md,
    fontWeight: '600',
  },
  successSubtext: {
    color: '#86efac',
    fontSize: FontSize.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  sectionIcon: {
    fontSize: 22,
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  sectionDesc: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  mockItems: {
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  mockItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  mockItemDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.primary,
  },
  mockItemText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontFamily: 'monospace',
  },
});
