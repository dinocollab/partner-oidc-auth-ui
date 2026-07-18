import * as React from 'react';
import { Route, Switch, useHistory } from 'react-router-dom';
import { InitialAuthentication, OidcFlowAccessory, LoginCallback, LogoutCallback } from 'dinocollab-oidc-auth-ui';
InitialAuthentication({
  oidcSettings: {
    authority: 'https://alpaca.node.local',
    // authority: 'https://localhost:7220',
    client_id: 'spa-admin',
    redirect_uri: window.location.origin + '/admin/authentication/login-callback',
    post_logout_redirect_uri: window.location.origin + '/admin/authentication/logout-callback',
    response_type: 'code',
    scope: 'openid email profile roles',
    automaticSilentRenew: true,
    // includeIdTokenInSilentRenew: true,
  },
})

function Home() {
  return (
    <div>
      <h1>Home</h1>
      <button onClick={() => OidcFlowAccessory.handler?.signIn({ returnUrl: "http://localhost:3000/admin/dashboard" })}>Login</button>
      <button onClick={() => OidcFlowAccessory.handler?.signOut({ returnUrl: "http://localhost:3000/admin/dashboard" })}>Logout</button>
    </div>
  );
}


// 4. Navigation Bar Component utilizing the hook and custom children render flow
function NavigationBar() {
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
      {/* <LoginMenuBase /> */}
    </nav>
  );
}

// 5. Main App Container
export default function App() {
  const history = useHistory();

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8f9fa', margin: '-8px', paddingBottom: '40px' }}>
      <NavigationBar />

      <Switch>
        {/* Callbacks (Public) */}
        <Route path="/authentication/login-callback">
          <LoginCallback />
        </Route>
        <Route path="/authentication/logout-callback">
          <LogoutCallback />
        </Route>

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

        {/* Protected Dashboard Route */}
        <Route path="/dashboard">
          <Home />
        </Route>
      </Switch>
    </div>
  );
}
