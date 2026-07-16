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

// ─── Lazy-require expo-auth-session ──────────────────────────────────────────
// We import at call-site so the bundle doesn't hard-fail if the peer dep
// is missing (e.g. when running unit tests or bare react-native without expo-auth-session).

function getAuthSession() {
  try {
    return require('expo-auth-session');
  } catch {
    throw new Error(
      '[dinocollab-oidc-auth-native] expo-auth-session is required.\n' +
      'Install it with: npx expo install expo-auth-session expo-crypto'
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
 * the OIDC Authorization Code + PKCE flow via expo-auth-session.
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
      const { fetchDiscoveryAsync, AuthRequest, exchangeCodeAsync, makeRedirectUri } = getAuthSession();

      const discovery = await fetchDiscoveryAsync(config.issuer);

      // ensure we generate the correct URL for Expo Go, Web, and standalone apps
      const resolvedRedirectUri = config.redirectUrl
        ? makeRedirectUri({ native: config.redirectUrl })
        : makeRedirectUri();

      const request = new AuthRequest({
        clientId: config.clientId,
        redirectUri: resolvedRedirectUri,
        scopes: config.scopes,
        extraParams: config.additionalParameters,
        usePKCE: true,
      });

      const result = await request.promptAsync(discovery);

      if (result.type === 'success') {
        const tokenResult = await exchangeCodeAsync({
          clientId: config.clientId,
          code: result.params.code,
          redirectUri: resolvedRedirectUri,
          extraParams: request.codeVerifier ? { code_verifier: request.codeVerifier } : undefined,
        }, discovery);

        await saveTokenSet({
          accessToken: tokenResult.accessToken,
          refreshToken: tokenResult.refreshToken,
          idToken: tokenResult.idToken,
          accessTokenExpirationDate: tokenResult.expiresIn ? new Date(Date.now() + tokenResult.expiresIn * 1000).toISOString() : undefined,
          tokenType: tokenResult.tokenType,
          scopes: tokenResult.scope?.split(' ') ?? config.scopes,
        });
      } else if (result.type === 'error' || result.type === 'dismiss') {
         throw new Error(result.error?.message ?? 'Authentication was dismissed or failed.');
      }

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
          const { revokeAsync, fetchDiscoveryAsync } = getAuthSession();
          const discovery = await fetchDiscoveryAsync(config.issuer);
          await revokeAsync(
            {
              clientId: config.clientId,
              token: tokenSet.accessToken,
            },
            discovery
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
      const { refreshAsync, fetchDiscoveryAsync } = getAuthSession();
      const discovery = await fetchDiscoveryAsync(config.issuer);

      const result = await refreshAsync(
        {
          clientId: config.clientId,
          refreshToken: tokenSet.refreshToken,
          scopes: config.scopes,
        },
        discovery
      );

      await saveTokenSet({
        ...tokenSet,
        accessToken: result.accessToken,
        idToken: result.idToken ?? tokenSet.idToken,
        accessTokenExpirationDate: result.expiresIn ? new Date(Date.now() + result.expiresIn * 1000).toISOString() : undefined,
        // expo-auth-session may or may not return a new refresh token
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
