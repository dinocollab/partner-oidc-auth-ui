# dinocollab-oidc-auth-native

> React Native hooks and provider for OIDC authentication — Optimized for Expo & Expo Router.
> The mobile counterpart of [`dinocollab-oidc-auth-ui`](https://www.npmjs.com/package/dinocollab-oidc-auth-ui).

[![npm version](https://img.shields.io/npm/v/dinocollab-oidc-auth-native.svg)](https://www.npmjs.com/package/dinocollab-oidc-auth-native)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Expo](https://img.shields.io/badge/Expo-%3E%3D50.0.0-blue.svg)](https://expo.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-ready-blue.svg)](https://www.typescriptlang.org/)

---

## Table of Contents

- [Overview](#overview)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [App Scheme Configuration](#app-scheme-configuration)
- [Quick Start (Expo Router)](#quick-start-expo-router)
- [API Reference](#api-reference)
  - [OidcNativeProvider](#oidcnativeprovider)
  - [useOidcAuth](#useoidcauth)
  - [useOidcLogin](#useoidclogin)
  - [useOidcLogout](#useoidclogout)
  - [useOidcRefresh](#useoidcrefresh)
  - [useOidcProtectedRoute (Expo Router)](#useoidcprotectedroute-expo-router)
- [Storage Adapters](#storage-adapters)
- [TypeScript Types](#typescript-types)
- [FAQ](#faq)

---

## Overview

`dinocollab-oidc-auth-native` provides **React Native-native hooks and a provider** for OpenID Connect (OIDC) authentication. It uses [`expo-auth-session`](https://docs.expo.dev/versions/latest/sdk/auth-session/) under the hood, making it perfectly suited for **Expo Go**, **Expo Web**, and bare React Native apps.

**Key features:**
- ✅ `<OidcNativeProvider>` — configure OIDC once, share state across the whole app.
- ✅ `useOidcAuth` — read auth state (isAuthenticated, userName, roles, avatar, loading).
- ✅ `useOidcLogin` / `useOidcLogout` — fully managed OAuth 2.0 PKCE flow.
- ✅ `useOidcRefresh` — silently renew the access token.
- ✅ `useOidcProtectedRoute` — Drop-in **Expo Router** integration for automatic redirecting.
- ✅ Native **Secure Storage** by default (via `expo-secure-store`).
- ✅ Full **TypeScript** support.
- ✅ Works seamlessly on **iOS, Android, Web, and Expo Go**.

---

## Prerequisites

| Dependency | Version | Notes |
|---|---|---|
| `react` | `>= 16.8.0` | |
| `react-native` | `>= 0.70.0` | |
| `expo-auth-session` | `>= 5.0.0` | Peer dependency |
| `expo-crypto` | `>= 13.0.0` | Required by auth-session for PKCE |
| `expo-secure-store` | `>= 13.0.0` | Default secure storage adapter |
| `expo-router` | `>= 3.0.0` | Optional, only if using `useOidcProtectedRoute` |

---

## Installation

```bash
npx expo install dinocollab-oidc-auth-native expo-auth-session expo-crypto expo-secure-store
```

If you use `expo-router`:
```bash
npx expo install expo-router
```

> **Note:** The default storage adapter uses `expo-secure-store`.

---

## App Scheme Configuration

Register a custom URL scheme in your `app.json` so the system browser can redirect back to your app after login.

```json
{
  "expo": {
    "scheme": "myapp",
    "ios": { "bundleIdentifier": "com.yourcompany.yourapp" },
    "android": { "package": "com.yourcompany.yourapp" }
  }
}
```

> ⚠️ Ensure you register `myapp://` (or `myapp://callback`) as a valid redirect URI in your OIDC provider's dashboard.

---

## Quick Start (Expo Router)

**1. Root Layout (`app/_layout.tsx`)**
Wrap your app with the provider and use the protected route hook.

```tsx
import { Slot } from 'expo-router';
import { OidcNativeProvider, useOidcProtectedRoute } from 'dinocollab-oidc-auth-native';

const oidcConfig = {
  issuer: 'https://your-auth-server.com',
  clientId: 'your-native-client-id',
  redirectUrl: 'myapp://',
  scopes: ['openid', 'profile', 'email'],
};

function RootNavigator() {
  // Automatically guards the (auth) route group!
  useOidcProtectedRoute({
    authGroup: '(auth)',  // Group for logged-in users
    loginRoute: '/login', // Where to send unauthenticated users
    homeRoute: '/',       // Where to send authenticated users
  });

  return <Slot />;
}

export default function AppLayout() {
  return (
    <OidcNativeProvider config={oidcConfig}>
      <RootNavigator />
    </OidcNativeProvider>
  );
}
```

**2. Login Screen (`app/login.tsx`)**

```tsx
import { View, Button, Text } from 'react-native';
import { useOidcLogin } from 'dinocollab-oidc-auth-native';

export default function LoginScreen() {
  const { login, loading, error } = useOidcLogin();

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Button title={loading ? "Signing in..." : "Sign In"} onPress={login} disabled={loading} />
      {error && <Text style={{ color: 'red' }}>{error}</Text>}
    </View>
  );
}
```

**3. Authenticated Screen (`app/(auth)/index.tsx`)**

```tsx
import { View, Text, Button } from 'react-native';
import { useOidcAuth, useOidcLogout } from 'dinocollab-oidc-auth-native';

export default function HomeScreen() {
  const { userName, roles } = useOidcAuth();
  const { logout, loading } = useOidcLogout();

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Welcome, {userName}!</Text>
      <Text>Roles: {roles.join(', ')}</Text>
      <Button title="Sign Out" onPress={logout} disabled={loading} />
    </View>
  );
}
```

---

## API Reference

### `OidcNativeProvider`
Wraps the application with the OIDC configuration and shared token store.

#### Props
| Prop | Type | Required | Description |
|---|---|---|---|
| `config` | `OidcNativeConfig` | Yes | OIDC server configuration. |
| `storage` | `OidcStorageAdapter` | No | Custom storage adapter. Defaults to `expo-secure-store`. |
| `children` | `React.ReactNode` | Yes | App content. |

---

### `useOidcProtectedRoute (Expo Router)`
An Expo Router integration hook that automatically redirects users based on their authentication status. Must be called inside the `OidcNativeProvider`.

#### Options
| Option | Type | Description |
|---|---|---|
| `authGroup` | `string` | The route group for authenticated users (default: `(auth)`). |
| `loginRoute` | `string` | Route to send logged-out users (default: `/login`). |
| `homeRoute` | `string` | Route to send logged-in users if they hit login (default: `/`). |

---

### `useOidcAuth`
Returns the current authentication state.

| Property | Type | Description |
|---|---|---|
| `isAuthenticated` | `boolean` | Whether the user has a valid, non-expired access token. |
| `user` | `Record<string, any> \| null` | Decoded ID-token claims. |
| `userName` | `string?` | Value of the `name` or `preferred_username` claim. |
| `avatar` | `string?` | Value of the `picture` claim. |
| `roles` | `string[]` | Roles extracted from the configured `rolesClaim`. |
| `loading` | `boolean` | `true` while the initial storage restore is in progress. |

---

### `useOidcLogin`
Returns a `login()` function to start the OIDC flow.

| Property | Type | Description |
|---|---|---|
| `login` | `() => Promise<void>` | Start the sign-in flow. |
| `loading` | `boolean` | `true` while the browser is open / tokens are being exchanged. |
| `error` | `string \| null` | Error message if login failed. |

---

### `useOidcLogout`
Returns a `logout()` function that revokes the token and clears storage.

| Property | Type | Description |
|---|---|---|
| `logout` | `() => Promise<void>` | Revoke tokens and clear state. |
| `loading` | `boolean` | `true` while the operation is in progress. |
| `error` | `string \| null` | Error message if logout failed. |

---

### `useOidcRefresh`
Returns a `refresh()` function to silently renew the access token using the refresh token. Automatically skips if the token is still valid.

```tsx
const { refresh, error } = useOidcRefresh();
const { login } = useOidcLogin();

useEffect(() => {
  // If refresh fails (e.g. refresh token expired), force re-login
  if (error) login(); 
}, [error]);
```

---

## Storage Adapters

By default, the package uses `EncryptedStorageAdapter` backed by `expo-secure-store`. 
You can provide your own adapter if needed:

```tsx
import type { OidcStorageAdapter } from 'dinocollab-oidc-auth-native';

const myAdapter: OidcStorageAdapter = {
  getItem: async (key) => { /* ... */ },
  setItem: async (key, value) => { /* ... */ },
  removeItem: async (key) => { /* ... */ },
};

<OidcNativeProvider config={oidcConfig} storage={myAdapter}>
```

---

## FAQ

**Q: Does this work with Expo Go?**
Yes! Because it relies on `expo-auth-session`, it works perfectly inside Expo Go without needing a custom development build.

**Q: Does it work on the Web?**
Yes! `expo-auth-session` has full web support.

**Q: Is PKCE enabled?**
Yes. PKCE is enabled by default for all Authorization Code flows.

---

## License

MIT © DinoCollab
