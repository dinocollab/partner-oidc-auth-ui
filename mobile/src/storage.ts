/**
 * Built-in storage adapters.
 *
 * Security tiers (best → worst):
 *   1. EncryptedStorageAdapter — iOS Keychain / Android EncryptedSharedPreferences  ← DEFAULT
 *   2. AsyncStorageAdapter     — plaintext AsyncStorage (DEV ONLY — NOT encrypted)
 *   3. InMemoryStorageAdapter  — in-process RAM, lost on restart (unit tests only)
 *
 * You can also supply your own OidcStorageAdapter to <OidcNativeProvider storage={...}>.
 */

import type { OidcStorageAdapter } from './types';

// ─── EncryptedStorageAdapter (DEFAULT — production-safe) ─────────────────────

/**
 * **Recommended default adapter** backed by `expo-secure-store`.
 *
 * Internally uses:
 *   - **iOS**     → Keychain Services
 *   - **Android** → EncryptedSharedPreferences (AES-256-GCM)
 *
 * Requires the peer dependency to be installed:
 * ```bash
 * npx expo install expo-secure-store
 * ```
 *
 * This is the adapter used by default when no `storage` prop is passed to
 * `<OidcNativeProvider>`.
 */
export class EncryptedStorageAdapter implements OidcStorageAdapter {
  private lib: any;

  constructor() {
    try {
      this.lib = require('expo-secure-store');
    } catch (error: any) {
      console.error(error);
      throw new Error(
        '[dinocollab-oidc-auth-native] EncryptedStorageAdapter requires ' +
        'expo-secure-store to be installed.\n\n' +
        'Install it:\n' +
        '  npx expo install expo-secure-store\n\n' +
        'Or pass a custom storage adapter to avoid this dependency:\n' +
        '  <OidcNativeProvider storage={yourAdapter} />'
      );
    }
  }

  async getItem(key: string): Promise<string | null> {
    try {
      return await this.lib.getItemAsync(key);
    } catch {
      return null;
    }
  }

  async setItem(key: string, value: string): Promise<void> {
    await this.lib.setItemAsync(key, value);
  }

  async removeItem(key: string): Promise<void> {
    try {
      await this.lib.deleteItemAsync(key);
    } catch {
      // Item may not exist — ignore
    }
  }
}

// ─── AsyncStorageAdapter (DEV ONLY — NOT encrypted) ──────────────────────────

/**
 * ⚠️ **NOT encrypted.** Tokens are stored as plaintext in the app's sandbox.
 *
 * Use this adapter **only** during development or for non-sensitive data.
 * For production builds, use `EncryptedStorageAdapter` (the default) or
 * supply a custom `OidcStorageAdapter` backed by a secure store.
 *
 * Requires:
 * ```bash
 * npm install @react-native-async-storage/async-storage
 * ```
 */
export class AsyncStorageAdapter implements OidcStorageAdapter {
  private lib: any;

  constructor() {
    if (__DEV__) {
      console.warn(
        '[dinocollab-oidc-auth-native] AsyncStorageAdapter is NOT encrypted.\n' +
        'Auth tokens will be stored as plaintext. ' +
        'Use EncryptedStorageAdapter (the default) in production.'
      );
    }

    try {
      this.lib = require('@react-native-async-storage/async-storage').default;
    } catch {
      throw new Error(
        '[dinocollab-oidc-auth-native] AsyncStorageAdapter requires ' +
        '@react-native-async-storage/async-storage to be installed.\n' +
        'Run: npm install @react-native-async-storage/async-storage'
      );
    }
  }

  async getItem(key: string): Promise<string | null> {
    return this.lib.getItem(key);
  }

  async setItem(key: string, value: string): Promise<void> {
    return this.lib.setItem(key, value);
  }

  async removeItem(key: string): Promise<void> {
    return this.lib.removeItem(key);
  }
}

// ─── InMemoryStorageAdapter (unit tests only) ─────────────────────────────────

/**
 * In-process memory store — **lost on app restart**.
 *
 * Use only in unit tests or Storybook. Never use in production.
 */
export class InMemoryStorageAdapter implements OidcStorageAdapter {
  private store = new Map<string, string>();

  async getItem(key: string): Promise<string | null> {
    return this.store.get(key) ?? null;
  }

  async setItem(key: string, value: string): Promise<void> {
    this.store.set(key, value);
  }

  async removeItem(key: string): Promise<void> {
    this.store.delete(key);
  }
}

// ─── Storage keys ─────────────────────────────────────────────────────────────

export const STORAGE_KEYS = {
  TOKEN_SET: 'dinocollab_oidc_token_set',
} as const;

