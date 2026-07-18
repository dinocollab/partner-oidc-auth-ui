import React, { ReactNode } from 'react';
import { useCan, RoleCondition } from '../hooks/use-can.hook';

export interface CanProps {
  children: ReactNode;
  requiredRole: RoleCondition;
  fallback?: ReactNode;
}

export const Can: React.FC<CanProps> = ({ children, requiredRole, fallback = null }) => {
  const hasPermission = useCan(requiredRole);

  if (hasPermission) {
    return <>{children}</>;
  }

  return <>{fallback}</>;
};
