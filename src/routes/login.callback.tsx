import React, { useEffect } from "react"
import { OidcFlowAccessory } from "../services/auth.service"
import { AuthenticationResultStatus } from "dinocollab-oidc-auth";
import { navigationService } from "../services/navigation.service";
import { AuthPathConstant } from "../config/constants.config";
export interface ILoginCallbackProps {
    children?: (processing: boolean) => React.ReactNode;
}
export const LoginCallback = ({ children }: ILoginCallbackProps) => {
    const [processing, setProcessing] = React.useState(false);
    const processLoginCallback = async () => {
        setProcessing(true);
        try {
            const url = window.location.href;
            const result = await OidcFlowAccessory.handler?.completeSignIn(url);
            switch (result?.status) {
                case AuthenticationResultStatus.Success:
                    navigationService.navigateWithReturn(result?.state);
                    break;
                case AuthenticationResultStatus.Fail:
                    navigationService.navigateWithBaseUrl(`${AuthPathConstant.LOGIN_ERROR}`);
                    break;
                default:
                    navigationService.navigateWithBaseUrl(`${AuthPathConstant.PAGE_ERROR}`);
            }
        } catch (err: any) {
            navigationService.navigateWithBaseUrl(`${AuthPathConstant.PAGE_ERROR}`);
        } finally {
            setProcessing(false);
        }
    };
    useEffect(() => {
        //TODO: lazy loading
        processLoginCallback()
    }, [])
    if (!children) {
        return <>{processing ? 'Processing login callback...' : 'Login callback completed'}</>;
    }
    return <>
        {children(processing)}
    </>
} 