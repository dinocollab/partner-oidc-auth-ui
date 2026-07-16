import React from 'react';
import { BrowserRouter, Route, Switch, useHistory } from 'react-router-dom';
import {
  OidcConfigProvider,
  ApiAuthorizationRoutesBase,
  Authorize,
  useOidcAuth,
  LoginBase,
  LogoutBase,
  LoginMenuBase,
} from 'dinocollab-oidc-auth-ui';

// 1. OIDC Client Configuration for the AuthServer
const oidcSettings = {
  authority: 'https://localhost:7220',
  client_id: 'spa-admin',
  redirect_uri: window.location.origin + '/authentication/login-callback',
  post_logout_redirect_uri: window.location.origin + '/authentication/logged-out',
  response_type: 'code',
  scope: 'openid email profile',
  automaticSilentRenew: true,
  includeIdTokenInSilentRenew: true,
};

// 2. Custom implementation of the route configuration class
// Subclassing allows overriding the loginAction and logoutAction to return our Components.
class ApiAuthorizationRoutes extends ApiAuthorizationRoutesBase {
  loginAction = (name: string): JSX.Element => {
    return <LoginBase action={name} ChangeStatus={handleStatusChange} />;
  };

  logoutAction = (name: string): JSX.Element => {
    return <LogoutBase action={name} ChangeStatus={handleStatusChange} />;
  };
}

const handleStatusChange = (status: { IsOpen: boolean; message?: string }) => {
  if (status.IsOpen) {
    console.log(`[OIDC Status]: ${status.message || 'Loading...'}`);
  }
};

// 3. Main Dashboard Component (Protected Route Example)
function Dashboard() {
  const { userName, avatar, roles } = useOidcAuth();

  return (
    <div style={{
      maxWidth: '800px',
      margin: '40px auto',
      padding: '30px',
      backgroundColor: '#ffffff',
      borderRadius: '12px',
      boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
      fontFamily: '"Inter", "Roboto", "Helvetica Neue", sans-serif'
    }}>
      <h1 style={{ color: '#2c3e50', marginBottom: '10px' }}>Admin Dashboard</h1>
      <p style={{ color: '#7f8c8d', fontSize: '1.1em' }}>Welcome back, <strong style={{ color: '#2c3e50' }}>{userName}</strong>!</p>
      {avatar && <img src={avatar} alt="Avatar" style={{ borderRadius: '50%', width: '100px', height: '100px', border: '4px solid #ecf0f1', marginTop: '15px' }} />}

      <h3 style={{ color: '#34495e', marginTop: '30px', borderBottom: '2px solid #ecf0f1', paddingBottom: '10px' }}>Your Roles:</h3>
      <ul style={{ listStyleType: 'none', padding: 0, display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        {roles.map((role) => (
          <li key={role} style={{ background: '#3498db', color: 'white', padding: '6px 14px', borderRadius: '20px', fontSize: '0.9em', fontWeight: '500' }}>{role}</li>
        ))}
      </ul>
    </div>
  );
}

// 4. Navigation Bar Component utilizing the hook and custom children render flow
function NavigationBar() {
  const history = useHistory();

  return (
    <nav style={{
      display: 'flex',
      justifyContent: 'space-between',
      padding: '15px 40px',
      background: '#ffffff',
      boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
      alignItems: 'center',
      fontFamily: '"Inter", "Roboto", "Helvetica Neue", sans-serif'
    }}>
      <a href="/" style={{ fontSize: '24px', fontWeight: 'bold', textDecoration: 'none', color: '#2c3e50', letterSpacing: '-0.5px' }}>
        My App
      </a>

      {/* Render the Login Menu dynamically using render props */}
      <LoginMenuBase />
    </nav>
  );
}

// 5. Main App Container
export default function App() {
  const history = useHistory();

  // Instantiate our subclassed routes configuration
  const authRoutes = new ApiAuthorizationRoutes().getRoutes();
  return (
    <OidcConfigProvider settings={oidcSettings}>
      <div style={{ minHeight: '100vh', backgroundColor: '#f8f9fa', margin: '-8px', paddingBottom: '40px' }}>
        <NavigationBar />

        <Switch>
          {/* Public Route */}
          <Route exact path="/">
            <div style={{
              maxWidth: '600px',
              margin: '60px auto',
              padding: '40px',
              textAlign: 'center',
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              boxShadow: '0 8px 24px rgba(0,0,0,0.05)',
              fontFamily: '"Inter", "Roboto", "Helvetica Neue", sans-serif'
            }}>
              <h2 style={{ color: '#2c3e50', fontSize: '2.5em', marginBottom: '15px' }}>Welcome to My App</h2>
              <p style={{ color: '#7f8c8d', fontSize: '1.2em', marginBottom: '30px' }}>This is the public home page. Anyone can view this page.</p>
              <button
                onClick={() => history.push('/dashboard')}
                style={{
                  padding: '12px 24px',
                  cursor: 'pointer',
                  background: '#3498db',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '1.1em',
                  fontWeight: '600',
                  boxShadow: '0 4px 6px rgba(52, 152, 219, 0.3)'
                }}
              >
                Go to Dashboard
              </button>
            </div>
          </Route>

          {/* Dynamic OIDC Authentication Routes */}
          {authRoutes.map((route) => (
            <Route
              key={route.path}
              path={route.path}
              render={() => route.element}
            />
          ))}

          {/* Protected Dashboard Route */}
          <Route path="/dashboard">
            <Authorize onRedirect={(url) => history.push(url)}>
              <Dashboard />
            </Authorize>
          </Route>
        </Switch>
      </div>
    </OidcConfigProvider>
  );
}
