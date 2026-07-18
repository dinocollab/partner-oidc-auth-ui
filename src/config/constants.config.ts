const _getPathEnv = (defaultValue: string) => {
  if (process.env.PUBLIC_URL) {
    return process.env.PUBLIC_URL || defaultValue
  }

  if (typeof window !== 'undefined' && (window as any).env) {
    return (window as any).env.PUBLIC_URL || defaultValue
  }
  return defaultValue
}

const getWindowEnv = (defaultValue: string = ''): string => {
  const data = _getPathEnv(defaultValue) as string

  return data?.replace(/\/$/, '') || ''
}

const getOrigin = (): string => {
  if (typeof window !== 'undefined' && window.location) {
    return window.location.origin
  }
  return ''
}

export const QueryParameterNames = {
  ReturnUrl: 'returnUrl',
  Message: 'message',
}

export const LogoutActions = {
  LogoutCallback: 'logout-callback',
  Logout: 'logout',
  LoggedOut: 'logged-out',
  HomePage: '/',
}

export const LoginActions = {
  Login: 'login',
  LoginCallback: 'login-callback',
  LoginFailed: 'login-failed',
  Profile: 'profile',
  Register: 'register',
  AccessDenied: 'access-denied',
}

const prefix = '/authentication'

export const ApplicationPathRoutes = {
  DefaultLoginRedirectPath: '/',
  ApiAuthorizationPrefix: prefix,
  Login: `${prefix}/${LoginActions.Login}`,
  LoginFailed: `${prefix}/${LoginActions.LoginFailed}`,
  LoginCallback: `${prefix}/${LoginActions.LoginCallback}`,
  Register: `${prefix}/${LoginActions.Register}`,
  Profile: `${prefix}/${LoginActions.Profile}`,
  AccessDenied: `${prefix}/${LoginActions.AccessDenied}`,
  LogOut: `${prefix}/${LogoutActions.Logout}`,
  LoggedOut: `${prefix}/${LogoutActions.LoggedOut}`,
  LogOutCallback: `${prefix}/${LogoutActions.LogoutCallback}`,
  IdentityAccessDenied: '/Identity/Account/AccessDenied',
  IdentityRegisterPath: 'Identity/Account/Register',
  IdentityManagePath: 'Identity/Account/Manage',
  HomePage: `${LogoutActions.HomePage}`,
}
export const ApplicationPaths = (key: keyof typeof ApplicationPathRoutes, segment?: string) => {
  let defaultSegment = segment !== undefined ? segment : getWindowEnv()
  defaultSegment = defaultSegment.replace(/\/$/, '')
  if (defaultSegment) {
    defaultSegment += '/'
  }
  return defaultSegment + ApplicationPathRoutes[key]
}
