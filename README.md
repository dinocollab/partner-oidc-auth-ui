# dinocollab-oidc-auth-ui

> React UI components and hooks for OIDC authentication — built on top of [`dinocollab-oidc-auth`](https://www.npmjs.com/package/dinocollab-oidc-auth).

[![npm version](https://img.shields.io/npm/v/dinocollab-oidc-auth-ui.svg)](https://www.npmjs.com/package/dinocollab-oidc-auth-ui)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![React](https://img.shields.io/badge/React-%3E%3D16.8-blue.svg)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-ready-blue.svg)](https://www.typescriptlang.org/)

---

## Table of Contents

- [Overview](#overview)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Quick Start](#quick-start)
- [API Reference](#api-reference)
  - [OidcConfigProvider](#oidcconfigprovider)
  - [Authorize](#authorize)
  - [LoginMenuBase](#loginmenubase)
  - [LoginBase](#loginbase)
  - [LogoutBase](#logoutbase)
  - [ApiAuthorizationRoutesBase](#apiauthorizationroutesbase)
  - [useOidcAuth](#useoidcauth)
  - [useOidcLogin](#useoidclogin)
  - [useOidcLogout](#useoidclogout)
- [TypeScript Types](#typescript-types)
- [Complete Integration Example](#complete-integration-example)
- [React Native (Expo / Bare Workflow)](#react-native-expo--bare-workflow)
- [FAQ](#faq)

---

## Overview

`dinocollab-oidc-auth-ui` provides **ready-to-use React components and hooks** to handle OpenID Connect (OIDC) authentication flows in your React applications. It is designed to work seamlessly with `dinocollab-oidc-auth` (the core auth service layer) and `oidc-client-ts`.

**Key features:**
- ✅ `<OidcConfigProvider>` — configure OIDC programmatically (no global `window.env` required)
- ✅ `<Authorize>` — protect routes with optional role-based access control
- ✅ `<LoginMenuBase>` — flexible login/logout menu with render-prop support
- ✅ `<LoginBase>` / `<LogoutBase>` — headless components for sign-in / sign-out flows
- ✅ `ApiAuthorizationRoutesBase` — extendable class to generate OIDC routes
- ✅ `useOidcAuth` / `useOidcLogin` / `useOidcLogout` — React hooks for full auth state management
- ✅ Full **TypeScript** support

---

## Prerequisites

| Dependency               | Version      |
|--------------------------|--------------|
| `react`                  | `>= 16.8.0`  |
| `react-dom`              | `>= 16.8.0`  |
| `dinocollab-oidc-auth`   | `2.0.0`      |

---

## Installation

```bash
# npm
npm install dinocollab-oidc-auth-ui dinocollab-oidc-auth

# yarn
yarn add dinocollab-oidc-auth-ui dinocollab-oidc-auth

# pnpm
pnpm add dinocollab-oidc-auth-ui dinocollab-oidc-auth
```

---

## Quick Start

Wrap your application with `OidcConfigProvider`, add authentication routes using `ApiAuthorizationRoutesBase`, and protect pages with `<Authorize>`.

```tsx
import React from 'react';
import { BrowserRouter, Route, Switch } from 'react-router-dom';
import {
  OidcConfigProvider,
  ApiAuthorizationRoutesBase,
  Authorize,
  LoginBase,
  LogoutBase,
  LoginMenuBase,
} from 'dinocollab-oidc-auth-ui';

const oidcSettings = {
  authority: 'https://your-auth-server.com',
  client_id: 'your-client-id',
  redirect_uri: window.location.origin + '/authentication/login-callback',
  post_logout_redirect_uri: window.location.origin + '/authentication/logged-out',
  response_type: 'code',
  scope: 'openid profile',
  automaticSilentRenew: true,
};

class MyAuthRoutes extends ApiAuthorizationRoutesBase {
  loginAction = (name: string) => <LoginBase action={name} ChangeStatus={() => {}} />;
  logoutAction = (name: string) => <LogoutBase action={name} ChangeStatus={() => {}} />;
}

const authRoutes = new MyAuthRoutes().getRoutes();

export default function App() {
  return (
    <BrowserRouter>
      <OidcConfigProvider settings={oidcSettings}>
        <Switch>
          {authRoutes.map((route) => (
            <Route key={route.path} path={route.path} render={() => route.element} />
          ))}
          <Route path="/dashboard">
            <Authorize>
              <h1>Protected Dashboard</h1>
            </Authorize>
          </Route>
          <Route path="/" exact>
            <h1>Public Home</h1>
          </Route>
        </Switch>
      </OidcConfigProvider>
    </BrowserRouter>
  );
}
```

---

## API Reference

### `OidcConfigProvider`

Configures the OIDC auth service programmatically. Renders children only after the service is initialized.

```tsx
import { OidcConfigProvider } from 'dinocollab-oidc-auth-ui';
```

#### Props

| Prop          | Type                   | Required | Description                                                                 |
|---------------|------------------------|----------|-----------------------------------------------------------------------------|
| `settings`    | `UserManagerSettings`  | No*      | OIDC client settings passed to `oidc-client-ts`. Use this **or** `userManager`. |
| `userManager` | `UserManager`          | No*      | A pre-configured `UserManager` instance from `oidc-client-ts`.             |
| `clientId`    | `string`               | No       | Client ID used to build default `configUrl` if not explicitly provided.    |
| `configUrl`   | `string`               | No       | URL to fetch remote OIDC configuration. Defaults to `/spa-config/{clientId}`. |
| `children`    | `React.ReactNode`      | Yes      | App content to render after initialization.                                |

> **Note:** You must provide either `settings`, `userManager`, `clientId`, or `configUrl`.

#### Usage — with remote configuration (configUrl/clientId)

```tsx
<OidcConfigProvider
  clientId="spa-client"
  // Will automatically fetch configuration from /spa-config/spa-client
  // Or explicitly provide configUrl:
  // configUrl="https://api.example.com/auth-config"
>
  <App />
</OidcConfigProvider>
```

#### Usage — with settings object

```tsx
<OidcConfigProvider
  settings={{
    authority: 'https://your-auth-server.com',
    client_id: 'spa-client',
    redirect_uri: window.location.origin + '/authentication/login-callback',
    post_logout_redirect_uri: window.location.origin + '/authentication/logged-out',
    response_type: 'code',
    scope: 'openid profile email',
    automaticSilentRenew: true,
    includeIdTokenInSilentRenew: true,
  }}
>
  <App />
</OidcConfigProvider>
```

#### Usage — with a pre-configured UserManager

```tsx
import { UserManager } from 'oidc-client-ts';

const userManager = new UserManager({ authority: '...', client_id: '...' });

<OidcConfigProvider userManager={userManager}>
  <App />
</OidcConfigProvider>
```

---

### `Authorize`

A guard component that protects its children. Automatically redirects unauthenticated users to the login page and optionally enforces role-based access.

```tsx
import { Authorize } from 'dinocollab-oidc-auth-ui';
```

#### Props

| Prop          | Type                  | Default        | Description                                                                                |
|---------------|-----------------------|----------------|--------------------------------------------------------------------------------------------|
| `roles`       | `string[][]`          | `undefined`    | 2D array for role checks. Inner arrays use OR logic, outer arrays use AND logic.           |
| `fallback`    | `React.ReactNode`     | `<div />`      | Content to render while auth state is loading.                                             |
| `redirectUrl` | `string`              | Auto-generated | Custom redirect URL for unauthenticated users. Defaults to the OIDC login path.           |
| `onRedirect`  | `(url: string) => void` | `undefined`  | Override default `window.location.replace` with a custom navigation handler (e.g., React Router `history.push`). |
| `path`        | `string \| string[]`  | Current URL    | The path to use as the `returnUrl` query parameter after login.                           |
| `children`    | `React.ReactNode`     | —              | Protected content.                                                                         |

#### Usage — basic protection

```tsx
<Authorize>
  <SecretPage />
</Authorize>
```

#### Usage — role-based access

The `roles` prop uses **AND-of-ORs** logic:
- Each inner array is a group — the user must match **at least one** role in each group.
- All groups must be satisfied.

```tsx
// User must be 'admin' OR 'superadmin', AND also have the 'editor' role
<Authorize roles={[['admin', 'superadmin'], ['editor']]}>
  <AdminPanel />
</Authorize>
```

#### Usage — custom redirect (React Router)

```tsx
import { useHistory } from 'react-router-dom';

function ProtectedRoute() {
  const history = useHistory();
  return (
    <Authorize onRedirect={(url) => history.push(url)}>
      <Dashboard />
    </Authorize>
  );
}
```

#### Usage — loading fallback

```tsx
<Authorize fallback={<Spinner />}>
  <Dashboard />
</Authorize>
```

---

### `LoginMenuBase`

A flexible menu component that shows a login link when unauthenticated, and an avatar/user menu when authenticated. Supports render props for full custom control.

```tsx
import { LoginMenuBase } from 'dinocollab-oidc-auth-ui';
```

#### Props

| Prop                        | Type                                                           | Required | Description                                                              |
|-----------------------------|----------------------------------------------------------------|----------|--------------------------------------------------------------------------|
| `AuhthenticatedComponent`   | `React.ComponentType<any>`                                     | No*      | Custom component rendered when the user is authenticated.                |
| `UnAuhthenticatedComponent` | `React.ComponentType<any>`                                     | No       | Custom component rendered when the user is unauthenticated.              |
| `children`                  | `(authState: OidcUserState) => React.ReactNode`               | No*      | Render prop — receives full auth state for complete custom rendering.    |

> **Note:** Provide either `children` (render prop) for full control, or `AuhthenticatedComponent` for the default authenticated state.

#### Usage — render prop (recommended)

```tsx
<LoginMenuBase>
  {({ isAuthenticated, userName, avatar, loading }) => {
    if (loading) return <Spinner />;

    if (!isAuthenticated) {
      return <button onClick={() => history.push('/authentication/login')}>Sign In</button>;
    }

    return (
      <div>
        {avatar && <img src={avatar} alt="Profile" style={{ width: 32, borderRadius: '50%' }} />}
        <span>{userName}</span>
        <button onClick={() => history.push('/authentication/logout')}>Sign Out</button>
      </div>
    );
  }}
</LoginMenuBase>
```

#### Usage — with AuhthenticatedComponent component

```tsx
function MyAuthComponent({ urlAvatar, profilePath, logoutPath, displayName }) {
  return (
    <div>
      <img src={urlAvatar} alt="avatar" />
      <span>{displayName}</span>
      <a href={profilePath}>Profile</a>
      <a href={logoutPath.pathname}>Logout</a>
    </div>
  );
}

<LoginMenuBase AuhthenticatedComponent={MyAuthComponent} />
```

---

### `LoginBase`

A headless component that drives the login flow. Handles redirects, callbacks, and error messages automatically based on the given `action`.

```tsx
import { LoginBase } from 'dinocollab-oidc-auth-ui';
```

#### Props

| Prop           | Type                                              | Required | Description                                                                    |
|----------------|---------------------------------------------------|----------|--------------------------------------------------------------------------------|
| `action`       | `string`                                          | Yes      | One of: `Login`, `LoginCallback`, `LoginFailed`, `Profile`, `Register`, `AccessDenied`. |
| `ChangeStatus` | `(state: LoadingAppState) => void`               | Yes      | Callback for loading state changes (e.g., show/hide a global spinner).        |

#### Usage

```tsx
<LoginBase
  action="Login"
  ChangeStatus={(status) => {
    if (status.IsOpen) showGlobalSpinner(status.message);
    else hideGlobalSpinner();
  }}
/>
```

---

### `LogoutBase`

A headless component that drives the logout flow.

```tsx
import { LogoutBase } from 'dinocollab-oidc-auth-ui';
```

#### Props

| Prop           | Type                                              | Required | Description                                    |
|----------------|---------------------------------------------------|----------|------------------------------------------------|
| `action`       | `string`                                          | Yes      | One of: `Logout`, `LogoutCallback`, `LoggedOut`. |
| `ChangeStatus` | `(state: LoadingAppState) => void`               | Yes      | Callback for loading state changes.            |

#### Usage

```tsx
<LogoutBase
  action="Logout"
  ChangeStatus={(status) => {
    if (status.IsOpen) showGlobalSpinner(status.message);
    else hideGlobalSpinner();
  }}
/>
```

---

### `ApiAuthorizationRoutesBase`

A base class that generates the full list of OIDC route configurations. Subclass it and override `loginAction` / `logoutAction` to inject your components.

```tsx
import { ApiAuthorizationRoutesBase } from 'dinocollab-oidc-auth-ui';
```

#### Methods

| Method                          | Returns             | Description                                        |
|---------------------------------|---------------------|----------------------------------------------------|
| `loginAction(name: string)`     | `JSX.Element`       | Override to return your login component.           |
| `logoutAction(name: string)`    | `JSX.Element`       | Override to return your logout component.          |
| `getRoutes()`                   | `OidcRouteConfig[]` | Returns all auth route definitions.                |

#### Generated Routes

| Path                                   | Action           |
|----------------------------------------|------------------|
| `/authentication/login`                | `Login`          |
| `/authentication/login-failed`         | `LoginFailed`    |
| `/authentication/login-callback`       | `LoginCallback`  |
| `/authentication/profile`              | `Profile`        |
| `/authentication/access-denied`        | `AccessDenied`   |
| `/authentication/register`             | `Register`       |
| `/authentication/logout`               | `Logout`         |
| `/authentication/logout-callback`      | `LogoutCallback` |
| `/authentication/logged-out`           | `LoggedOut`      |

#### Usage

```tsx
class MyAuthRoutes extends ApiAuthorizationRoutesBase {
  loginAction = (name: string): JSX.Element => (
    <LoginBase action={name} ChangeStatus={myStatusHandler} />
  );

  logoutAction = (name: string): JSX.Element => (
    <LogoutBase action={name} ChangeStatus={myStatusHandler} />
  );
}

const authRoutes = new MyAuthRoutes().getRoutes();

// In your router (React Router v5):
authRoutes.map((route) => (
  <Route key={route.path} path={route.path} render={() => route.element} />
));
```

---

### `useOidcAuth`

The primary hook for reading the current authentication state. Subscribes to auth state changes automatically.

```tsx
import { useOidcAuth } from 'dinocollab-oidc-auth-ui';
```

#### Returns: `OidcUserState`

| Property          | Type       | Description                                        |
|-------------------|------------|----------------------------------------------------|
| `isAuthenticated` | `boolean`  | Whether the user is currently signed in.          |
| `user`            | `any`      | Raw OIDC user object from `oidc-client-ts`.       |
| `userName`        | `string?`  | User's display name (`user.name`).                |
| `avatar`          | `string?`  | User's avatar URL (`user.picture`).               |
| `roles`           | `string[]` | Array of the user's roles extracted from claims.  |
| `loading`         | `boolean`  | `true` while the initial auth check is running.  |

#### Usage

```tsx
function Header() {
  const { isAuthenticated, userName, avatar, roles, loading } = useOidcAuth();

  if (loading) return <span>Loading...</span>;

  if (!isAuthenticated) return <a href="/authentication/login">Login</a>;

  return (
    <div>
      {avatar && <img src={avatar} alt="avatar" width={32} style={{ borderRadius: '50%' }} />}
      <span>Hello, {userName}!</span>
      <small>Roles: {roles.join(', ')}</small>
    </div>
  );
}
```

---

### `useOidcLogin`

Manages the entire login flow for a given action. Use to build fully custom login page components.

```tsx
import { useOidcLogin } from 'dinocollab-oidc-auth-ui';
```

#### Options

| Option           | Type                                                               | Required | Description                             |
|------------------|--------------------------------------------------------------------|----------|-----------------------------------------|
| `action`         | `string`                                                           | Yes      | The login action to perform.            |
| `onChangeStatus` | `(status: { IsOpen: boolean; message?: string }) => void`         | No       | Callback when loading state changes.    |

#### Returns

| Property  | Type       | Description                    |
|-----------|------------|--------------------------------|
| `message` | `string?`  | Error message if login failed. |
| `loading` | `boolean`  | `true` while the action runs.  |

#### Usage

```tsx
function CustomLoginPage() {
  const { message, loading } = useOidcLogin({
    action: 'Login',
    onChangeStatus: (status) => {
      if (status.IsOpen) console.log(`Loading: ${status.message}`);
    },
  });

  if (loading) return <p>Redirecting to identity provider...</p>;
  if (message) return <p style={{ color: 'red' }}>Error: {message}</p>;
  return null;
}
```

---

### `useOidcLogout`

Manages the entire logout flow for a given action.

```tsx
import { useOidcLogout } from 'dinocollab-oidc-auth-ui';
```

#### Options

| Option           | Type                                                               | Required | Description                             |
|------------------|--------------------------------------------------------------------|----------|-----------------------------------------|
| `action`         | `string`                                                           | Yes      | The logout action to perform.           |
| `onChangeStatus` | `(status: { IsOpen: boolean; message?: string }) => void`         | No       | Callback when loading state changes.    |

#### Returns

| Property  | Type       | Description                     |
|-----------|------------|---------------------------------|
| `message` | `string?`  | Error message if logout failed. |
| `loading` | `boolean`  | `true` while the action runs.   |

#### Usage

```tsx
function CustomLogoutPage() {
  const { message, loading } = useOidcLogout({
    action: 'Logout',
    onChangeStatus: (status) => {
      if (status.IsOpen) console.log(`Loading: ${status.message}`);
    },
  });

  if (loading) return <p>Signing you out...</p>;
  if (message) return <p style={{ color: 'red' }}>Error: {message}</p>;
  return null;
}
```

---

## TypeScript Types

All types are exported from the package root:

```ts
import type {
  OidcUserState,
  LoadingAppState,
  LoadingDispatchProps,
  OidcConfigProps,
  AuthorizeProps,
  ILoginMenuProps,
  ILoginMenuPropsExtended,
  LoginProps,
  LoginState,
  LogoutProps,
  LogoutState,
  OidcRouteConfig,
  UseOidcLoginOptions,
  UseOidcLogoutOptions,
  ILogoutPath,
  AvatarProp,
  IAuthorizeContext,
} from 'dinocollab-oidc-auth-ui';
```

---

## Complete Integration Example

Full example with **React Router v5**:

```tsx
import React from 'react';
import { BrowserRouter, Route, Switch, useHistory } from 'react-router-dom';
import {
  OidcConfigProvider,
  ApiAuthorizationRoutesBase,
  Authorize,
  LoginBase,
  LogoutBase,
  LoginMenuBase,
  useOidcAuth,
} from 'dinocollab-oidc-auth-ui';

const oidcSettings = {
  authority: 'https://your-auth-server.com',
  client_id: 'spa-client',
  redirect_uri: window.location.origin + '/authentication/login-callback',
  post_logout_redirect_uri: window.location.origin + '/authentication/logged-out',
  response_type: 'code',
  scope: 'openid profile email',
  automaticSilentRenew: true,
  includeIdTokenInSilentRenew: true,
};

const handleStatusChange = (status: { IsOpen: boolean; message?: string }) => {
  if (status.IsOpen) console.log('[Auth Loading]', status.message);
};

class MyAuthRoutes extends ApiAuthorizationRoutesBase {
  loginAction = (name: string) => <LoginBase action={name} ChangeStatus={handleStatusChange} />;
  logoutAction = (name: string) => <LogoutBase action={name} ChangeStatus={handleStatusChange} />;
}

function Dashboard() {
  const { userName, avatar, roles } = useOidcAuth();
  return (
    <div>
      <h1>Welcome, {userName}!</h1>
      {avatar && <img src={avatar} alt="avatar" width={64} />}
      <p>Roles: {roles.join(', ')}</p>
    </div>
  );
}

function Navbar() {
  const history = useHistory();
  return (
    <nav style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 24px' }}>
      <a href="/">MyApp</a>
      <LoginMenuBase>
        {({ isAuthenticated, userName, avatar, loading }) => {
          if (loading) return <span>Loading…</span>;
          if (!isAuthenticated) {
            return <button onClick={() => history.push('/authentication/login')}>Sign In</button>;
          }
          return (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {avatar && <img src={avatar} alt="avatar" style={{ width: 32, borderRadius: '50%' }} />}
              <span>{userName}</span>
              <button onClick={() => history.push('/authentication/logout')}>Sign Out</button>
            </div>
          );
        }}
      </LoginMenuBase>
    </nav>
  );
}

const authRoutes = new MyAuthRoutes().getRoutes();

function AppContent() {
  const history = useHistory();
  return (
    <OidcConfigProvider settings={oidcSettings}>
      <Navbar />
      <Switch>
        <Route exact path="/"><h2>Home (Public)</h2></Route>

        {authRoutes.map((route) => (
          <Route key={route.path} path={route.path} render={() => route.element} />
        ))}

        <Route path="/dashboard">
          <Authorize onRedirect={(url) => history.push(url)}>
            <Dashboard />
          </Authorize>
        </Route>

        <Route path="/admin">
          <Authorize
            roles={[['admin', 'superadmin']]}
            onRedirect={(url) => history.push(url)}
            fallback={<p>Checking permissions…</p>}
          >
            <h1>Admin Panel</h1>
          </Authorize>
        </Route>
      </Switch>
    </OidcConfigProvider>
  );
}

export default function App() {
  return <BrowserRouter><AppContent /></BrowserRouter>;
}
```

---

## FAQ

**Q: Can I use this with React Router v6?**

Yes. Replace `useHistory` with `useNavigate` and use `<Routes>` / `<Route element={...}>`:

```tsx
import { useNavigate, Routes, Route } from 'react-router-dom';

const navigate = useNavigate();
<Authorize onRedirect={(url) => navigate(url)}>...</Authorize>

<Routes>
  {authRoutes.map((route) => (
    <Route key={route.path} path={route.path} element={route.element} />
  ))}
</Routes>
```

---

**Q: Can I use this without a router?**

Yes. Hooks (`useOidcAuth`, `useOidcLogin`, `useOidcLogout`) work independently. `<Authorize>` defaults to `window.location.replace` when no `onRedirect` is provided.

---

**Q: Where do I configure the OIDC server?**

Pass your OIDC server details via the `settings` prop of `<OidcConfigProvider>`. The `authority` field must point to your OpenID Connect discovery endpoint. Refer to the [`oidc-client-ts` documentation](https://github.com/authts/oidc-client-ts) for the full `UserManagerSettings` schema.

---

**Q: How does role checking work in `<Authorize>`?**

The `roles` prop is a **2D array**:
- **Inner array** = OR (any one role suffices)
- **Outer array** = AND (all groups must pass)

`roles={[['admin', 'superadmin'], ['editor']]}` → user must be `admin` or `superadmin`, **and** must also be `editor`.

---

**Q: What is `AuthorizeRoute`?**

`AuthorizeRoute` is a deprecated alias for `Authorize`, kept for backward compatibility. Please migrate to `<Authorize>`.

---

## React Native (Expo / Bare Workflow)

Because `dinocollab-oidc-auth-ui` targets **React (web)** and relies on browser APIs (`window`, `document`, `window.location`), it cannot be dropped into a React Native project directly. However, you can use the **hooks only** by providing your own navigation/storage adapters.

> **Note:** The ready-made components (`Authorize`, `LoginBase`, `LogoutBase`, `LoginMenuBase`) will **not** work in React Native as-is. Use the hooks (`useOidcAuth`, `useOidcLogin`, `useOidcLogout`) and build your own UI.

---

### Prerequisites (React Native)

| Package | Purpose |
|---|---|
| `react-native-app-auth` | Handles the OIDC redirect flow natively via deep-link / custom scheme |
| `@react-native-async-storage/async-storage` | Persistent token storage |
| `expo-auth-session` *(Expo only)* | Expo-managed OAuth/OIDC flow |

---

### Option A — Expo (`expo-auth-session`)

Expo provides a first-class OIDC/OAuth flow via `expo-auth-session`. Configure your auth server to allow the Expo redirect URI.

```bash
npx expo install expo-auth-session expo-crypto expo-web-browser
```

```tsx
import React, { useEffect, useState } from 'react';
import { View, Text, Button, Image } from 'react-native';
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';

// Required for web browser redirect handling on iOS/Android
WebBrowser.maybeCompleteAuthSession();

const discovery = {
  authorizationEndpoint: 'https://your-auth-server.com/connect/authorize',
  tokenEndpoint: 'https://your-auth-server.com/connect/token',
  revocationEndpoint: 'https://your-auth-server.com/connect/revocation',
};

const CLIENT_ID = 'your-native-client-id';
const REDIRECT_URI = AuthSession.makeRedirectUri({ scheme: 'myapp' });

export default function LoginScreen() {
  const [user, setUser] = useState<any>(null);

  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      clientId: CLIENT_ID,
      scopes: ['openid', 'profile', 'email'],
      redirectUri: REDIRECT_URI,
    },
    discovery
  );

  useEffect(() => {
    if (response?.type === 'success') {
      const { code } = response.params;
      // Exchange code for tokens here or use AuthSession.exchangeCodeAsync
      console.log('Auth code:', code);
    }
  }, [response]);

  if (user) {
    return (
      <View style={{ padding: 20 }}>
        <Text style={{ fontSize: 20 }}>Welcome, {user.name}!</Text>
        {user.picture && <Image source={{ uri: user.picture }} style={{ width: 64, height: 64, borderRadius: 32 }} />}
        <Text>Roles: {(user.roles ?? []).join(', ')}</Text>
        <Button title="Sign Out" onPress={() => setUser(null)} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontSize: 24, marginBottom: 20 }}>Please sign in</Text>
      <Button
        title="Sign In with OIDC"
        disabled={!request}
        onPress={() => promptAsync()}
      />
    </View>
  );
}
```

> **Expo Redirect URI:** Register `myapp://` (or your custom scheme) as an allowed redirect URI in your OIDC server's client configuration.

---

### Option B — Bare React Native (`react-native-app-auth`)

For bare workflow or plain React Native projects, use `react-native-app-auth` which wraps the native `AppAuth` SDK.

```bash
npm install react-native-app-auth
# iOS
npx pod-install
```

```tsx
import React, { useState } from 'react';
import { View, Text, Button, Image, StyleSheet } from 'react-native';
import { authorize, refresh, revoke } from 'react-native-app-auth';

const config = {
  issuer: 'https://your-auth-server.com',
  clientId: 'your-native-client-id',
  redirectUrl: 'myapp://authentication/login-callback',  // must match your app scheme
  scopes: ['openid', 'profile', 'email'],
  additionalParameters: {},
  serviceConfiguration: undefined,  // auto-discovered via `issuer`
};

export default function App() {
  const [authState, setAuthState] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await authorize(config);
      setAuthState(result);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    if (!authState) return;
    setLoading(true);
    try {
      await revoke(config, { tokenToRevoke: authState.accessToken, sendClientId: true });
      setAuthState(null);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    if (!authState?.refreshToken) return;
    setLoading(true);
    try {
      const result = await refresh(config, { refreshToken: authState.refreshToken });
      setAuthState((prev: any) => ({ ...prev, ...result }));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <Text>Loading...</Text>
      </View>
    );
  }

  if (!authState) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Welcome</Text>
        {error && <Text style={styles.error}>{error}</Text>}
        <Button title="Sign In" onPress={handleLogin} />
      </View>
    );
  }

  // Decode JWT claims from idToken (use a library like jwt-decode in production)
  const idToken = authState.idToken;
  const claims = JSON.parse(atob(idToken.split('.')[1]));

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Hello, {claims.name}!</Text>
      {claims.picture && (
        <Image source={{ uri: claims.picture }} style={styles.avatar} />
      )}
      <Text>Email: {claims.email}</Text>
      <Text>Expires: {authState.accessTokenExpirationDate}</Text>
      <View style={styles.buttons}>
        <Button title="Refresh Token" onPress={handleRefresh} />
        <Button title="Sign Out" color="#dc2626" onPress={handleLogout} />
      </View>
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  container: { flex: 1, padding: 20, paddingTop: 60 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 16 },
  avatar: { width: 72, height: 72, borderRadius: 36, marginBottom: 12 },
  buttons: { flexDirection: 'row', gap: 12, marginTop: 20 },
  error: { color: '#dc2626', marginTop: 10 },
});
```

---

### App Scheme Configuration

**Android** — `android/app/src/main/AndroidManifest.xml`:
```xml
<activity android:name="com.linusu.reactnativeappauth.AuthorizationManagementActivity" ...>
  <intent-filter>
    <action android:name="android.intent.action.VIEW" />
    <category android:name="android.intent.category.DEFAULT" />
    <category android:name="android.intent.category.BROWSABLE" />
    <data android:scheme="myapp" />
  </intent-filter>
</activity>
```

**iOS** — `ios/YourApp/Info.plist`:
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

**Expo** — `app.json`:
```json
{
  "expo": {
    "scheme": "myapp"
  }
}
```

---

### Token Storage

Never store tokens in `AsyncStorage` unencrypted for production apps. Use a secure storage solution:

```bash
npm install react-native-keychain
# or
npx expo install expo-secure-store
```

```ts
// With expo-secure-store
import * as SecureStore from 'expo-secure-store';

await SecureStore.setItemAsync('access_token', result.accessToken);
const token = await SecureStore.getItemAsync('access_token');
```

---

### Summary of Limitations in React Native

| Feature | Web | React Native |
|---|---|---|
| `OidcConfigProvider` | ✅ Full support | ❌ Browser APIs not available |
| `Authorize` component | ✅ Full support | ❌ Uses `window.location` |
| `LoginBase` / `LogoutBase` | ✅ Full support | ❌ Uses `window.location` |
| `LoginMenuBase` | ✅ Full support | ❌ Uses `window.location` |
| `useOidcAuth` hook | ✅ Full support | ⚠️ Depends on `dinocollab-oidc-auth` internals |
| `useOidcLogin` hook | ✅ Full support | ⚠️ Depends on `dinocollab-oidc-auth` internals |
| Native OIDC flow | — | ✅ Use `react-native-app-auth` or `expo-auth-session` |

---

## License

MIT © DinoCollab
