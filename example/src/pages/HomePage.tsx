import * as React from 'react';

export function HomePage() {
  return (
    <div style={{ padding: '80px 20px', textAlign: 'center', fontFamily: 'sans-serif' }}>
      <h1 style={{ color: '#2c3e50', fontSize: '3rem' }}>Welcome to the Enterprise Demo</h1>
      <p style={{ color: '#7f8c8d', fontSize: '1.2rem', maxWidth: '600px', margin: '20px auto' }}>
        This is a public page. Click "Login with SSO" at the top right to authenticate via OpenID Connect, or try accessing the private dashboard.
      </p>
    </div>
  );
}
