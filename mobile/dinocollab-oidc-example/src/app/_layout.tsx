import { DarkTheme, DefaultTheme, ThemeProvider, Slot } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';
import { OidcNativeProvider, useOidcProtectedRoute } from 'dinocollab-oidc-auth-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { OIDC_CONFIG } from '@/config';

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  // Automatically guards the (auth) route group!
  useOidcProtectedRoute({
    authGroup: '(auth)',
    loginRoute: '/login',
    homeRoute: '/',
  });

  return (
    <>
      <AnimatedSplashOverlay />
      <Slot />
    </>
  );
}

export default function TabLayout() {
  const colorScheme = useColorScheme();
  return (
    <OidcNativeProvider config={OIDC_CONFIG}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <RootNavigator />
      </ThemeProvider>
    </OidcNativeProvider>
  );
}

