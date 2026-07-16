import React, { createContext, useContext, useEffect, useState } from 'react';
import { UserManager, UserManagerSettings } from 'oidc-client-ts';
import { authService } from 'dinocollab-oidc-auth';

export interface OidcConfigProps {
  userManager?: UserManager;
  settings?: UserManagerSettings;
  children: React.ReactNode;
}

export const OidcConfigContext = createContext<boolean>(false);

/**
 * Provider to configure OIDC parameters programmatically without relying on global window.env variables.
 * You can pass either a pre-configured UserManager instance or UserManagerSettings.
 */
export const OidcConfigProvider: React.FC<OidcConfigProps> = ({
  userManager,
  settings,
  children
}) => {
  const [initialized, setInitialized] = useState(() => {
    if (userManager) {
      authService.userManager = userManager;
      return true;
    }
    if (settings) {
      authService.userManager = new UserManager(settings);
      return true;
    }
    return false;
  });

  useEffect(() => {
    if (userManager) {
      authService.userManager = userManager;
      setInitialized(true);
    } else if (settings) {
      authService.userManager = new UserManager(settings);
      setInitialized(true);
    }
  }, [userManager, settings]);

  return (
    <OidcConfigContext.Provider value={initialized}>
      {initialized ? children : null}
    </OidcConfigContext.Provider>
  );
};

export const useOidcConfig = () => useContext(OidcConfigContext);
