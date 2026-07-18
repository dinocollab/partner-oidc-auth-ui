import * as React from 'react';

export const FullPageLoader = ({ message = "Loading..." }: { message?: string }) => (
  <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8f9fa', fontFamily: 'sans-serif' }}>
    <div style={{ width: '40px', height: '40px', border: '4px solid #3498db', borderTop: '4px solid transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
    <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
    <p style={{ marginTop: '20px', color: '#7f8c8d', fontSize: '1.2em' }}>{message}</p>
  </div>
);
