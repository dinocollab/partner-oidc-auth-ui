import * as React from 'react';

export const AccessDeniedScreen = () => (
  <div style={{ textAlign: 'center', padding: '50px', fontFamily: 'sans-serif' }}>
    <h1 style={{ color: '#e74c3c', fontSize: '3rem', margin: '0 0 10px 0' }}>403</h1>
    <h2 style={{ color: '#2c3e50', marginTop: 0 }}>Access Denied</h2>
    <p style={{ color: '#7f8c8d' }}>You do not have the required permissions to view this page.</p>
    <button onClick={() => window.history.back()} style={{ marginTop: '20px', padding: '10px 20px', background: '#3498db', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Go Back</button>
  </div>
);
