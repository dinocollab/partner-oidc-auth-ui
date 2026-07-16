import { useState, useEffect } from 'react';
import {
  authService,
  AuthenticationResultStatus,
  LoginActions,
  LogoutActions,
  QueryParameterNames,
  ApplicationPaths
} from 'dinocollab-oidc-auth';

export interface OidcUserState {
  isAuthenticated: boolean;
  user: any;
  userName?: string;
  avatar?: string;
  roles: string[];
  loading: boolean;
}

export function useOidcAuth(): OidcUserState {
  const [state, setState] = useState<OidcUserState>({
    isAuthenticated: false,
    user: null,
    userName: undefined,
    avatar: undefined,
    roles: [],
    loading: true,
  });

  useEffect(() => {
    let isMounted = true;

    const populateState = async () => {
      try {
        const [isAuthenticated, user, roles] = await Promise.all([
          authService.isAuthenticated(),
          authService.getUser(),
          authService.getRoles(),
        ]);
        if (isMounted) {
          setState({
            isAuthenticated,
            user,
            userName: user?.name,
            avatar: user?.picture,
            roles: roles ?? [],
            loading: false,
          });
        }
      } catch (err) {
        if (isMounted) {
          setState(prev => ({ ...prev, loading: false }));
        }
      }
    };

    const subscription = authService.subscribe(populateState);
    populateState();

    return () => {
      isMounted = false;
      authService.unsubscribe(subscription);
    };
  }, []);

  return state;
}

export interface UseOidcLoginOptions {
  action: string;
  onChangeStatus?: (status: { IsOpen: boolean; message?: string }) => void;
}

export function useOidcLogin({ action, onChangeStatus }: UseOidcLoginOptions) {
  const [message, setMessage] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const navigateToReturnUrl = (url: string) => {
      window.location.replace(url);
    };

    const getReturnUrl = (state?: any) => {
      const params = new URLSearchParams(window.location.search);
      const fromQuery = params.get(QueryParameterNames.ReturnUrl);
      if (fromQuery && !fromQuery.startsWith(`${ApplicationPaths.Origin()}/`)) {
        throw new Error('Invalid return url. The return url needs to have the same origin as the current page.');
      }
      return (state && state.returnUrl) || fromQuery || `${ApplicationPaths.Origin()}/`;
    };

    const login = async (returnUrl: string) => {
      setLoading(true);
      if (onChangeStatus) {
        onChangeStatus({
          IsOpen: true,
          message: 'Processing login',
        });
      }

      try {
        const state = { returnUrl };
        const result = await authService.signIn(state);
        if (!isMounted) return;

        switch (result.status) {
          case AuthenticationResultStatus.Redirect:
            break;
          case AuthenticationResultStatus.Success:
            navigateToReturnUrl(returnUrl);
            break;
          case AuthenticationResultStatus.Fail:
            setMessage(result.message);
            setLoading(false);
            if (onChangeStatus) onChangeStatus({ IsOpen: false });
            break;
          default:
            throw new Error(`Invalid status result ${result.status}.`);
        }
      } catch (err: any) {
        if (isMounted) {
          setMessage(err.message || 'Login failed');
          setLoading(false);
          if (onChangeStatus) onChangeStatus({ IsOpen: false });
        }
      }
    };

    const processLoginCallback = async () => {
      setLoading(true);
      if (onChangeStatus) {
        onChangeStatus({
          IsOpen: true,
          message: 'Processing login callback',
        });
      }

      try {
        const url = window.location.href;
        const result = await authService.completeSignIn(url);
        if (!isMounted) return;

        switch (result.status) {
          case AuthenticationResultStatus.Redirect:
            throw new Error('Should not redirect.');
          case AuthenticationResultStatus.Success:
            navigateToReturnUrl(getReturnUrl(result.state));
            break;
          case AuthenticationResultStatus.Fail:
            setMessage(result.message);
            setLoading(false);
            if (onChangeStatus) onChangeStatus({ IsOpen: false });
            break;
          default:
            throw new Error(`Invalid authentication result status '${result.status}'.`);
        }
      } catch (err: any) {
        if (isMounted) {
          setMessage(err.message || 'Callback processing failed');
          setLoading(false);
          if (onChangeStatus) onChangeStatus({ IsOpen: false });
        }
      }
    };

    const redirectToApiAuthorizationPath = (apiAuthorizationPath: string) => {
      const redirectUrl = `${ApplicationPaths.Origin('')}/${apiAuthorizationPath}`;
      window.location.replace(redirectUrl);
    };

    switch (action) {
      case LoginActions.Login:
        login(getReturnUrl());
        break;
      case LoginActions.LoginCallback:
        processLoginCallback();
        break;
      case LoginActions.LoginFailed:
        const params = new URLSearchParams(window.location.search);
        const error = params.get(QueryParameterNames.Message) ?? undefined;
        setMessage(error);
        break;
      case LoginActions.Profile:
        redirectToApiAuthorizationPath(ApplicationPaths.IdentityManagePath);
        break;
      case LoginActions.AccessDenied:
        window.location.replace(`${ApplicationPaths.Origin('')}${ApplicationPaths.IdentityAccessDenied}`);
        break;
      case LoginActions.Register:
        redirectToApiAuthorizationPath(
          `${ApplicationPaths.IdentityRegisterPath}?${QueryParameterNames.ReturnUrl}=${encodeURI(ApplicationPaths.Login)}`
        );
        break;
      default:
        break;
    }

    return () => {
      isMounted = false;
    };
  }, [action, onChangeStatus]);

  return { message, loading };
}

export interface UseOidcLogoutOptions {
  action: string;
  onChangeStatus?: (status: { IsOpen: boolean; message?: string }) => void;
}

export function useOidcLogout({ action, onChangeStatus }: UseOidcLogoutOptions) {
  const [message, setMessage] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const navigateToReturnUrl = (url: string) => {
      window.location.replace(url);
    };

    const getReturnUrl = (state?: any) => {
      const params = new URLSearchParams(window.location.search);
      const fromQuery = params.get(QueryParameterNames.ReturnUrl);
      if (fromQuery && !fromQuery.startsWith(`${ApplicationPaths.Origin()}/`)) {
        throw new Error('Invalid return url. The return url needs to have the same origin as the current page.');
      }
      return (
        (state && state.returnUrl) ||
        fromQuery ||
        `${ApplicationPaths.Origin()}${process.env.PUBLIC_URL || ''}${ApplicationPaths.LoggedOut}`
      );
    };

    const logout = async (returnUrl: string) => {
      setLoading(true);
      if (onChangeStatus) {
        onChangeStatus({
          IsOpen: true,
          message: 'Processing logout',
        });
      }

      try {
        const isAuth = await authService.isAuthenticated();
        if (!isMounted) return;

        if (isAuth) {
          const result = await authService.signOut({ returnUrl });
          if (!isMounted) return;

          switch (result.status) {
            case AuthenticationResultStatus.Redirect:
              break;
            case AuthenticationResultStatus.Success:
              navigateToReturnUrl(returnUrl);
              break;
            case AuthenticationResultStatus.Fail:
              setMessage(result.message);
              setLoading(false);
              if (onChangeStatus) onChangeStatus({ IsOpen: false });
              break;
            default:
              throw new Error('Invalid authentication result status.');
          }
        } else {
          navigateToReturnUrl(ApplicationPaths.Origin());
        }
      } catch (err: any) {
        if (isMounted) {
          setMessage(err.message || 'Logout failed');
          setLoading(false);
          if (onChangeStatus) onChangeStatus({ IsOpen: false });
        }
      }
    };

    const processLogoutCallback = async () => {
      setLoading(true);
      if (onChangeStatus) {
        onChangeStatus({
          IsOpen: true,
          message: 'Processing logout callback',
        });
      }

      try {
        const url = window.location.href;
        const result = await authService.completeSignOut(url);
        if (!isMounted) return;

        switch (result.status) {
          case AuthenticationResultStatus.Redirect:
            throw new Error('Should not redirect.');
          case AuthenticationResultStatus.Success:
            navigateToReturnUrl(getReturnUrl(result.state));
            break;
          case AuthenticationResultStatus.Fail:
            setMessage(result.message);
            setLoading(false);
            if (onChangeStatus) onChangeStatus({ IsOpen: false });
            break;
          default:
            throw new Error('Invalid authentication result status.');
        }
      } catch (err: any) {
        if (isMounted) {
          setMessage(err.message || 'Callback processing failed');
          setLoading(false);
          if (onChangeStatus) onChangeStatus({ IsOpen: false });
        }
      }
    };

    switch (action) {
      case LogoutActions.Logout:
        if (window.history.state?.state?.local) {
          logout(getReturnUrl());
        } else {
          setMessage('The logout was not initiated from within the page.');
        }
        break;
      case LogoutActions.LogoutCallback:
        processLogoutCallback();
        break;
      case LogoutActions.LoggedOut:
        navigateToReturnUrl(ApplicationPaths.Origin());
        break;
      default:
        break;
    }

    return () => {
      isMounted = false;
    };
  }, [action, onChangeStatus]);

  return { message, loading };
}
