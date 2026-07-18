import * as React from 'react';
import { Route, Switch, useHistory } from 'react-router-dom';
import { 
  InitialAuthentication, 
  OidcAuthProvider, 
  AuthRoute, 
  useAuth, 
  AuthGuard, 
  Can 
} from 'dinocollab-oidc-auth-ui';

// 1. Initialize Authentication Service
InitialAuthentication({
  oidcSettings: {
    authority: 'https://alpaca.node.local',
    client_id: 'spa-admin',
    response_type: 'code',
    scope: 'openid email profile roles',
    automaticSilentRenew: true,
  },
})

// 2. Navigation Bar (Demonstrating useAuth, Login, Logout, Avatar)
function NavigationBar() {
  const { isAuthenticated, user, signIn, signOut } = useAuth();
  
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
        My Premium App
      </a>

      <div>
        {!isAuthenticated ? (
          <button 
            onClick={() => signIn()}
            style={{ padding: '10px 20px', background: '#3498db', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}
          >
            Login
          </button>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            {/* Avatar & Username */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <img 
                src={user?.profile.picture || `https://ui-avatars.com/api/?name=${user?.profile.name || 'User'}&background=random`} 
                alt="Avatar" 
                style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #3498db' }}
              />
              <span style={{ fontWeight: '600', color: '#2c3e50' }}>{user?.profile.name || 'User'}</span>
            </div>
            
            <button 
              onClick={() => signOut()}
              style={{ padding: '8px 16px', background: '#e74c3c', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}

// 3. Protected Dashboard Page
function Dashboard() {
  return (
    <div style={{ padding: '40px', maxWidth: '800px', margin: '0 auto', fontFamily: '"Inter", sans-serif' }}>
      <h2 style={{ color: '#2c3e50', borderBottom: '2px solid #ecf0f1', paddingBottom: '10px' }}>
        Dashboard (Protected)
      </h2>
      <p style={{ fontSize: '1.1em', color: '#34495e' }}>
        This page is protected by <strong>AuthGuard</strong>. You are successfully logged in!
      </p>
      
      {/* Example using the Can component with Complex Roles */}
      <div style={{ marginTop: '30px', padding: '25px', background: '#fff', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
        <h3 style={{ color: '#2c3e50', marginTop: 0 }}>Financial Reports</h3>
        
        {/* Scenario: User must be (an admin OR an editor) AND (belong to finance) */}
        <Can 
          requiredRole={[['admin', 'editor'], ['finance']]} 
          fallback={<p style={{ color: '#e74c3c', background: '#fdf2f1', padding: '10px', borderRadius: '6px' }}>
            🔒 You do not have permission to view financial reports (Requires Admin/Editor AND Finance role).
          </p>}
        >
          <div style={{ padding: '15px', background: '#e8f6f3', borderLeft: '4px solid #1abc9c', borderRadius: '6px' }}>
            <p style={{ margin: 0, color: '#16a085' }}><strong>Q3 Financial Report:</strong> Revenue is up by 15%.</p>
          </div>
        </Can>
      </div>
    </div>
  );
}

// 4. Main App Container
export default function App() {
  const history = useHistory();

  return (
    // Wrap entire app in Provider to sync state via Event Context
    <OidcAuthProvider fallback={<div style={{ padding: '40px', textAlign: 'center', fontFamily: 'sans-serif' }}>Initializing Authentication...</div>}>
      <div style={{ minHeight: '100vh', backgroundColor: '#f8f9fa', margin: '-8px', paddingBottom: '40px' }}>
        <NavigationBar />
        
        <Switch>
          {/* Dynamic Render of OIDC Callback Routes */}
          {AuthRoute({
            renderRoute: (path, element) => (
              <Route key={path} path={path}>
                {element}
              </Route>
            ),
          })}
          
          {/* Protected Route using AuthGuard */}
          <Route path="/dashboard">
            <AuthGuard>
              <Dashboard />
            </AuthGuard>
          </Route>

          {/* Public Home Route */}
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
              <h2 style={{ color: '#2c3e50', fontSize: '2.5em', marginBottom: '15px' }}>Welcome to Premium App</h2>
              <p style={{ color: '#7f8c8d', fontSize: '1.2em', marginBottom: '30px' }}>Experience seamless OIDC Authentication with Context, Hooks, and AuthGuard.</p>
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
        </Switch>
      </div>
    </OidcAuthProvider>
  );
}
