import React, { useEffect, ReactNode } from 'react';
import { useAuth } from '../hooks/use-auth.hook';
import { useCan, RoleCondition } from '../hooks/use-can.hook';
import { OidcFlowAccessory } from '../../services/auth.service';

export interface AuthGuardProps {
  children: ReactNode;
  permissions?: RoleCondition;
  matchAllPermissions?: boolean;
  loadingFallback?: ReactNode;
  accessDeniedFallback?: ReactNode;
}

export const AuthGuard: React.FC<AuthGuardProps> = ({
  children,
  permissions,
  matchAllPermissions = false,
  loadingFallback = <div>Loading...</div>,
  accessDeniedFallback = (
    <div style={{ color: 'red', padding: '20px', fontFamily: 'sans-serif' }}>
      <h3>Access Denied</h3>
      <p>You do not have permission to view this page.</p>
    </div>
  ),
}) => {
  const { isAuthenticated, isLoading } = useAuth();
  
  // Always call hooks unconditionally
  const hasPermission = useCan(permissions || [], matchAllPermissions);

  useEffect(() => {
    // If we've finished loading and the user is NOT authenticated, auto-redirect to login
    if (!isLoading && !isAuthenticated) {
      if (OidcFlowAccessory.handler) {
        OidcFlowAccessory.handler.signIn();
      } else {
        console.warn('OidcFlowService handler is not initialized.');
      }
    }
  }, [isLoading, isAuthenticated]);

  if (isLoading) {
    return <>{loadingFallback}</>;
  }

  if (!isAuthenticated) {
    // Return null or loading while waiting for the redirect to happen
    return null; 
  }

  // If permissions are specified and user doesn't have them
  if (permissions && !hasPermission) {
    return <>{accessDeniedFallback}</>;
  }

  // Authenticated and Authorized
  return <>{children}</>;
};
