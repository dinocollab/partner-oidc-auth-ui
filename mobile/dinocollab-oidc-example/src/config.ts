/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║  OIDC Configuration — Edit this file before running the app.  ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

import type { OidcNativeConfig } from 'dinocollab-oidc-auth-native';

export const OIDC_CONFIG: OidcNativeConfig = {
  issuer: 'https://localhost:7220',
  clientId: 'mobile-app',
  redirectUrl: 'dinocollaboidcexample://authentication/login-callback',
  postLogoutRedirectUrl: 'dinocollaboidcexample://authentication/logged-out',
  // scopes: ['openid', 'profile', 'email'],
  scopes: ['openid'],
  rolesClaim: 'roles',
};

export const DEMO_MODE = false;

export const DEMO_USER = {
  isAuthenticated: true,
  user: { name: 'Demo User', email: 'demo@example.com', picture: null },
  userName: 'Demo User',
  avatar: undefined,
  roles: ['admin', 'editor'],
  loading: false,
};
