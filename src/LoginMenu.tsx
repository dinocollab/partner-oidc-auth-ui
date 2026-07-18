import React from "react";
import { useOidcAuth } from "./hooks";
import { ILoginMenuProps } from "./types";
import { ApplicationPaths } from "dinocollab-oidc-auth";

export interface ILoginMenuPropsExtended extends ILoginMenuProps {
  children?: (props: ReturnType<typeof useOidcAuth>) => React.ReactNode;
}

export const LoginMenuBase: React.FC<ILoginMenuPropsExtended> = ({
  AuhthenticatedComponent,
  UnAuhthenticatedComponent,
  children
}) => {
  const authState = useOidcAuth();

  if (typeof children === "function") {
    return <>{children(authState)}</>;
  }

  const { isAuthenticated, userName, avatar } = authState;

  if (!isAuthenticated) {
    const loginPath = ApplicationPaths.getLink(ApplicationPaths.Login)
    if (UnAuhthenticatedComponent) {
      return (
        <UnAuhthenticatedComponent loginPath={loginPath} />
      );
    }
    return (
      <a href={loginPath}>
        Login
      </a>
    );
  } else {
    const profilePath = ApplicationPaths.getLink(ApplicationPaths.Profile);
    const logoutPath = {
      pathname: ApplicationPaths.getLink(ApplicationPaths.LoggedOut),
      state: { local: true },
    };
    if (AuhthenticatedComponent) {
      return (
        <AuhthenticatedComponent
          urlAvatar={avatar}
          profilePath={profilePath}
          logoutPath={logoutPath}
          displayName={userName}
        />
      );
    }
    return (
      <a href={logoutPath.pathname} onClick={(e) => {
        window.history.pushState(logoutPath.state, "", logoutPath.pathname);
      }}
        style={{ padding: '8px 16px', cursor: 'pointer', background: '#dc3545', color: '#fff', border: 'none', borderRadius: '4px' }}
      >
        Logout</a>
    );
  }
};
