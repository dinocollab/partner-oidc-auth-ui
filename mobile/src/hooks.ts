/**
 * React hooks for dinocollab-oidc-auth-native.
 *
 * All hooks consume OidcNativeContext — wrap your app in <OidcNativeProvider>.
 *
 * Hooks:
 *   useOidcAuth    — read auth state (isAuthenticated, userName, roles, …)
 *   useOidcLogin   — trigger the native OIDC sign-in flow
 *   useOidcLogout  — revoke tokens and clear local state
 *   useOidcRefresh — manually refresh the access token
 */

import { useCallback, useState } from 'react';
import { useOidcNativeContext } from './OidcNativeProvider';
import { isTokenExpired } from './utils';

import type {
  OidcUserState,
  UseOidcLoginOptions,
  UseOidcLoginReturn,
  UseOidcLogoutOptions,
  UseOidcLogoutReturn,
  UseOidcRefreshReturn,
} from './types';

// ─── Lazy-require react-native-app-auth ───────────────────────────────────────
// We import at call-site so the bundle doesn't hard-fail if the peer dep
// is missing (e.g. when running unit tests or in Expo Go without the module).

function getAppAuth() {
  try {
    return require('react-native-app-auth');
  } catch {
    throw new Error(
      '[dinocollab-oidc-auth-native] react-native-app-auth is required.\n' +
      'Install it with: npm install react-native-app-auth\n' +
      'Then rebuild native code: npx pod-install (iOS) or rebuild the Android project.'
    );
  }
}

// ─── useOidcAuth ──────────────────────────────────────────────────────────────

/**
 * Returns the current authentication state.
 * Re-renders automatically whenever the token set changes.
 *
 * @example
 * const { isAuthenticated, userName, avatar, roles, loading } = useOidcAuth();
 */
export function useOidcAuth(): OidcUserState {
  const { authState } = useOidcNativeContext();
  return authState;
}

// ─── useOidcLogin ─────────────────────────────────────────────────────────────

/**
 * Returns a `login()` function that opens the system browser to perform
 * the OIDC Authorization Code + PKCE flow via react-native-app-auth.
 *
 * @example
 * const { login, loading, error } = useOidcLogin();
 * <Button onPress={login} disabled={loading} title="Sign In" />
 */
export function useOidcLogin(
  options: UseOidcLoginOptions = {}
): UseOidcLoginReturn {
  const { config, saveTokenSet } = useOidcNativeContext();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = useCallback(async () => {
    setLoading(true);
    setError(null);

    options.onChangeStatus?.({ IsOpen: true, message: 'Processing login…' });

    try {
      const { authorize } = getAppAuth();

      const result = await authorize({
        issuer: config.issuer,
        clientId: config.clientId,
        redirectUrl: config.redirectUrl,
        scopes: config.scopes,
        additionalParameters: config.additionalParameters,
        // PKCE is enabled by default in react-native-app-auth >= 6
      });

      await saveTokenSet({
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        idToken: result.idToken,
        accessTokenExpirationDate: result.accessTokenExpirationDate,
        tokenType: result.tokenType,
        scopes: result.scopes,
      });

      options.onChangeStatus?.({ IsOpen: false });
    } catch (err: any) {
      const message: string =
        err?.message ?? 'Login failed. Please try again.';
      setError(message);
      options.onChangeStatus?.({ IsOpen: false, message });
    } finally {
      setLoading(false);
    }
  }, [config, saveTokenSet, options]);

  return { login, loading, error };
}

// ─── useOidcLogout ────────────────────────────────────────────────────────────

/**
 * Returns a `logout()` function that revokes the token on the auth server
 * (if a revocation endpoint is available) and clears local storage.
 *
 * @example
 * const { logout, loading, error } = useOidcLogout();
 * <Button onPress={logout} title="Sign Out" />
 */
export function useOidcLogout(
  options: UseOidcLogoutOptions = {}
): UseOidcLogoutReturn {
  const { config, tokenSet, clearTokenSet } = useOidcNativeContext();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const logout = useCallback(async () => {
    setLoading(true);
    setError(null);

    options.onChangeStatus?.({ IsOpen: true, message: 'Signing out…' });

    try {
      // Attempt server-side token revocation — silently swallow errors
      // so the local state is always cleared even if the server is unreachable.
      if (tokenSet?.accessToken) {
        try {
          const { revoke } = getAppAuth();
          await revoke(
            {
              issuer: config.issuer,
              clientId: config.clientId,
              redirectUrl: config.redirectUrl,
              scopes: config.scopes,
            },
            {
              tokenToRevoke: tokenSet.accessToken,
              sendClientId: true,
            }
          );
        } catch {
          // Revocation failed — still clear local state below
        }
      }

      await clearTokenSet();
      options.onChangeStatus?.({ IsOpen: false });
    } catch (err: any) {
      const message: string =
        err?.message ?? 'Logout failed. Please try again.';
      setError(message);
      options.onChangeStatus?.({ IsOpen: false, message });
    } finally {
      setLoading(false);
    }
  }, [config, tokenSet, clearTokenSet, options]);

  return { logout, loading, error };
}

// ─── useOidcRefresh ───────────────────────────────────────────────────────────

/**
 * Returns a `refresh()` function to silently renew the access token
 * using the stored refresh token.
 *
 * Call this proactively before the access token expires, or reactively
 * when an API call returns 401.
 *
 * @example
 * const { refresh, loading, error } = useOidcRefresh();
 */
export function useOidcRefresh(): UseOidcRefreshReturn {
  const { config, tokenSet, saveTokenSet } = useOidcNativeContext();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!tokenSet?.refreshToken) {
      setError('No refresh token available. User must log in again.');
      return;
    }

    // Skip if token is still valid with > 30 s buffer
    if (!isTokenExpired(tokenSet, 30)) return;

    setLoading(true);
    setError(null);

    try {
      const { refresh: rnRefresh } = getAppAuth();

      const result = await rnRefresh(
        {
          issuer: config.issuer,
          clientId: config.clientId,
          redirectUrl: config.redirectUrl,
          scopes: config.scopes,
        },
        { refreshToken: tokenSet.refreshToken }
      );

      await saveTokenSet({
        ...tokenSet,
        accessToken: result.accessToken,
        idToken: result.idToken ?? tokenSet.idToken,
        accessTokenExpirationDate: result.accessTokenExpirationDate,
        // react-native-app-auth may or may not return a new refresh token
        refreshToken: result.refreshToken ?? tokenSet.refreshToken,
      });
    } catch (err: any) {
      setError(err?.message ?? 'Token refresh failed.');
    } finally {
      setLoading(false);
    }
  }, [config, tokenSet, saveTokenSet]);

  return { refresh, loading, error };
}
