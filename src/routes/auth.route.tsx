
import React from "react";
import { AuthPathConstant } from "../config/constants.config";
import { LoginCallback } from "./login.callback";
import { LogoutCallback } from "./logout.callback";
import { LoginError } from "./login.error";
import { LogoutError } from "./logout.error";
import { PageError } from "./page.error";
interface IPageRoute {
    LoginCallBack?: React.ReactNode,
    LogoutCallBack?: React.ReactNode
    LoginError?: React.ReactNode,
    LogoutError?: React.ReactNode,
    PageError?: React.ReactNode
}

interface IAuthRouteProps {
    route: IPageRoute
}
export const AuthRoute = ({ route }: IAuthRouteProps) => {
    const defaultLoginCallBack = <LoginCallback />
    const defaultLogoutCallBack = <LogoutCallback />
    const defaultLoginError = <LoginError />
    const defaultLogoutError = <LogoutError />
    const defaultPageError = <PageError />
    return <>
        {route.LoginCallBack || defaultLoginCallBack}
        {route.LogoutCallBack || defaultLogoutCallBack}
        {route.LoginError || defaultLoginError}
        {route.LogoutError || defaultLogoutError}
        {route.PageError || defaultPageError}
    </>
}