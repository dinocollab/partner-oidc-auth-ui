import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme, View, ActivityIndicator } from 'react-native';
import { OidcNativeProvider, useOidcAuth, type OidcStorageAdapter } from 'dinocollab-oidc-auth-native';
import * as SecureStore from 'expo-secure-store';
import { useState } from 'react';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';
import { LoginScreen } from '@/components/login-screen';
import { OIDC_CONFIG, DEMO_MODE, DEMO_USER } from '@/config';

SplashScreen.preventAutoHideAsync();

const expoSecureStorageAdapter: OidcStorageAdapter = {
  getItem: (key) => SecureStore.getItemAsync(key),
  setItem: (key, value) => SecureStore.setItemAsync(key, value),
  removeItem: (key) => SecureStore.deleteItemAsync(key),
};

function RootNavigator() {
  const { isAuthenticated, loading } = useOidcAuth();
  const [demoAuth, setDemoAuth] = useState(false);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (DEMO_MODE) {
    if (!demoAuth) {
      return (
        <>
          <AnimatedSplashOverlay />
          <LoginScreen onDemoLogin={() => setDemoAuth(true)} />
        </>
      );
    }
    return (
      <>
        <AnimatedSplashOverlay />
        <AppTabs />
      </>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <AnimatedSplashOverlay />
        <LoginScreen />
      </>
    );
  }

  return (
    <>
      <AnimatedSplashOverlay />
      <AppTabs />
    </>
  );
}

export default function TabLayout() {
  const colorScheme = useColorScheme();
  return (
    <OidcNativeProvider config={OIDC_CONFIG} storage={expoSecureStorageAdapter}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <RootNavigator />
      </ThemeProvider>
    </OidcNativeProvider>
  );
}
