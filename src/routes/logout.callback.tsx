import React, { useEffect } from "react"
import { OidcFlowAccessory } from "../services/auth.service"
import { AuthenticationResultStatus } from "dinocollab-oidc-auth";
import { navigationService } from "../services/navigation.service";
export const LogoutCallback = () => {
    const processLogoutCallback = async () => {
        try {
            const url = window.location.href;
            const result = await OidcFlowAccessory.handler?.completeSignOut(url);
            switch (result?.status) {
                case AuthenticationResultStatus.Success:
                    navigationService.navigateWithReturn(result?.state);
                    break;
                case AuthenticationResultStatus.Fail:
                    //TODO: Redirect to error page
                    throw new Error(result.message || 'Callback processing failed');
                default:
                    //TODO: Redirect to error page
                    throw new Error(`Invalid authentication result status '${result?.status}'.`);
            }
        } catch (err: any) {
            //TODO: Redirect to error page
            throw new Error(err.message || 'Callback processing failed');
        }
    };
    useEffect(() => {
        //TODO: lazy loading
        processLogoutCallback()
    }, [])
    return <>
        LogoutCallback
    </>
} 