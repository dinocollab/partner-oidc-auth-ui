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
  authority: 'https://localhost:7120',
  client_id: 'spa-admin',
  redirect_uri: window.location.origin + '/authentication/login-callback',
  post_logout_redirect_uri: window.location.origin + '/authentication/logged-out',
  response_type: 'code',
  scope: 'openid profile email roles',
  automaticSilentRenew: true,
  includeIdTokenInSilentRenew: true,
};

// 2. Main Dashboard Component (Protected Route Example)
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

// 3. Navigation Bar Component utilizing the hook and custom children render flow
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
      <LoginMenuBase>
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
                onClick={() => history.push('/authentication/logout')}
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

// 4. Main App Container
export default function App() {
  const history = useHistory();

  // Instantiate the routes helper class
  const authRoutes = new ApiAuthorizationRoutesBase().getRoutes();

  // Custom callback to handle loading state changes (e.g., show a loading modal)
  const handleStatusChange = (status: { IsOpen: boolean; message?: string }) => {
    if (status.IsOpen) {
      console.log(`[OIDC Status]: ${status.message || 'Loading...'}`);
    }
  };

  return (
    <OidcConfigProvider settings={oidcSettings}>
      <NavigationBar />
      
      <Switch>
        {/* Public Route */}
        <Route exact path="/">
          <div style={{ padding: '20px' }}>
            <h2>Home Page (Public)</h2>
            <p>Anyone can view this page.</p>
          </div>
        </Route>

        {/* Dynamic OIDC Authentication Routes */}
        {authRoutes.map((route) => (
          <Route
            key={route.path}
            path={route.path}
            render={() => {
              // Map the returned elements or actions
              const actionName = (route.element.props as any)?.action;
              const isLogout = route.path.includes('logout') || route.path.includes('logged-out');

              if (isLogout) {
                return <LogoutBase action={actionName} ChangeStatus={handleStatusChange} />;
              }
              return <LoginBase action={actionName} ChangeStatus={handleStatusChange} />;
            }}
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
