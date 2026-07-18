# dinocollab-oidc-auth-ui

A headless, enterprise-grade OIDC authentication library for React applications. 
This library completely separates the Vanilla JS OIDC orchestration from the React presentation layer, giving you total control over your UI while we handle the complex OIDC logic, secure token storage, state synchronization, and RBAC (Role-Based Access Control).

## 🌟 Key Features

- **Headless Architecture:** Bring your own UI for loading, errors, and access denied screens.
- **Router Agnostic:** Works flawlessly with `react-router-dom` (v5/v6), Next.js, or any custom router via the Inversion of Control pattern.
- **Real-time State Sync:** Event-driven architecture ensures your React components instantly react to token renewals or expirations.
- **Advanced RBAC:** Built-in hooks and components to handle multidimensional permissions (e.g., `(Admin OR Editor) AND Finance`).
- **Secure by Default:** Uses AES-encrypted `LocalStorageSecure` for token storage at rest.
- **Axios Integration Ready:** Built-in race-condition locks for seamless API token refresh.

## 📦 Installation

```bash
npm install dinocollab-oidc-auth-ui oidc-client-ts
# or
yarn add dinocollab-oidc-auth-ui oidc-client-ts
# or
pnpm add dinocollab-oidc-auth-ui oidc-client-ts
```

*(Note: `oidc-client-ts` and `react` are peer dependencies).*

## 🚀 Quick Start

> 💡 **Tip:** Want to see it in action? Check out the **[Complete Working Example App](https://github.com/dinocollab/partner-oidc-auth-ui/tree/v3.0.0/example)** included in this repository.

### 1. Initialize Authentication (Vanilla JS)
Call this **outside** of the React component tree (e.g., at the top of your `index.tsx` or `App.tsx`) to initialize the Singleton service.

```tsx
import { InitialAuthentication } from 'dinocollab-oidc-auth-ui';

InitialAuthentication({
  oidcSettings: {
    authority: 'https://your-identity-server.com',
    client_id: 'your-spa-client-id',
    response_type: 'code',
    scope: 'openid email profile roles',
    automaticSilentRenew: true, // Automatically renews tokens in the background
  },
  // Optional: Pass unique secrets to encrypt storage keys
  storeSecret: 'your-secret', 
});
```

### 2. Wrap App with `OidcAuthProvider`
Wrap your application in `<OidcAuthProvider>`. This connects the Vanilla JS service to the React Context.

```tsx
import { OidcAuthProvider } from 'dinocollab-oidc-auth-ui';

export default function App() {
  return (
    <OidcAuthProvider fallback={<div>Loading Authentication...</div>}>
      <YourAppComponents />
    </OidcAuthProvider>
  );
}
```

### 3. Handle OIDC Callbacks
Use `AuthRoute` to automatically mount the necessary components that process the OIDC redirects (Login callback, Logout callback, Errors). Since the library is router-agnostic, you must inject your router's `Route` component via the `renderRoute` prop.

**Example with `react-router-dom` v5:**
```tsx
import { Switch, Route } from 'react-router-dom';
import { AuthRoute } from 'dinocollab-oidc-auth-ui';

function Routes() {
  return (
    <Switch>
      {/* Dynamically generates routes for OIDC callbacks */}
      {AuthRoute({
        renderRoute: (path, element) => (
          <Route key={path} path={path}>
            {element}
          </Route>
        ),
      })}
      
      <Route path="/" exact><HomePage /></Route>
    </Switch>
  )
}
```

## 🛠 React Hooks & Components

### `useAuth()`
Access the current authentication state and controls anywhere in your app.

```tsx
import { useAuth } from 'dinocollab-oidc-auth-ui';

function Navigation() {
  const { isAuthenticated, user, isLoading, signIn, signOut } = useAuth();

  if (isLoading) return <span>Loading...</span>;

  if (!isAuthenticated) {
    return <button onClick={() => signIn()}>Log In</button>;
  }

  return (
    <div>
      <span>Welcome, {user?.profile.name}!</span>
      <button onClick={() => signOut()}>Log Out</button>
    </div>
  );
}
```

### `<AuthGuard>`
Protect entire routes or pages. If a user is not authenticated, they will automatically be redirected to the login page via `signIn()`.

```tsx
import { AuthGuard } from 'dinocollab-oidc-auth-ui';

<Route path="/admin">
  <AuthGuard 
    permissions={['admin']} // Optional: Only allow admins
    accessDeniedFallback={<div>You must be an admin.</div>}
  >
    <AdminDashboard />
  </AuthGuard>
</Route>
```

### `<Can>` and `useCan()`
Fine-grained authorization for specific UI elements. Supports multidimensional arrays for complex `AND`/`OR` logic.
- The outer array wraps groups of rules with `AND`.
- The inner arrays specify `OR` options.

```tsx
import { Can, useCan } from 'dinocollab-oidc-auth-ui';

// Scenario: User must be (an 'admin' OR 'editor') AND belong to 'finance'
const complexRoles = [['admin', 'editor'], ['finance']];

function FinancialReports() {
  return (
    <Can 
      requiredRole={complexRoles}
      fallback={<p>You don't have access to this section.</p>}
    >
      <button>Download Quarterly Report</button>
    </Can>
  )
}
```

## 🌐 Axios Interceptor Setup
Inject your access token into API calls and handle 401 Unauthorized errors automatically. The underlying `refreshToken()` method contains a built-in lock to prevent race conditions (multiple API calls failing at once won't spam your IDP).

```typescript
import axios from 'axios';
import { OidcFlowAccessory } from 'dinocollab-oidc-auth-ui';

const apiClient = axios.create({ baseURL: 'https://api.yourdomain.com' });

// 1. Inject Token
apiClient.interceptors.request.use(async (config) => {
  const user = await OidcFlowAccessory.handler?.getUser();
  if (user?.access_token) {
    config.headers.Authorization = `Bearer ${user.access_token}`;
  }
  return config;
});

// 2. Refresh on 401
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        // refreshToken() automatically handles queuing!
        const user = await OidcFlowAccessory.handler?.refreshToken();
        
        if (user?.access_token) {
          originalRequest.headers.Authorization = `Bearer ${user.access_token}`;
          return apiClient(originalRequest);
        }
      } catch (e) {
        // Token is completely dead, force logout
        await OidcFlowAccessory.handler?.signOut();
        return Promise.reject(e);
      }
    }
    return Promise.reject(error);
  }
);
```

## ⚖️ License
MIT
