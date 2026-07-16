import React from "react";
import { useOidcAuth } from "./hooks";
import { AvatarProp, ILogoutPath, ILoginMenuProps } from "./types";

export interface ILoginMenuPropsExtended extends ILoginMenuProps {
  children?: (props: ReturnType<typeof useOidcAuth>) => React.ReactNode;
}

export const LoginMenuBase: React.FC<ILoginMenuPropsExtended> = ({
  AvatarButton,
  LinkComponent,
  children
}) => {
  const authState = useOidcAuth();

  if (typeof children === "function") {
    return <>{children(authState)}</>;
  }

  const { isAuthenticated, userName, avatar } = authState;

  if (!isAuthenticated) {
    const loginPath = "/authentication/login";
    if (LinkComponent) {
      return (
        <LinkComponent to={loginPath}>
          Login
        </LinkComponent>
      );
    }
    return (
      <a href={loginPath}>
        Login
      </a>
    );
  } else {
    const profilePath = "/authentication/profile";
    const logoutPath = {
      pathname: "/authentication/logout",
      state: { local: true },
    };
    return (
      <AvatarButton
        urlAvatar={avatar}
        profilePath={profilePath}
        logoutPath={logoutPath}
      >
        {userName}
      </AvatarButton>
    );
  }
};
