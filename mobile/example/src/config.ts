/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║  OIDC Configuration — Edit this file before running the app.  ║
 * ╚══════════════════════════════════════════════════════════════════╝
 *
 * 1. Set OIDC_ISSUER to your auth server URL.
 * 2. Set OIDC_CLIENT_ID to your registered native client ID.
 * 3. Register `oidcexample://authentication/login-callback` as a
 *    valid redirect URI on your auth server.
 * 4. Run: npx expo start --dev-client
 */

import type { OidcNativeConfig } from 'dinocollab-oidc-auth-native';

// ─── Your OIDC server settings ────────────────────────────────────────────────
// Replace these values with your actual auth server configuration.

export const OIDC_CONFIG: OidcNativeConfig = {
  issuer: 'https://localhost:7220',        // ← Change this
  clientId: 'mobile-app',             // ← Change this
  redirectUrl: 'app://authentication/login-callback',
  postLogoutRedirectUrl: 'app://authentication/logged-out',
  scopes: ['openid', 'profile', 'email'],
  rolesClaim: 'roles',                           // JWT claim that holds role(s)
};

// ─── Demo / mock mode ─────────────────────────────────────────────────────────
// Set DEMO_MODE = true to bypass the real OIDC flow and use a fake user.
// Useful for quickly testing the UI without a live auth server.

export const DEMO_MODE = false;

export const DEMO_USER = {
  isAuthenticated: true,
  user: { name: 'Demo User', email: 'demo@example.com', picture: null },
  userName: 'Demo User',
  avatar: undefined,
  roles: ['admin', 'editor'],
  loading: false,
};
