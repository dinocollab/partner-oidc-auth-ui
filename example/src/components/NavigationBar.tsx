import * as React from 'react';
import { useHistory } from 'react-router-dom';
import { useAuth } from 'dinocollab-oidc-auth-ui';

export function NavigationBar() {
  const { isAuthenticated, user, signIn, signOut } = useAuth();
  const history = useHistory();

  return (
    <nav style={{ display: 'flex', justifyContent: 'space-between', padding: '15px 40px', background: '#ffffff', borderBottom: '1px solid #eaeaea', alignItems: 'center', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '30px' }}>
        <a href="/" style={{ fontSize: '24px', fontWeight: 'bold', textDecoration: 'none', color: '#2c3e50' }}>🏢 Enterprise App</a>

        {/* Navigation Links */}
        <div style={{ display: 'flex', gap: '20px' }}>
          <button onClick={() => history.push('/')} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px', color: '#34495e' }}>Home</button>
          {isAuthenticated && (
            <button onClick={() => history.push('/dashboard')} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px', color: '#34495e' }}>Dashboard (Private)</button>
          )}
        </div>
      </div>

      <div>
        {!isAuthenticated ? (
          <button onClick={() => signIn()} style={{ padding: '10px 24px', background: '#2ecc71', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
            Login with SSO
          </button>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <img src={user?.profile.picture || `https://ui-avatars.com/api/?name=${user?.profile.name || 'User'}&background=2c3e50&color=fff`} alt="Avatar" style={{ width: '35px', height: '35px', borderRadius: '50%' }} />
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontWeight: 'bold', color: '#2c3e50', fontSize: '14px' }}>{user?.profile.name || 'User'}</span>
                <span style={{ color: '#7f8c8d', fontSize: '12px' }}>{user?.profile.email || 'No email'}</span>
              </div>
            </div>
            <button onClick={() => signOut()} style={{ padding: '8px 16px', background: '#e74c3c', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
