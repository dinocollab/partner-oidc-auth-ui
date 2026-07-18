import { useAuth } from './use-auth.hook';

export type RoleCondition = string | string[] | (string | string[])[];

export const useCan = (requiredRoles: RoleCondition, matchAll: boolean = false): boolean => {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading || !isAuthenticated || !user) {
    return false;
  }

  // Ensure requiredRoles is an array for consistent processing
  const conditions = Array.isArray(requiredRoles) ? requiredRoles : [requiredRoles];
  if (conditions.length === 0) {
    return true; // No roles required
  }

  // Retrieve roles from user profile. Depending on identity server, it might be 'role' or 'roles'.
  // The user specified 'user.profile.role'
  const userRolesRaw = user.profile.role;
  let userRoles: string[] = [];
  
  if (Array.isArray(userRolesRaw)) {
    userRoles = userRolesRaw as string[];
  } else if (typeof userRolesRaw === 'string') {
    userRoles = [userRolesRaw];
  }

  // Evaluate conditions based on complex AND/OR logic
  // If requiredRoles is e.g. [['admin', 'editor'], ['finance']]
  // It means (admin OR editor) AND (finance) if we assume the outer array is AND.
  // Wait, the hook also has `matchAll`. 
  // Let's implement the standard: 
  // If `requiredRoles` contains arrays of arrays, we process it as:
  // outer array = AND, inner arrays = OR.
  // If `matchAll` is true for a flat array, we still support it for backward compatibility.
  
  if (conditions.some(cond => Array.isArray(cond))) {
    // Complex case: (A OR B) AND (C OR D)
    // conditions = [['admin', 'editor'], 'finance', ['hr']]
    return conditions.every((condition) => {
      if (Array.isArray(condition)) {
        // Inner condition is OR (User must have at least ONE of these roles)
        return condition.some((role) => userRoles.includes(role));
      } else {
        // Single role, must have it
        return userRoles.includes(condition);
      }
    });
  }

  // Simple case: Flat array
  const flatRoles = conditions as string[];
  if (matchAll) {
    // User must have ALL required roles
    return flatRoles.every((role) => userRoles.includes(role));
  } else {
    // User must have AT LEAST ONE of the required roles
    return flatRoles.some((role) => userRoles.includes(role));
  }
};
