import React, { createContext, useContext, useEffect, useState } from 'react';
import { UserManager, UserManagerSettings } from 'oidc-client-ts';
import { authService } from 'dinocollab-oidc-auth';

export interface OidcConfigProps {
  userManager?: UserManager;
  settings?: UserManagerSettings;
  clientId?: string;
  configUrl?: string;
  children: React.ReactNode;
}

export const OidcConfigContext = createContext<boolean>(false);

/**
 * Provider to configure OIDC parameters programmatically without relying on global window.env variables.
 * You can pass either a pre-configured UserManager instance or UserManagerSettings.
 * You can also fetch settings from a remote URL using configUrl or clientId.
 */
export const OidcConfigProvider: React.FC<OidcConfigProps> = ({
  userManager,
  settings,
  clientId,
  configUrl,
  children
}) => {
  const [initialized, setInitialized] = useState(() => {
    if (userManager) {
      authService.userManager = userManager;
      return true;
    }
    // Only initialize synchronously if we don't need to fetch remote config
    if (settings && !configUrl && !clientId) {
      authService.userManager = new UserManager(settings);
      return true;
    }
    return false;
  });

  useEffect(() => {
    if (userManager) {
      authService.userManager = userManager;
      setInitialized(true);
      return;
    }

    const initFromSettings = (finalSettings: UserManagerSettings) => {
      authService.userManager = new UserManager(finalSettings);
      setInitialized(true);
    };

    if (configUrl || clientId) {
      const targetClientId = clientId || settings?.client_id;
      const url = configUrl || (targetClientId ? `/spa-config/${targetClientId}` : undefined);
      
      if (url) {
        fetch(url)
          .then(res => {
            if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
            return res.json();
          })
          .then(data => {
            initFromSettings({ ...data, ...settings } as UserManagerSettings);
          })
          .catch(err => {
            console.error('Failed to fetch OIDC config:', err);
            // Fallback to local settings if fetch fails, but only if they are valid
            if (settings && settings.client_id && settings.authority) {
              initFromSettings(settings);
            }
          });
      } else if (settings) {
        initFromSettings(settings);
      }
    } else if (settings) {
      initFromSettings(settings);
    }
  }, [userManager, settings, clientId, configUrl]);

  return (
    <OidcConfigContext.Provider value={initialized}>
      {initialized ? children : null}
    </OidcConfigContext.Provider>
  );
};

export const useOidcConfig = () => useContext(OidcConfigContext);
