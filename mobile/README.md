# dinocollab-oidc-auth-native

> React Native hooks and provider for OIDC authentication — Expo & bare workflow.
> The mobile counterpart of [`dinocollab-oidc-auth-ui`](https://www.npmjs.com/package/dinocollab-oidc-auth-ui).

[![npm version](https://img.shields.io/npm/v/dinocollab-oidc-auth-native.svg)](https://www.npmjs.com/package/dinocollab-oidc-auth-native)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![React Native](https://img.shields.io/badge/React%20Native-%3E%3D0.70-blue.svg)](https://reactnative.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-ready-blue.svg)](https://www.typescriptlang.org/)

---

## Table of Contents

- [Overview](#overview)
- [Why a separate package?](#why-a-separate-package)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
  - [Bare React Native](#bare-react-native)
  - [Expo (managed & bare)](#expo-managed--bare)
- [App Scheme Configuration](#app-scheme-configuration)
- [Quick Start](#quick-start)
- [API Reference](#api-reference)
  - [OidcNativeProvider](#oidcnativeprovider)
  - [useOidcAuth](#useoidcauth)
  - [useOidcLogin](#useoidclogin)
  - [useOidcLogout](#useoidclogout)
  - [useOidcRefresh](#useoidcrefresh)
- [Storage Adapters](#storage-adapters)
- [TypeScript Types](#typescript-types)
- [Complete Example](#complete-example)
- [FAQ](#faq)

---

## Overview

`dinocollab-oidc-auth-native` provides **React Native-native hooks and a provider** for OpenID Connect (OIDC) authentication. It uses [`react-native-app-auth`](https://github.com/FormidableLabs/react-native-app-auth) (which wraps the battle-tested native **AppAuth SDK** for iOS/Android) under the hood.

**Key features:**
- ✅ `<OidcNativeProvider>` — configure OIDC once, share state across the whole app
- ✅ `useOidcAuth` — read auth state (isAuthenticated, userName, roles, avatar, loading)
- ✅ `useOidcLogin` — trigger the Authorization Code + PKCE flow in the system browser
- ✅ `useOidcLogout` — revoke tokens and clear local state
- ✅ `useOidcRefresh` — silently renew the access token with the refresh token
- ✅ Pluggable **storage adapters** (AsyncStorage by default; bring your own secure store)
- ✅ Full **TypeScript** support
- ✅ Zero browser API usage — safe on iOS, Android, and Expo Go

---

## Why a separate package?

The web sibling (`dinocollab-oidc-auth-ui`) relies on `oidc-client-ts`, `window.location`, `document`, and other browser APIs that are unavailable in React Native. This package is written from scratch using only React Native-compatible primitives.

| API | Web package | This package |
|---|---|---|
| OIDC engine | `oidc-client-ts` (browser) | `react-native-app-auth` (native AppAuth SDK) |
| Token storage | `sessionStorage` / `localStorage` | Pluggable adapter (AsyncStorage default) |
| Navigation/redirect | `window.location.replace` | Native system browser (SFAuthenticationSession / Chrome Custom Tabs) |
| DOM usage | Yes (`document`, `window`) | None |

---

## Prerequisites

| Dependency | Version | Notes |
|---|---|---|
| `react` | `>= 16.8.0` | |
| `react-native` | `>= 0.70.0` | |
| `react-native-app-auth` | `>= 6.0.0` | Peer dependency — requires native build |
| `@react-native-async-storage/async-storage` | Any | Only needed if using the default storage adapter |

---

## Installation

### Bare React Native

```bash
npm install dinocollab-oidc-auth-native react-native-app-auth
# or
yarn add dinocollab-oidc-auth-native react-native-app-auth

# Link native modules
cd ios && pod install && cd ..
```

Add the optional default storage dependency:
```bash
npm install @react-native-async-storage/async-storage
```

### Expo (managed & bare)

```bash
npx expo install dinocollab-oidc-auth-native react-native-app-auth
npx expo install @react-native-async-storage/async-storage
```

> **Expo Go:** `react-native-app-auth` uses native modules and is **not** available in Expo Go. Use a [Development Build](https://docs.expo.dev/develop/development-builds/introduction/) or the bare workflow.

---

## App Scheme Configuration

Register a custom URL scheme so the system browser can redirect back to your app after login/logout.

### Android — `android/app/src/main/AndroidManifest.xml`

```xml
<activity
  android:name="net.openid.appauth.RedirectUriReceiverActivity"
  android:exported="true">
  <intent-filter>
    <action android:name="android.intent.action.VIEW" />
    <category android:name="android.intent.category.DEFAULT" />
    <category android:name="android.intent.category.BROWSABLE" />
    <data android:scheme="myapp" />
  </intent-filter>
</activity>
```

### iOS — `ios/YourApp/Info.plist`

```xml
<key>CFBundleURLTypes</key>
<array>
  <dict>
    <key>CFBundleURLSchemes</key>
    <array>
      <string>myapp</string>
    </array>
  </dict>
</array>
```

### Expo — `app.json`

```json
{
  "expo": {
    "scheme": "myapp",
    "ios": { "bundleIdentifier": "com.yourcompany.yourapp" },
    "android": { "package": "com.yourcompany.yourapp" }
  }
}
```

> Register `myapp://authentication/login-callback` as a valid redirect URI on your OIDC server's client.

---

## Quick Start

```tsx
import React from 'react';
import { View, Text, Button } from 'react-native';
import {
  OidcNativeProvider,
  useOidcAuth,
  useOidcLogin,
  useOidcLogout,
} from 'dinocollab-oidc-auth-native';

const oidcConfig = {
  issuer: 'https://your-auth-server.com',
  clientId: 'your-native-client-id',
  redirectUrl: 'myapp://authentication/login-callback',
  postLogoutRedirectUrl: 'myapp://authentication/logged-out',
  scopes: ['openid', 'profile', 'email'],
};

function HomeScreen() {
  const { isAuthenticated, userName, loading } = useOidcAuth();
  const { login, loading: loginLoading } = useOidcLogin();
  const { logout, loading: logoutLoading } = useOidcLogout();

  if (loading) return <Text>Loading...</Text>;

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      {isAuthenticated ? (
        <>
          <Text>Welcome, {userName}!</Text>
          <Button title="Sign Out" onPress={logout} disabled={logoutLoading} />
        </>
      ) : (
        <Button title="Sign In" onPress={login} disabled={loginLoading} />
      )}
    </View>
  );
}

export default function App() {
  return (
    <OidcNativeProvider config={oidcConfig}>
      <HomeScreen />
    </OidcNativeProvider>
  );
}
```

---

## API Reference

### `OidcNativeProvider`

Wraps the application with the OIDC configuration and shared token store. Must be rendered above any component that uses the hooks.

```tsx
import { OidcNativeProvider } from 'dinocollab-oidc-auth-native';
```

#### Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `config` | `OidcNativeConfig` | Yes | OIDC server configuration. |
| `storage` | `OidcStorageAdapter` | No | Custom storage adapter. Defaults to `AsyncStorageAdapter`. |
| `children` | `React.ReactNode` | Yes | App content. |

#### `OidcNativeConfig`

| Field | Type | Required | Description |
|---|---|---|---|
| `issuer` | `string` | Yes | Base URL of your OIDC server (discovery endpoint root). |
| `clientId` | `string` | Yes | Client ID registered on the auth server. |
| `redirectUrl` | `string` | Yes | Deep-link redirect URI: `myapp://authentication/login-callback`. |
| `postLogoutRedirectUrl` | `string` | No | Deep-link post-logout URI: `myapp://authentication/logged-out`. |
| `scopes` | `string[]` | Yes | OAuth2 scopes, e.g. `['openid', 'profile', 'email']`. |
| `additionalParameters` | `Record<string, string>` | No | Extra query parameters forwarded to the authorization endpoint. |
| `rolesClaim` | `string` | No | JWT claim name for roles. Defaults to `roles` then `role`. Supports dot-notation (e.g. `app_metadata.roles`). |

#### Usage

```tsx
<OidcNativeProvider
  config={{
    issuer: 'https://your-auth-server.com',
    clientId: 'native-client',
    redirectUrl: 'myapp://authentication/login-callback',
    postLogoutRedirectUrl: 'myapp://authentication/logged-out',
    scopes: ['openid', 'profile', 'email'],
    rolesClaim: 'roles',
  }}
>
  <App />
</OidcNativeProvider>
```

---

### `useOidcAuth`

Returns the current authentication state. Re-renders whenever the token set changes.

```tsx
import { useOidcAuth } from 'dinocollab-oidc-auth-native';
```

#### Returns: `OidcUserState`

| Property | Type | Description |
|---|---|---|
| `isAuthenticated` | `boolean` | Whether the user has a valid, non-expired access token. |
| `user` | `Record<string, any> \| null` | Decoded ID-token claims. |
| `userName` | `string?` | Value of the `name` or `preferred_username` claim. |
| `avatar` | `string?` | Value of the `picture` claim. |
| `roles` | `string[]` | Roles extracted from the configured `rolesClaim`. |
| `loading` | `boolean` | `true` while the initial storage restore is in progress. |

#### Usage

```tsx
function Header() {
  const { isAuthenticated, userName, avatar, roles, loading } = useOidcAuth();

  if (loading) return <ActivityIndicator />;

  if (!isAuthenticated) return <Text>Not signed in</Text>;

  return (
    <View>
      {avatar ? <Image source={{ uri: avatar }} style={{ width: 40, height: 40, borderRadius: 20 }} /> : null}
      <Text>Hello, {userName}!</Text>
      <Text>Roles: {roles.join(', ')}</Text>
    </View>
  );
}
```

---

### `useOidcLogin`

Returns a `login()` function that opens the system browser to perform the Authorization Code + PKCE flow.

```tsx
import { useOidcLogin } from 'dinocollab-oidc-auth-native';
```

#### Options

| Option | Type | Description |
|---|---|---|
| `onChangeStatus` | `(state: LoadingAppState) => void` | Callback when loading state changes. |

#### Returns

| Property | Type | Description |
|---|---|---|
| `login` | `() => Promise<void>` | Start the OIDC sign-in flow. |
| `loading` | `boolean` | `true` while the browser is open / tokens are being exchanged. |
| `error` | `string \| null` | Error message if login failed. |

#### Usage

```tsx
function LoginButton() {
  const { login, loading, error } = useOidcLogin({
    onChangeStatus: (s) => console.log(s.IsOpen ? s.message : 'done'),
  });

  return (
    <View>
      <Button title="Sign In" onPress={login} disabled={loading} />
      {error ? <Text style={{ color: 'red' }}>{error}</Text> : null}
    </View>
  );
}
```

---

### `useOidcLogout`

Returns a `logout()` function that revokes the access token on the server (best-effort) and clears local token storage.

```tsx
import { useOidcLogout } from 'dinocollab-oidc-auth-native';
```

#### Options

| Option | Type | Description |
|---|---|---|
| `onChangeStatus` | `(state: LoadingAppState) => void` | Callback when loading state changes. |

#### Returns

| Property | Type | Description |
|---|---|---|
| `logout` | `() => Promise<void>` | Revoke tokens and clear state. |
| `loading` | `boolean` | `true` while the operation is in progress. |
| `error` | `string \| null` | Error message if logout failed. |

#### Usage

```tsx
function LogoutButton() {
  const { logout, loading, error } = useOidcLogout();

  return (
    <View>
      <Button title="Sign Out" color="#dc2626" onPress={logout} disabled={loading} />
      {error ? <Text style={{ color: 'red' }}>{error}</Text> : null}
    </View>
  );
}
```

---

### `useOidcRefresh`

Returns a `refresh()` function to silently renew the access token using the stored refresh token. Automatically skips if the token is still valid (> 30 s buffer).

```tsx
import { useOidcRefresh } from 'dinocollab-oidc-auth-native';
```

#### Returns

| Property | Type | Description |
|---|---|---|
| `refresh` | `() => Promise<void>` | Trigger a silent token refresh. |
| `loading` | `boolean` | `true` while the refresh is in progress. |
| `error` | `string \| null` | Error if refresh failed (user must re-login). |

#### Usage — refresh before an API call

```tsx
function useAuthenticatedFetch() {
  const { refresh } = useOidcRefresh();
  const { tokenSet } = useOidcNativeContext(); // internal context if needed

  const fetchWithRefresh = async (url: string, init?: RequestInit) => {
    await refresh(); // no-op if token is fresh
    return fetch(url, init);
  };

  return { fetchWithRefresh };
}
```

#### Usage — auto-refresh on mount

```tsx
import { useEffect } from 'react';
import { useOidcRefresh } from 'dinocollab-oidc-auth-native';

function App() {
  const { refresh } = useOidcRefresh();

  useEffect(() => {
    // Refresh on app foreground
    refresh();
  }, []);

  return <MainNavigator />;
}
```

---

## Storage Adapters

By default the package uses `AsyncStorageAdapter` backed by `@react-native-async-storage/async-storage`. For production apps, **always use encrypted storage**.

### Expo Secure Store adapter

```tsx
import * as SecureStore from 'expo-secure-store';
import type { OidcStorageAdapter } from 'dinocollab-oidc-auth-native';

const secureStoreAdapter: OidcStorageAdapter = {
  getItem: (key) => SecureStore.getItemAsync(key),
  setItem: (key, value) => SecureStore.setItemAsync(key, value),
  removeItem: (key) => SecureStore.deleteItemAsync(key),
};

<OidcNativeProvider config={oidcConfig} storage={secureStoreAdapter}>
  <App />
</OidcNativeProvider>
```

### react-native-keychain adapter

```tsx
import * as Keychain from 'react-native-keychain';
import type { OidcStorageAdapter } from 'dinocollab-oidc-auth-native';

const keychainAdapter: OidcStorageAdapter = {
  getItem: async (key) => {
    const creds = await Keychain.getGenericPassword({ service: key });
    return creds ? creds.password : null;
  },
  setItem: async (key, value) =>
    Keychain.setGenericPassword(key, value, { service: key }),
  removeItem: async (key) =>
    Keychain.resetGenericPassword({ service: key }),
};

<OidcNativeProvider config={oidcConfig} storage={keychainAdapter}>
  <App />
</OidcNativeProvider>
```

### InMemoryStorageAdapter (testing)

```tsx
import { InMemoryStorageAdapter } from 'dinocollab-oidc-auth-native';

<OidcNativeProvider config={oidcConfig} storage={new InMemoryStorageAdapter()}>
  <App />
</OidcNativeProvider>
```

---

## TypeScript Types

All types are exported from the package root:

```ts
import type {
  OidcUserState,
  OidcNativeConfig,
  OidcNativeProviderProps,
  OidcStorageAdapter,
  TokenSet,
  LoadingAppState,
  ChangeStatusFn,
  UseOidcLoginOptions,
  UseOidcLoginReturn,
  UseOidcLogoutOptions,
  UseOidcLogoutReturn,
  UseOidcRefreshReturn,
} from 'dinocollab-oidc-auth-native';
```

---

## Complete Example

Full example with React Navigation, secure store, role-based screen access, and auto-refresh:

```tsx
import React, { useEffect } from 'react';
import { View, Text, Image, Button, StyleSheet, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as SecureStore from 'expo-secure-store';
import {
  OidcNativeProvider,
  useOidcAuth,
  useOidcLogin,
  useOidcLogout,
  useOidcRefresh,
  type OidcStorageAdapter,
} from 'dinocollab-oidc-auth-native';

// ─── 1. Config ────────────────────────────────────────────────────────────────

const oidcConfig = {
  issuer: 'https://your-auth-server.com',
  clientId: 'native-client',
  redirectUrl: 'myapp://authentication/login-callback',
  postLogoutRedirectUrl: 'myapp://authentication/logged-out',
  scopes: ['openid', 'profile', 'email'],
  rolesClaim: 'roles',
};

// ─── 2. Secure storage adapter ────────────────────────────────────────────────

const secureStorage: OidcStorageAdapter = {
  getItem: (key) => SecureStore.getItemAsync(key),
  setItem: (key, value) => SecureStore.setItemAsync(key, value),
  removeItem: (key) => SecureStore.deleteItemAsync(key),
};

// ─── 3. Screens ───────────────────────────────────────────────────────────────

function LoginScreen() {
  const { login, loading, error } = useOidcLogin();

  return (
    <View style={styles.center}>
      <Text style={styles.title}>Welcome</Text>
      <Button title={loading ? 'Signing in…' : 'Sign In'} onPress={login} disabled={loading} />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

function ProfileScreen() {
  const { userName, avatar, roles } = useOidcAuth();
  const { logout, loading } = useOidcLogout();
  const { refresh } = useOidcRefresh();

  useEffect(() => { refresh(); }, []);

  return (
    <View style={styles.container}>
      {avatar ? <Image source={{ uri: avatar }} style={styles.avatar} /> : null}
      <Text style={styles.title}>Hello, {userName}!</Text>
      <Text>Roles: {roles.join(', ')}</Text>
      <Button title={loading ? 'Signing out…' : 'Sign Out'} onPress={logout} disabled={loading} />
    </View>
  );
}

function AdminScreen() {
  const { roles } = useOidcAuth();
  const isAdmin = roles.some((r) => ['admin', 'superadmin'].includes(r.toLowerCase()));

  if (!isAdmin) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Access Denied. You need the admin role.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Admin Panel</Text>
    </View>
  );
}

// ─── 4. Navigation ────────────────────────────────────────────────────────────

const Stack = createNativeStackNavigator();

function RootNavigator() {
  const { isAuthenticated, loading } = useOidcAuth();

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <Stack.Navigator>
      {!isAuthenticated ? (
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
      ) : (
        <>
          <Stack.Screen name="Profile" component={ProfileScreen} />
          <Stack.Screen name="Admin" component={AdminScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}

// ─── 5. App root ──────────────────────────────────────────────────────────────

export default function App() {
  return (
    <OidcNativeProvider config={oidcConfig} storage={secureStorage}>
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </OidcNativeProvider>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  container: { flex: 1, padding: 24, paddingTop: 60 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 16 },
  avatar: { width: 80, height: 80, borderRadius: 40, marginBottom: 16 },
  error: { color: '#dc2626', marginTop: 12 },
});
```

---

## FAQ

**Q: Does this work with Expo Go?**

No. `react-native-app-auth` uses native modules that are not available in Expo Go. Use a [Development Build](https://docs.expo.dev/develop/development-builds/introduction/) or the bare workflow.

---

**Q: Can I use this alongside the web package (`dinocollab-oidc-auth-ui`) in a monorepo?**

Yes. Both packages expose the same hook interface (`useOidcAuth`, `useOidcLogin`, `useOidcLogout`) and matching TypeScript types. In a shared business-logic layer, you can conditionally import from either package using platform-specific files (`.native.ts` / `.web.ts`).

---

**Q: What happens if the refresh token is expired?**

`useOidcRefresh` will return an error. Handle this by detecting the error and calling `login()` to restart the full flow:

```tsx
const { refresh, error } = useOidcRefresh();
const { login } = useOidcLogin();

useEffect(() => {
  if (error) login(); // force re-login
}, [error]);
```

---

**Q: Is PKCE enabled?**

Yes. `react-native-app-auth` enables PKCE by default for all Authorization Code flows. No additional configuration is needed.

---

**Q: How do I pass the access token to my API?**

Access the raw `tokenSet` via the `OidcNativeContext` directly:

```tsx
import { useContext } from 'react';
import { OidcNativeContext } from 'dinocollab-oidc-auth-native';

function useAccessToken() {
  const ctx = useContext(OidcNativeContext);
  return ctx?.tokenSet?.accessToken ?? null;
}
```

---

## License

MIT © DinoCollab
