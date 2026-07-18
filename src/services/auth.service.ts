import { SigninSilentArgs, User, UserManager, UserManagerSettings, WebStorageStateStore } from 'oidc-client-ts';
import { LocalStorageSecure } from '../helper/LocalStorageSecure';
import { AuthenticationResultStatus, AuthPathConstant } from '../config/constants.config';
import { navigationService } from './navigation.service';
export interface IResultAuth {
  status: string;
  message?: string;
  state?: any;
}

export interface IOidcClentConfig {
  authority: string;
  client_id: string;
  response_type: string;
  scope: string;
  redirect_uri: string;
  post_logout_redirect_uri: string;
  automaticSilentRenew: boolean;
}
export interface OidcConfigOptions<T> {
  oidcSettings: T
  storeSecret?: string
  stateSecret?: string
}

export interface IStateRequest extends Record<string, any> {
  returnUrl?: string
}

class OidcFlowService {
  constructor(options: OidcConfigOptions<IOidcClentConfig>) {
    this._config = options;
  }
  private _config: OidcConfigOptions<IOidcClentConfig>;
  private refreshTokenPromise: Promise<any> | null = null;
  userManager: UserManager | undefined;
  private _listeners: Array<(user: User | null) => void> = [];

  async ensureUserManagerInitialized(): Promise<void> {
    if (this.userManager !== undefined) {
      return
    }
    const userSecret = this._config?.storeSecret
    const stateSecret = this._config?.stateSecret

    let settings: UserManagerSettings
    if (this._config?.oidcSettings) {
      settings = { ...this._config.oidcSettings }
    } else {
      throw new Error('User manager settings are required')
    }

    settings.automaticSilentRenew = settings.automaticSilentRenew !== undefined ? settings.automaticSilentRenew : true
    settings.includeIdTokenInSilentRenew = settings.includeIdTokenInSilentRenew !== undefined ? settings.includeIdTokenInSilentRenew : true
    settings.loadUserInfo = settings.loadUserInfo !== undefined ? settings.loadUserInfo : true

    settings.userStore = settings.userStore || new WebStorageStateStore({
      prefix: 'uoidc.',
      store: new LocalStorageSecure(userSecret ?? ''),
    })

    settings.stateStore = settings.stateStore || new WebStorageStateStore({
      prefix: 'oidc.',
      store: new LocalStorageSecure(stateSecret ?? ''),
    })
    this.userManager = new UserManager(settings)

    this.userManager.events.addUserLoaded((user) => {
      this._notifyListeners(user);
    });
    this.userManager.events.addUserUnloaded(() => {
      this._notifyListeners(null);
    });
  }

  private _notifyListeners(user: User | null) {
    this._listeners.forEach((callback) => callback(user));
  }

  public async getUser(): Promise<User | null> {
    await this.ensureUserManagerInitialized();
    return this.userManager?.getUser() ?? null;
  }

  public onAuthStateChanged(callback: (user: User | null) => void): () => void {
    this._listeners.push(callback);
    // Call it immediately with current user
    this.getUser().then(user => callback(user));

    return () => {
      this._listeners = this._listeners.filter((cb) => cb !== callback);
    };
  }
  createArguments(state?: IStateRequest): SigninSilentArgs {
    return { useReplaceToNavigate: true, data: state, state } as SigninSilentArgs
  }

  error(message: string): IResultAuth {
    return { status: AuthenticationResultStatus.Fail, message }
  }

  success(state?: IStateRequest): IResultAuth {
    return { status: AuthenticationResultStatus.Success, state }
  }

  async signIn(state?: IStateRequest): Promise<IResultAuth> {
    await this.ensureUserManagerInitialized()
    try {
      const silentUser = await this.userManager?.signinSilent(this.createArguments(state))
      return this.success(state)
    } catch (silentError) {
      try {
        await this.userManager?.signinRedirect(this.createArguments(state))
        return this.redirect()
      } catch (redirectError: any) {
        console.log('Redirect authentication error: ', redirectError)
        return this.error(redirectError instanceof Error ? redirectError.message : String(redirectError))
      }
    }
  }

  async completeSignIn(url: string): Promise<IResultAuth> {
    try {
      await this.ensureUserManagerInitialized()
      const user = await this.userManager?.signinCallback(url)
      return this.success(user?.state as IStateRequest)
    } catch (error) {
      console.log('There was an error signing in: ', error)
      return this.error('There was an error signing in.')
    }
  }
  async signOut(state?: IStateRequest): Promise<IResultAuth> {
    await this.ensureUserManagerInitialized()
    try {
      await this.userManager?.signoutRedirect(this.createArguments(state))
      return this.success(state)
    } catch (redirectSignOutError: any) {
      console.log('Redirect signout error: ', redirectSignOutError)
      return this.error(redirectSignOutError instanceof Error ? redirectSignOutError.message : String(redirectSignOutError))
    }
  }
  redirect(): IResultAuth {
    return { status: AuthenticationResultStatus.Redirect }
  }
  async completeSignOut(url: string): Promise<IResultAuth> {
    await this.ensureUserManagerInitialized()
    try {
      const response = await this.userManager?.signoutCallback(url)
      const stateRequest = response?.userState as IStateRequest
      return this.success(stateRequest)
    } catch (error: any) {
      console.log(`There was an error trying to log out '${error}'.`)
      return this.error(error instanceof Error ? error.message : String(error))
    }
  }
  /**
   * Race-condition safe refresh token method.
   * If multiple API calls fail simultaneously and trigger a refresh,
   * this ensures only ONE network request is sent to the identity provider.
   */
  public async refreshToken(): Promise<any> {
    if (this.refreshTokenPromise) {
      return this.refreshTokenPromise;
    }
    await this.ensureUserManagerInitialized()

    this.refreshTokenPromise = new Promise(async (resolve, reject) => {
      try {
        // Assuming authService has a signinSilent or refreshToken method
        // In standard oidc-client-ts, signinSilent is used for refreshing
        const user = await this.userManager?.signinSilent();
        resolve(user);
      } catch (error) {
        reject(error);
      } finally {
        this.refreshTokenPromise = null;
      }
    });

    return this.refreshTokenPromise;
  }
}
export const OidcFlowAccessory: { handler?: OidcFlowService } = {}
export const InitialAuthentication = (options: OidcConfigOptions<Omit<IOidcClentConfig, "redirect_uri" | "post_logout_redirect_uri">>) => {
  if (!OidcFlowAccessory.handler) {
    const oidcSettings: IOidcClentConfig = {
      ...options.oidcSettings,
      redirect_uri: navigationService.buildUrl(AuthPathConstant.LOGIN_CALLBACK),
      post_logout_redirect_uri: navigationService.buildUrl(AuthPathConstant.LOGOUT_CALLBACK),
    }
    OidcFlowAccessory.handler = new OidcFlowService({
      ...options,
      oidcSettings
    })
  }
  return OidcFlowAccessory.handler
}