import { useEffect } from 'react';
import { useOidcAuth } from './hooks';

export interface UseOidcProtectedRouteOptions {
  /**
   * The segment name of your authentication group (e.g. '(auth)').
   * If the user is inside this group while authenticated, they will be redirected to `homeRoute`.
   */
  authGroup?: string;
  /**
   * The route to redirect unauthenticated users to. Defaults to `'/login'`.
   */
  loginRoute?: string;
  /**
   * The route to redirect authenticated users to if they try to access the auth group. Defaults to `'/'`.
   */
  homeRoute?: string;
}

/**
 * An Expo Router integration hook that automatically redirects users based on their OIDC authentication status.
 *
 * It must be called inside your root `_layout.tsx` (inside the `OidcNativeProvider`).
 *
 * @example
 * ```tsx
 * export default function RootLayout() {
 *   return (
 *     <OidcNativeProvider config={...}>
 *       <RootNavigator />
 *     </OidcNativeProvider>
 *   );
 * }
 * 
 * function RootNavigator() {
 *   useOidcProtectedRoute({ loginRoute: '/login', homeRoute: '/' });
 *   return <Slot />;
 * }
 * ```
 */
export function useOidcProtectedRoute(options: UseOidcProtectedRouteOptions = {}) {
  const { authGroup = '(auth)', loginRoute = '/login', homeRoute = '/' } = options;
  const { isAuthenticated, loading } = useOidcAuth();

  let useRouter: any;
  let useSegments: any;

  try {
    const expoRouter = require('expo-router');
    useRouter = expoRouter.useRouter;
    useSegments = expoRouter.useSegments;
  } catch {
    throw new Error(
      '[dinocollab-oidc-auth-native] useOidcProtectedRoute requires expo-router to be installed.'
    );
  }

  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    if (loading) return;

    // Check if current route is the login route or inside the auth group
    const currentPath = segments.join('/');
    const isLoginRoute = currentPath === loginRoute.replace(/^\//, '') || segments[0] === authGroup;

    if (!isAuthenticated && !isLoginRoute) {
      // Redirect to the sign-in page if not authenticated
      router.replace(loginRoute as any);
    } else if (isAuthenticated && isLoginRoute) {
      // Redirect away from the sign-in page if authenticated
      router.replace(homeRoute as any);
    }
  }, [isAuthenticated, loading, segments, authGroup, loginRoute, homeRoute, router]);
}
