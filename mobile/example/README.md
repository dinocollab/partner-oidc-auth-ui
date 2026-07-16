# OIDC Auth Native — Expo Example

Ứng dụng Expo độc lập để test package `dinocollab-oidc-auth-native`.

---

## Cấu trúc

```
example/
├── App.tsx                   ← Root app + routing đơn giản
├── app.json                  ← Expo config (scheme: oidcexample)
├── babel.config.js
├── package.json
├── tsconfig.json
└── src/
    ├── config.ts             ← ⚡ Sửa OIDC_ISSUER, OIDC_CLIENT_ID tại đây
    ├── theme.ts              ← Design tokens
    └── screens/
        ├── SplashScreen.tsx  ← Hiển thị khi đang khôi phục session
        ├── LoginScreen.tsx   ← Màn hình đăng nhập
        ├── HomeScreen.tsx    ← Hiển thị user info, claims, refresh token
        └── AdminScreen.tsx   ← Protected screen (yêu cầu role admin/superadmin)
```

---

## Cài đặt nhanh

```bash
cd mobile/example
npm install
```

---

## Cách chạy

### Chế độ DEMO (không cần auth server thật)

Mở `src/config.ts` và đổi:

```ts
export const DEMO_MODE = true;
```

Sau đó:

```bash
npx expo start
```

Bấm `i` (iOS Simulator) hoặc `a` (Android Emulator). App sẽ chạy với user giả mà không cần OIDC server.

---

### Chế độ thật (Development Build)

**Bước 1 — Cấu hình OIDC**

Mở `src/config.ts`:
```ts
export const OIDC_CONFIG = {
  issuer: 'https://your-auth-server.com',   // ← auth server của bạn
  clientId: 'your-native-client-id',         // ← client ID đã đăng ký
  redirectUrl: 'oidcexample://authentication/login-callback',
  ...
};
export const DEMO_MODE = false;
```

**Bước 2 — Đăng ký Redirect URI trên auth server**

Thêm URI sau vào danh sách allowed redirect URIs của client:
```
oidcexample://authentication/login-callback
```

**Bước 3 — Build Development Client**

```bash
# iOS
npx expo run:ios

# Android
npx expo run:android
```

> `react-native-app-auth` cần native build — không chạy được trong Expo Go.

---

## Tính năng được test

| Màn hình | Hook được dùng | Test case |
|---|---|---|
| `SplashScreen` | — | Khôi phục token từ SecureStore khi app mở lại |
| `LoginScreen` | `useOidcLogin` | Auth Code + PKCE flow, hiển thị lỗi |
| `HomeScreen` | `useOidcAuth`, `useOidcLogout`, `useOidcRefresh` | Đọc claims, refresh token, logout |
| `AdminScreen` | `useOidcAuth` | Role-based access: chỉ admin/superadmin mới vào được |

---

## Storage adapter

App dùng **`expo-secure-store`** thay vì default `EncryptedStorageAdapter`:

```ts
// App.tsx
const expoSecureStorageAdapter: OidcStorageAdapter = {
  getItem: (key) => SecureStore.getItemAsync(key),
  setItem: (key, value) => SecureStore.setItemAsync(key, value),
  removeItem: (key) => SecureStore.deleteItemAsync(key),
};

<OidcNativeProvider config={OIDC_CONFIG} storage={expoSecureStorageAdapter}>
  ...
</OidcNativeProvider>
```

iOS: Keychain Services · Android: Keystore-backed EncryptedFile

---

## Đổi scheme

Nếu muốn dùng scheme khác (VD: `myapp`):

1. `app.json` → đổi `"scheme": "myapp"`
2. `src/config.ts` → đổi `redirectUrl: 'myapp://...'`
3. Đăng ký URI mới trên auth server
4. Rebuild: `npx expo run:ios` / `npx expo run:android`
