import React from "react";
import {
  ApplicationPaths,
  LoginActions,
  LogoutActions,
} from "dinocollab-oidc-auth";

export interface OidcRouteConfig {
  path: string;
  element: JSX.Element;
}

export class ApiAuthorizationRoutesBase {
  loginAction(name: string): JSX.Element {
    return <div>{name}</div>;
  }

  logoutAction(name: string): JSX.Element {
    return <div>{name}</div>;
  }

  getRoutes(): OidcRouteConfig[] {
    return [
      {
        path: ApplicationPaths.Login,
        element: this.loginAction(LoginActions.Login),
      },
      {
        path: ApplicationPaths.LoginFailed,
        element: this.loginAction(LoginActions.LoginFailed),
      },
      {
        path: ApplicationPaths.LoginCallback,
        element: this.loginAction(LoginActions.LoginCallback),
      },
      {
        path: ApplicationPaths.Profile,
        element: this.loginAction(LoginActions.Profile),
      },
      {
        path: ApplicationPaths.AccessDenied,
        element: this.loginAction(LoginActions.AccessDenied),
      },
      {
        path: ApplicationPaths.Register,
        element: this.loginAction(LoginActions.Register),
      },
      {
        path: ApplicationPaths.LogOut,
        element: this.logoutAction(LogoutActions.Logout),
      },
      {
        path: ApplicationPaths.LogOutCallback,
        element: this.logoutAction(LogoutActions.LogoutCallback),
      },
      {
        path: ApplicationPaths.LoggedOut,
        element: this.logoutAction(LogoutActions.LoggedOut),
      },
    ];
  }
}
