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

// 1. OIDC Client Configuration for the AuthServer
const oidcSettings = {
  authority: 'https://localhost:7220',
  client_id: 'spa-admin',
  redirect_uri: window.location.origin + '/authentication/login-callback',
  post_logout_redirect_uri: window.location.origin + '/authentication/logged-out',
  response_type: 'code',
  scope: 'openid',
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
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>Admin Dashboard</h1>
      <p>Welcome back, <strong>{userName}</strong>!</p>
      {avatar && <img src={avatar} alt="Avatar" style={{ borderRadius: '50%', width: '80px' }} />}

      <h3>Your Roles:</h3>
      <ul>
        {roles.map((role) => (
          <li key={role}>{role}</li>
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
      padding: '10px 20px',
      background: '#eee',
      alignItems: 'center'
    }}>
      <a href="/" style={{ fontSize: '20px', fontWeight: 'bold', textDecoration: 'none', color: '#333' }}>
        My App
      </a>

      {/* Render the Login Menu dynamically using render props */}
      <LoginMenuBase AvatarButton={() => null}>
        {({ isAuthenticated, userName, avatar, loading }) => {
          if (loading) return <span>Loading authentication...</span>;

          if (!isAuthenticated) {
            return (
              <button
                onClick={() => history.push('/authentication/login')}
                style={{ padding: '8px 16px', cursor: 'pointer', background: '#007bff', color: '#fff', border: 'none', borderRadius: '4px' }}
              >
                Sign In
              </button>
            );
          }

          return (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              {avatar && <img src={avatar} alt="Profile" style={{ width: '32px', borderRadius: '50%' }} />}
              <span>{userName}</span>
              <button
                onClick={() => {
                  const logoutPath = {
                    pathname: '/authentication/logout',
                    state: { local: true },
                  };
                  history.push(logoutPath);
                }}
                style={{ padding: '8px 16px', cursor: 'pointer', background: '#dc3545', color: '#fff', border: 'none', borderRadius: '4px' }}
              >
                Sign Out
              </button>
            </div>
          );
        }}
      </LoginMenuBase>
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
      <NavigationBar />

      <Switch>
        {/* Public Route */}
        <Route exact path="/">
          <div style={{ padding: '20px' }}>
            <h2>Home Page (Public)</h2>
            <p>Anyone can view this page.</p>
            <button
              onClick={() => history.push('/dashboard')}
              style={{ padding: '8px 16px', cursor: 'pointer', background: '#28a745', color: '#fff', border: 'none', borderRadius: '4px' }}
            >
              Go to Dashboard (Protected Route)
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
    </OidcConfigProvider>
  );
}
