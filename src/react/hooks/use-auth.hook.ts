import { useContext } from 'react';
import { AuthContextState, OidcAuthContext } from '../context/auth.context';
import { IStateRequest, OidcFlowAccessory } from '../../services/auth.service';

export interface UseAuthReturn extends AuthContextState {
  signIn: (state?: IStateRequest) => Promise<void>;
  signOut: (state?: IStateRequest) => Promise<void>;
}

export const useAuth = (): UseAuthReturn => {
  const context = useContext(OidcAuthContext);

  if (context === undefined) {
    throw new Error('useAuth must be used within an OidcAuthProvider');
  }

  const signIn = async (state?: IStateRequest) => {
    if (OidcFlowAccessory.handler) {
      await OidcFlowAccessory.handler.signIn(state);
    } else {
      console.warn('OidcFlowService handler is not initialized.');
    }
  };

  const signOut = async (state?: IStateRequest) => {
    if (OidcFlowAccessory.handler) {
      await OidcFlowAccessory.handler.signOut(state);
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
