# OIDC Authentication Flow & Configuration Guide

This document explains the authentication flows and configuration endpoints of this library.

---

## 1. Authentication Flow

The library handles authentication progressively through four states:

```
[Start Login]
     │
     ▼
1. Silent Renew / signinSilent (Checks for active session on IdP via hidden iframe)
     │
     ├─── Success ───► [Redirect to Return URL]
     │
     ▼ (Fail / No Session)
2. Popup signinPopup (Attempts pop-up fallback, if enabled)
     │
     ├─── Success ───► [Redirect to Return URL]
     │
     ▼ (Fail / Blocked)
3. Redirect signinRedirect (Redirects full browser window to IdP)
     │
     ▼
[Identity Provider Login Page] (User authenticates)
     │
     ▼
4. Callback completeSignIn (Token exchange & redirect back to return URL)
```

- **Silent Renew**: First checks if a user session is active on the IdP. Done silently via a hidden iframe.
- **Popup Fallback**: If silent renew fails, falls back to popup-based authentication (disabled by default).
- **Redirect Fallback**: If popups are blocked or disabled, redirects the entire page to the IdP.
- **Callback Processing**: Exchanges credentials, stores the session, and redirects back to the original resource path.

---

## 2. Configuration Endpoints & Environment Variables

By default, the core OIDC library fetches settings from a backend configuration endpoint:

```
GET /_configuration/{REACT_APP_NAME}
```

The OIDC client relies on the following variables being defined on the global window context:

| Parameter | Type | Description |
| :--- | :--- | :--- |
| `window.env.REACT_APP_NAME` | `string` | Used to build the client configuration request URL: `/_configuration/${REACT_APP_NAME}` |
| `window.env.REACT_APP_USER_SECRET` | `string` | Secret key used to encrypt the user profile session in storage. |
| `window.env.REACT_APP_STATE_SECRET` | `string` | Secret key used to encrypt the state session in storage. |

---

## 3. Explicit Configuration (`OidcConfigProvider`)

To bypass the `window.env` global requirement and avoid calling the `/_configuration/...` backend endpoint, wrap your React application with `OidcConfigProvider` and supply client-side configuration settings explicitly:

```tsx
import React from 'react';
import { OidcConfigProvider } from 'dinocollab-oidc-auth-ui';
import App from './App';

const oidcSettings = {
  authority: "https://your-identity-provider.com",
  client_id: "your-client-id",
  redirect_uri: window.location.origin + "/authentication/login-callback",
  post_logout_redirect_uri: window.location.origin + "/authentication/logged-out",
  response_type: "code",
  scope: "openid profile email"
};

export default function Root() {
  return (
    <OidcConfigProvider settings={oidcSettings}>
      <App />
    </OidcConfigProvider>
  );
}
```

Alternatively, you can build and pass a pre-configured `UserManager` instance directly:

```tsx
import { UserManager } from 'oidc-client-ts';

const userManager = new UserManager(oidcSettings);

<OidcConfigProvider userManager={userManager}>
  <App />
</OidcConfigProvider>
```

---

## 4. UI Customization Hooks

This library exposes several hooks so that the host application can build its own UI elements without any markup constraints:

### `useOidcAuth()`
Returns the user session state:
```typescript
const { isAuthenticated, user, userName, avatar, roles, loading } = useOidcAuth();
```

### `useOidcLogin({ action, onChangeStatus })`
Triggers login flows and processes callbacks:
```typescript
const { message, loading } = useOidcLogin({ action });
```

### `useOidcLogout({ action, onChangeStatus })`
Triggers logout flows:
```typescript
const { message, loading } = useOidcLogout({ action });
```

---

## 5. Complete Example App Implementation

Here is a full integration example using `https://localhost:7120` as the AuthServer and `spa-admin` as the Client ID, leveraging `react-router-dom`:

```tsx
import React from 'react';
import { BrowserRouter, Route, Switch, useHistory } from 'react-router-dom';
import { 
  OidcConfigProvider, 
  ApiAuthorizationRoutesBase, 
  Authorize, 
  useOidcAuth, 
  LoginBase, 
  LogoutBase,
  LoginMenuBase
} from 'dinocollab-oidc-auth-ui';

const oidcSettings = {
  authority: 'https://localhost:7120',
  client_id: 'spa-admin',
  redirect_uri: window.location.origin + '/authentication/login-callback',
  post_logout_redirect_uri: window.location.origin + '/authentication/logged-out',
  response_type: 'code',
  scope: 'openid profile email roles',
  automaticSilentRenew: true,
  includeIdTokenInSilentRenew: true,
};

function Dashboard() {
  const { userName, avatar, roles } = useOidcAuth();
  return (
    <div>
      <h1>Admin Dashboard</h1>
      <p>Welcome back, {userName}!</p>
      <h3>Roles:</h3>
      <ul>{roles.map(r => <li key={r}>{r}</li>)}</ul>
    </div>
  );
}

export default function App() {
  const history = useHistory();
  const authRoutes = new ApiAuthorizationRoutesBase().getRoutes();

  return (
    <OidcConfigProvider settings={oidcSettings}>
      <Switch>
        {/* Public Route */}
        <Route exact path="/" render={() => <div>Home</div>} />

        {/* Dynamic OIDC Authentication Routes */}
        {authRoutes.map((route) => (
          <Route
            key={route.path}
            path={route.path}
            render={() => {
              const actionName = (route.element.props as any)?.action;
              const isLogout = route.path.includes('logout') || route.path.includes('logged-out');

              if (isLogout) {
                return <LogoutBase action={actionName} ChangeStatus={() => {}} />;
              }
              return <LoginBase action={actionName} ChangeStatus={() => {}} />;
            }}
          />
        ))}

        {/* Protected Route */}
        <Route path="/dashboard">
          <Authorize onRedirect={(url) => history.push(url)}>
            <Dashboard />
          </Authorize>
        </Route>
      </Switch>
    </OidcConfigProvider>
  );
}
```

