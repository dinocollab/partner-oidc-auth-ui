/**
 * Public API surface for dinocollab-oidc-auth-native.
 */

// Provider
export { OidcNativeProvider, OidcNativeContext } from './OidcNativeProvider';
export type { OidcNativeContextValue } from './OidcNativeProvider';

// Hooks
export {
  useOidcAuth,
  useOidcLogin,
  useOidcLogout,
  useOidcRefresh,
} from './hooks';

export { useOidcProtectedRoute } from './router';

// Storage adapters (for custom configurations)
export {
  EncryptedStorageAdapter,
  AsyncStorageAdapter,
  InMemoryStorageAdapter,
  STORAGE_KEYS,
} from './storage';

// All types
export type {
  OidcUserState,
  OidcNativeConfig,
  OidcNativeProviderProps,
  OidcStorageAdapter,
  TokenSet,
  LoadingAppState,
  ChangeStatusFn,
  UseOidcLoginOptions,
  UseOidcLoginReturn,
  UseOidcLogoutOptions,
  UseOidcLogoutReturn,
  UseOidcRefreshReturn,
} from './types';

export type { UseOidcProtectedRouteOptions } from './router';
