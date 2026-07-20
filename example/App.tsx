import * as React from 'react';
import { Route, Switch, Redirect } from 'react-router-dom';
import {
  InitialAuthentication,
  OidcAuthProvider,
  AuthRoute,
  AuthGuard,
  LoginCallback,
  LogoutCallback
} from 'dinocollab-oidc-auth-ui';

// Components & Pages
import { FullPageLoader } from './src/components/FullPageLoader';
import { AccessDeniedScreen } from './src/components/AccessDeniedScreen';
import { NavigationBar } from './src/components/NavigationBar';
import { DashboardPage } from './src/pages/DashboardPage';
import { HomePage } from './src/pages/HomePage';

// ============================================================================
// 1. OIDC Configuration (Vanilla JS Init)
// ============================================================================
InitialAuthentication({
  oidcSettings: {
    // authority: 'https://alpaca.node.local', // Replace with your Identity Server URL
    authority: 'https://localhost:7220', // Replace with your Identity Server URL
    client_id: 'spa-admin',                // Replace with your Client ID
    response_type: 'code',
    scope: 'openid email profile roles api.crud api.graphql',
    automaticSilentRenew: true,
  },
});

const ErrorScreen = ({ title, message }: { title: string, message: string }) => (
  <div style={{ textAlign: 'center', padding: '50px', fontFamily: 'sans-serif' }}>
    <h1 style={{ color: '#e74c3c', fontSize: '3rem', margin: '0 0 10px 0' }}>Oops!</h1>
    <h2 style={{ color: '#2c3e50', marginTop: 0 }}>{title}</h2>
    <p style={{ color: '#7f8c8d' }}>{message}</p>
    <button onClick={() => window.location.href = '/'} style={{ marginTop: '20px', padding: '10px 20px', background: '#3498db', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Return Home</button>
  </div>
);

// ============================================================================
// 2. Main Application Root
// ============================================================================

export default function App() {
  return (
    // Wrap entire App in Provider. Pass FullPageLoader for initialization state.
    <OidcAuthProvider fallback={<FullPageLoader message="Initializing secure session..." />}>
      <div style={{ minHeight: '100vh', backgroundColor: '#f4f7f6', margin: '-8px' }}>

        <NavigationBar />

        <Switch>
          {/* 
            OIDC Callbacks: The library automatically handles /login-callback, /logout-callback, etc. 
            Inject the Route component from your router via renderRoute.
            We provide custom UIs to replace the boring default text.
          */}
          {AuthRoute({
            route: {
              LoginCallBack: (
                <LoginCallback>
                  {(processing) => processing ? <FullPageLoader message="Processing Login... Please wait." /> : <FullPageLoader message="Login successful! Redirecting..." />}
                </LoginCallback>
              ),
              LogoutCallBack: (
                <LogoutCallback>
                  {(processing) => processing ? <FullPageLoader message="Processing Logout... Please wait." /> : <FullPageLoader message="Logout successful! Redirecting..." />}
                </LogoutCallback>
              ),
              LoginError: <ErrorScreen title="Login Failed" message="There was an issue signing you in. Please try again." />,
              LogoutError: <ErrorScreen title="Logout Failed" message="There was an issue signing you out. Please try again." />,
              PageError: <ErrorScreen title="Authentication Error" message="An unexpected authentication error occurred." />
            },
            renderRoute: (path, element) => (
              <Route key={path} path={path}>
                {element}
              </Route>
            ),
          })}

          {/* Protected Route: Secured by AuthGuard, auto-redirects to IDP if unauthenticated */}
          <Route path="/dashboard">
            <AuthGuard
              loadingFallback={<FullPageLoader message="Verifying authentication..." />}
              accessDeniedFallback={<AccessDeniedScreen />}
            // permissions={['admin']} // Uncomment to require 'admin' role for the entire page
            >
              <DashboardPage />
            </AuthGuard>
          </Route>

          {/* Public Route */}
          <Route exact path="/">
            <HomePage />
          </Route>

          {/* Catch-all 404 */}
          <Route path="*">
            <Redirect to="/" />
          </Route>

        </Switch>
      </div>
    </OidcAuthProvider>
  );
}
