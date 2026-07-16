/**
 * Shared TypeScript types for dinocollab-oidc-auth-native.
 * Mirror the web package's type surface so consumers can swap between
 * web and native with minimal code changes.
 */

// ─── Auth state ───────────────────────────────────────────────────────────────

export interface OidcUserState {
  /** Whether the user currently has a valid access token. */
  isAuthenticated: boolean;
  /** Decoded ID-token claims object. */
  user: Record<string, any> | null;
  /** Value of the `name` claim. */
  userName?: string;
  /** Value of the `picture` claim (avatar URL). */
  avatar?: string;
  /** Array of role strings extracted from the `role` / `roles` claim. */
  roles: string[];
  /** True while the initial token check is in progress. */
  loading: boolean;
}

// ─── Token storage ────────────────────────────────────────────────────────────

export interface TokenSet {
  accessToken: string;
  refreshToken?: string;
  idToken?: string;
  /** ISO-8601 expiry timestamp (from react-native-app-auth). */
  accessTokenExpirationDate?: string;
  /** Raw token type string, e.g. "Bearer". */
  tokenType?: string;
  scopes?: string[];
}

// ─── Storage adapter ──────────────────────────────────────────────────────────

/**
 * Plug-in interface for secure token storage.
 * Provide your own implementation (expo-secure-store, react-native-keychain, etc.)
 * or use the built-in adapters shipped with this package.
 */
export interface OidcStorageAdapter {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

// ─── Provider config ──────────────────────────────────────────────────────────

export interface OidcNativeConfig {
  /** OpenID Connect discovery URL (e.g. https://your-auth-server.com). */
  issuer: string;
  /** Client ID registered on the auth server. */
  clientId: string;
  /**
   * Deep-link redirect URL.
   * Format: `<scheme>://authentication/login-callback`
   * Register this in AndroidManifest.xml / Info.plist / app.json.
   */
  redirectUrl: string;
  /**
   * Post-logout redirect URL.
   * Format: `<scheme>://authentication/logged-out`
   */
  postLogoutRedirectUrl?: string;
  /** OAuth2 scopes, e.g. ['openid', 'profile', 'email']. */
  scopes: string[];
  /** Extra parameters forwarded to the authorization endpoint. */
  additionalParameters?: Record<string, string>;
  /**
   * Name of the claim that carries role(s).
   * Supports dot-notation for nested claims (e.g. "app_metadata.roles").
   * Defaults to "roles" then falls back to "role".
   */
  rolesClaim?: string;
}

export interface OidcNativeProviderProps {
  config: OidcNativeConfig;
  /** Custom storage adapter. Defaults to AsyncStorageAdapter when not provided. */
  storage?: OidcStorageAdapter;
  children: React.ReactNode;
}

// ─── Loading status ──────────────────────────────────────────────────────────

export interface LoadingAppState {
  IsOpen: boolean;
  message?: string;
}

export type ChangeStatusFn = (state: LoadingAppState) => void;

// ─── Hook options ─────────────────────────────────────────────────────────────

export interface UseOidcLoginOptions {
  onChangeStatus?: ChangeStatusFn;
}

export interface UseOidcLoginReturn {
  /** Call to open the native browser and start the OIDC flow. */
  login: () => Promise<void>;
  loading: boolean;
  error: string | null;
}

export interface UseOidcLogoutOptions {
  onChangeStatus?: ChangeStatusFn;
}

export interface UseOidcLogoutReturn {
  logout: () => Promise<void>;
  loading: boolean;
  error: string | null;
}

export interface UseOidcRefreshReturn {
  refresh: () => Promise<void>;
  loading: boolean;
  error: string | null;
}
