import { PropsWithChildren } from "react";

export interface LoadingAppState {
  IsOpen: boolean;
  message?: string;
}
export interface LoadingDispatchProps {
  ChangeStatus: (state: LoadingAppState) => void;
}

export interface ILogoutPath {
  pathname: string;
  state: {
    local: boolean;
  };
}
export interface LogoutProps {
  action: string;
}
export interface LogoutState {
  message?: string;
  isReady: boolean;
  authenticated: boolean;
}

export interface IAuthenticatedComponentProps {
  logoutPath?: ILogoutPath;
  profilePath?: string;
  urlAvatar?: string;
  displayName?: string
}
export interface IUnAuhthenticatedComponentProps {
  loginPath?: string;
}
export interface ILoginMenuProps {
  AuhthenticatedComponent?: React.ComponentType<PropsWithChildren<IAuthenticatedComponentProps>>;
  UnAuhthenticatedComponent?: React.ComponentType<PropsWithChildren<IUnAuhthenticatedComponentProps>>;
}
export interface ILoginMenuState {
  isAuthenticated: boolean;
  userName?: string;
  avatar?: string;
}
export interface ILogoutPath {
  pathname: string;
  state: { local: boolean };
}
export interface LoginProps {
  action: string;
}
export interface LoginState {
  message?: string;
}
