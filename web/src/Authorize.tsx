import React, { useEffect } from 'react'
import { ApplicationPaths, QueryParameterNames } from 'dinocollab-oidc-auth'
import { useOidcAuth } from './hooks'

export interface AuthorizeProps {
  path?: string | string[]
  roles?: string[][]
  fallback?: React.ReactNode
  redirectUrl?: string
  onRedirect?: (url: string) => void
  children: React.ReactNode
}

interface AuthorizeState {
  ready: boolean
  authenticated: boolean
  roles: string[]
}

export interface IAuthorizeContext {
  state: AuthorizeState
}

export const AuthorizeContext = React.createContext<IAuthorizeContext>({} as any)

export const Authorize: React.FC<AuthorizeProps> = ({
  path,
  roles,
  fallback = <div></div>,
  redirectUrl,
  onRedirect,
  children
}) => {
  const { isAuthenticated, roles: userRoles, loading } = useOidcAuth();

  // Handle redirect if not authenticated
  useEffect(() => {
    if (loading || isAuthenticated) return;

    const resolvedPath = path
      ? (Array.isArray(path) ? path[0] : path)
      : window.location.pathname + window.location.search + window.location.hash;

    const link = document.createElement('a');
    link.href = resolvedPath;
    const returnUrl = `${ApplicationPaths.Origin()}${link.pathname}${link.search}${link.hash}`;
    const finalRedirectUrl = redirectUrl || `${ApplicationPaths.Login}?${QueryParameterNames.ReturnUrl}=${encodeURIComponent(returnUrl)}`;

    if (onRedirect) {
      onRedirect(finalRedirectUrl);
    } else {
      window.location.replace(finalRedirectUrl);
    }
  }, [loading, isAuthenticated, path, redirectUrl, onRedirect]);

  // Handle redirect if access denied (missing roles)
  useEffect(() => {
    if (loading || !isAuthenticated) return;

    const hasRequiredRoles = !roles || roles.every(requiredGroup =>
      requiredGroup.some(reqRole =>
        userRoles.some(userRole => userRole.toLowerCase() === reqRole.toLowerCase())
      )
    );

    if (!hasRequiredRoles) {
      const accessDeniedUrl = `${ApplicationPaths.Origin('')}${ApplicationPaths.IdentityAccessDenied || '/Authentication/AccessDenied'}`;
      if (onRedirect) {
        onRedirect(accessDeniedUrl);
      } else {
        window.location.replace(accessDeniedUrl);
      }
    }
  }, [loading, isAuthenticated, roles, userRoles, onRedirect]);

  if (loading) {
    return <>{fallback}</>;
  }

  const hasRequiredRoles = !roles || roles.every(requiredGroup =>
    requiredGroup.some(reqRole =>
      userRoles.some(userRole => userRole.toLowerCase() === reqRole.toLowerCase())
    )
  );

  if (!isAuthenticated || !hasRequiredRoles) {
    return null;
  }

  const contextValue: IAuthorizeContext = {
    state: {
      ready: !loading,
      authenticated: isAuthenticated,
      roles: userRoles
    }
  }

  return (
    <AuthorizeContext.Provider value={contextValue}>
      {children}
    </AuthorizeContext.Provider>
  )
}

// Deprecated alias for backward compatibility
/** @deprecated Use Authorize instead */
export const AuthorizeRoute = Authorize;
export const AuthorizeRouteContext = AuthorizeContext;
