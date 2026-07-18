
import React, { PropsWithChildren } from "react";
import { AuthPathConstant } from "../config/constants.config";
import { LoginCallback } from "./login.callback";
import { LogoutCallback } from "./logout.callback";
import { LoginError } from "./login.error";
import { LogoutError } from "./logout.error";
import { PageError } from "./page.error";

export interface IRouteProps {
    path: string;
    element?: React.ReactNode;
}
export interface IPageRoute {
    LoginCallBack?: React.ReactNode,
    LogoutCallBack?: React.ReactNode
    LoginError?: React.ReactNode,
    LogoutError?: React.ReactNode,
    PageError?: React.ReactNode
}

interface IAuthRouteProps {
    route?: IPageRoute
    renderRoute: (path: string, element: React.ReactNode) => React.ReactNode
}

const pageMap: { [key: string]: { key: keyof IPageRoute, element: React.ReactNode } } = {
    [AuthPathConstant.LOGIN_CALLBACK]: { key: "LoginCallBack", element: <LoginCallback /> },
    [AuthPathConstant.LOGOUT_CALLBACK]: { key: "LogoutCallBack", element: <LogoutCallback /> },
    [AuthPathConstant.LOGIN_ERROR]: { key: "LoginError", element: <LoginError /> },
    [AuthPathConstant.LOGOUT_ERROR]: { key: "LogoutError", element: <LogoutError /> },
    [AuthPathConstant.PAGE_ERROR]: { key: "PageError", element: <PageError /> }
}

export const AuthRoute = ({ route, renderRoute }: IAuthRouteProps) => {
    const paths = Object.keys(pageMap)
    return <>
        {paths.map(path => {
            const page = pageMap[path];
            return renderRoute(path, route?.[page.key] ?? page.element)
        })}
    </>
}