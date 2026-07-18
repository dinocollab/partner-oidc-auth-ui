import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User } from 'oidc-client-ts';
import { OidcFlowAccessory } from '../../services/auth.service';

export interface AuthContextState {
  isAuthenticated: boolean;
  user: User | null;
  isLoading: boolean;
}

const initialState: AuthContextState = {
  isAuthenticated: false,
  user: null,
  isLoading: true,
};

export const OidcAuthContext = createContext<AuthContextState>(initialState);

export interface OidcAuthProviderProps {
  children: ReactNode;
  fallback?: ReactNode; // Optional UI to show while initially loading the user state
}

export const OidcAuthProvider: React.FC<OidcAuthProviderProps> = ({ children, fallback = null }) => {
  const [state, setState] = useState<AuthContextState>(initialState);

  useEffect(() => {
    // If the handler is not initialized, we can't subscribe
    if (!OidcFlowAccessory.handler) {
      console.warn("OidcAuthProvider: OidcFlowAccessory.handler is not initialized. Make sure to call InitialAuthentication() before rendering the app.");
      setState(prev => ({ ...prev, isLoading: false }));
      return;
    }

    const unsubscribe = OidcFlowAccessory.handler.onAuthStateChanged((user) => {
      setState({
        isAuthenticated: !!user && !user.expired,
        user,
        isLoading: false,
      });
    });

    return () => {
      unsubscribe();
    };
  }, []);

  if (state.isLoading && fallback) {
    return <>{fallback}</>;
  }

  return (
    <OidcAuthContext.Provider value={state}>
      {children}
    </OidcAuthContext.Provider>
  );
};
