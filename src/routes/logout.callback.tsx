import React, { useEffect } from "react"
import { OidcFlowAccessory } from "../services/auth.service"
import { AuthenticationResultStatus } from "dinocollab-oidc-auth";
import { navigationService } from "../services/navigation.service";
import { AuthPathConstant } from "../config/constants.config";
export interface ILogoutCallbackProps {
    children?: (processing: boolean) => React.ReactNode;
}
export const LogoutCallback = ({ children }: ILogoutCallbackProps) => {
    const [processing, setProcessing] = React.useState(false);
    const processLogoutCallback = async () => {
        setProcessing(true);
        try {
            const url = window.location.href;
            const result = await OidcFlowAccessory.handler?.completeSignOut(url);
            switch (result?.status) {
                case AuthenticationResultStatus.Success:
                    navigationService.navigateWithReturn(result?.state);
                    break;
                case AuthenticationResultStatus.Fail:
                    //TODO: Redirect to error page
                    navigationService.navigateWithBaseUrl(`${AuthPathConstant.LOGOUT_ERROR}`);
                    break;
                default:
                    //TODO: Redirect to error page
                    navigationService.navigateWithBaseUrl(`${AuthPathConstant.PAGE_ERROR}`);
            }
        } catch (err: any) {
            //TODO: Redirect to error page
            navigationService.navigateWithBaseUrl(`${AuthPathConstant.PAGE_ERROR}`);
        } finally {
            setProcessing(false);
        }
    };
    useEffect(() => {
        //TODO: lazy loading
        processLogoutCallback()
    }, [])
    if (!children) {
        return <>{processing ? 'Processing logout callback...' : 'Logout callback completed'}</>;
    }
    return <>
        {children(processing)}
    </>
} 