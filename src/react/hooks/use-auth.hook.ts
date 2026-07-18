import { useContext } from 'react';
import { AuthContextState, OidcAuthContext } from '../context/auth.context';
import { OidcFlowAccessory } from '../../services/auth.service';

export interface UseAuthReturn extends AuthContextState {
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
}

export const useAuth = (): UseAuthReturn => {
  const context = useContext(OidcAuthContext);
  
  if (context === undefined) {
    throw new Error('useAuth must be used within an OidcAuthProvider');
  }

  const signIn = async () => {
    if (OidcFlowAccessory.handler) {
      await OidcFlowAccessory.handler.signIn();
    } else {
      console.warn('OidcFlowService handler is not initialized.');
    }
  };

  const signOut = async () => {
    if (OidcFlowAccessory.handler) {
      await OidcFlowAccessory.handler.signOut();
    } else {
      console.warn('OidcFlowService handler is not initialized.');
    }
  };

  return {
    ...context,
    signIn,
    signOut,
  };
};
