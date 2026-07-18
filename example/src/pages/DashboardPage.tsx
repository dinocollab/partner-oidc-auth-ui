import * as React from 'react';

import { Can } from 'dinocollab-oidc-auth-ui';

export function DashboardPage() {
  return (
    <div style={{ padding: '40px', maxWidth: '900px', margin: '0 auto', fontFamily: 'sans-serif' }}>
      <h2 style={{ color: '#2c3e50' }}>Dashboard</h2>
      <p style={{ color: '#7f8c8d' }}>Welcome to the secure dashboard. This entire route is protected.</p>

      {/* Khối giao diện này CHỈ dành cho Admin VÀ phòng Tài chính */}
      <Can
        requiredRole={[['admin', 'superadmin'], ['finance']]}
        fallback={
          <div style={{ marginTop: '20px', padding: '20px', background: '#fdf2f1', borderLeft: '4px solid #e74c3c', borderRadius: '4px' }}>
            <h4 style={{ color: '#c0392b', margin: '0 0 10px 0' }}>🔒 Restricted Section</h4>
            <p style={{ color: '#e74c3c', margin: 0 }}>You lack the required roles (Admin/SuperAdmin AND Finance) to view Financial Reports.</p>
          </div>
        }
      >
        <div style={{ marginTop: '20px', padding: '25px', background: '#fff', borderRadius: '8px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', borderTop: '4px solid #2ecc71' }}>
          <h3 style={{ color: '#27ae60', marginTop: 0 }}>💰 Finance Reports (Q3)</h3>
          <p>Revenue: $2,500,000 (+15% YoY)</p>
          <button style={{ padding: '8px 16px', background: '#27ae60', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Download PDF</button>
        </div>
      </Can>
    </div>
  );
}
