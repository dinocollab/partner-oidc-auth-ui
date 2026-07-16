/**
 * OidcNativeProvider
 *
 * Wraps the application with OIDC configuration and a shared token store.
 * Must be rendered above any component that calls useOidcAuth / useOidcLogin / useOidcLogout.
 *
 * Usage:
 *   <OidcNativeProvider config={oidcConfig}>
 *     <App />
 *   </OidcNativeProvider>
 */

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';

import type {
  OidcNativeConfig,
  OidcNativeProviderProps,
  OidcStorageAdapter,
  OidcUserState,
  TokenSet,
} from './types';

import {
  AsyncStorageAdapter,
  EncryptedStorageAdapter,
  STORAGE_KEYS,
} from './storage';

import {
  decodeJwtPayload,
  deserializeTokenSet,
  extractRoles,
  isTokenExpired,
  serializeTokenSet,
} from './utils';
import { Platform } from 'react-native';

// ─── Context shape ────────────────────────────────────────────────────────────

export interface OidcNativeContextValue {
  config: OidcNativeConfig;
  storage: OidcStorageAdapter;
  authState: OidcUserState;
  tokenSet: TokenSet | null;
  /** Persist a new token set (called by useOidcLogin after a successful flow). */
  saveTokenSet: (tokens: TokenSet) => Promise<void>;
  /** Clear persisted tokens (called by useOidcLogout). */
  clearTokenSet: () => Promise<void>;
}

export const OidcNativeContext = createContext<OidcNativeContextValue | null>(null);

// ─── Provider ─────────────────────────────────────────────────────────────────
const getStorageAdapter = (storage?: OidcStorageAdapter): OidcStorageAdapter => {
  if (storage) return storage;
  if (Platform.OS === 'web') {
    return new AsyncStorageAdapter();
  }
  return new EncryptedStorageAdapter();
};
export const OidcNativeProvider: React.FC<OidcNativeProviderProps> = ({
  config,
  storage: storageProp,
  children,
}) => {
  // Lazily instantiate the default storage adapter so it only resolves
  // @react-native-async-storage/async-storage when no custom adapter is supplied.
  const storage = useRef<OidcStorageAdapter>(
    storageProp ?? getStorageAdapter()
  ).current;

  const [tokenSet, setTokenSet] = useState<TokenSet | null>(null);
  const [authState, setAuthState] = useState<OidcUserState>({
    isAuthenticated: false,
    user: null,
    userName: undefined,
    avatar: undefined,
    roles: [],
    loading: true,
  });

  // Derive auth state from a token set
  const applyTokenSet = useCallback(
    (tokens: TokenSet | null) => {
      if (!tokens || isTokenExpired(tokens)) {
        setTokenSet(null);
        setAuthState({
          isAuthenticated: false,
          user: null,
          userName: undefined,
          avatar: undefined,
          roles: [],
          loading: false,
        });
        return;
      }

      const claims = tokens.idToken
        ? decodeJwtPayload(tokens.idToken)
        : {};

      setTokenSet(tokens);
      setAuthState({
        isAuthenticated: true,
        user: claims,
        userName: claims.name ?? claims.preferred_username,
        avatar: claims.picture,
        roles: extractRoles(claims, config.rolesClaim),
        loading: false,
      });
    },
    [config.rolesClaim]
  );

  // On mount: restore tokens from storage
  useEffect(() => {
    let cancelled = false;

    const restore = async () => {
      try {
        const raw = await storage.getItem(STORAGE_KEYS.TOKEN_SET);
        if (!cancelled) applyTokenSet(deserializeTokenSet(raw));
      } catch {
        if (!cancelled) applyTokenSet(null);
      }
    };

    restore();
    return () => { cancelled = true; };
  }, [storage, applyTokenSet]);

  const saveTokenSet = useCallback(
    async (tokens: TokenSet) => {
      await storage.setItem(STORAGE_KEYS.TOKEN_SET, serializeTokenSet(tokens));
      applyTokenSet(tokens);
    },
    [storage, applyTokenSet]
  );

  const clearTokenSet = useCallback(async () => {
    await storage.removeItem(STORAGE_KEYS.TOKEN_SET);
    applyTokenSet(null);
  }, [storage, applyTokenSet]);

  return (
    <OidcNativeContext.Provider
      value={{ config, storage, authState, tokenSet, saveTokenSet, clearTokenSet }}
    >
      {children}
    </OidcNativeContext.Provider>
  );
};

// ─── Context accessor (internal) ──────────────────────────────────────────────

/** @internal */
export function useOidcNativeContext(): OidcNativeContextValue {
  const ctx = useContext(OidcNativeContext);
  if (!ctx) {
    throw new Error(
      '[dinocollab-oidc-auth-native] useOidcNativeContext must be used inside <OidcNativeProvider>.'
    );
  }
  return ctx;
}
