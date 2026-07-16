import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import * as SecureStore from 'expo-secure-store';
import {
  OidcNativeProvider,
  useOidcAuth,
  type OidcStorageAdapter,
} from 'dinocollab-oidc-auth-native';

import { OIDC_CONFIG, DEMO_MODE, DEMO_USER } from './src/config';
import { SplashScreen } from './src/screens/SplashScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { AdminScreen } from './src/screens/AdminScreen';

// ─── Expo SecureStore adapter ────────────────────────────────────────────────
// Uses iOS Keychain / Android Keystore via expo-secure-store.
// This replaces the default react-native-encrypted-storage adapter for Expo projects.

const expoSecureStorageAdapter: OidcStorageAdapter = {
  getItem: (key) => SecureStore.getItemAsync(key),
  setItem: (key, value) => SecureStore.setItemAsync(key, value),
  removeItem: (key) => SecureStore.deleteItemAsync(key),
};

// ─── Screen navigator (simple stack without react-navigation dep) ─────────────

type Screen = 'home' | 'admin';

function AuthenticatedApp() {
  const [screen, setScreen] = useState<Screen>('home');

  if (screen === 'admin') {
    return <AdminScreen onBack={() => setScreen('home')} />;
  }

  return (
    <HomeScreen onNavigateAdmin={() => setScreen('admin')} />
  );
}

// ─── Root navigation ──────────────────────────────────────────────────────────

function RootNavigator() {
  const { isAuthenticated, loading } = useOidcAuth();
  const [demoAuth, setDemoAuth] = useState(false);

  if (loading) {
    return <SplashScreen message="Restoring session…" />;
  }

  if (DEMO_MODE) {
    if (!demoAuth) {
      return <LoginScreen onDemoLogin={() => setDemoAuth(true)} />;
    }
    // In demo mode, inject a fake auth state via context override
    // (AuthenticatedApp reads useOidcAuth — the real context will still say
    //  not authenticated, so we render HomeScreen/AdminScreen directly
    //  and pass the demo user as props)
    return <DemoAuthenticatedApp onLogout={() => setDemoAuth(false)} />;
  }

  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  return <AuthenticatedApp />;
}

// ─── Demo mode wrapper ────────────────────────────────────────────────────────

function DemoAuthenticatedApp({ onLogout }: { onLogout: () => void }) {
  const [screen, setScreen] = useState<Screen>('home');

  // Inject demo user data directly
  if (screen === 'admin') {
    return <AdminScreen onBack={() => setScreen('home')} />;
  }

  return (
    <HomeScreen onNavigateAdmin={() => setScreen('admin')} />
  );
}

// ─── App root ─────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <OidcNativeProvider
      config={OIDC_CONFIG}
      storage={expoSecureStorageAdapter}
    >
      <StatusBar style="light" />
      <RootNavigator />
    </OidcNativeProvider>
  );
}
