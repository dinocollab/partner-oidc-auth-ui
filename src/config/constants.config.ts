export const QueryParameterNames = {
  ReturnUrl: 'returnUrl',
  Message: 'message',
}
const prefix = '/authentication'
export const AuthPathConstant = {
  LOGIN: `${prefix}/login`,
  LOGIN_CALLBACK: `${prefix}/login-callback`,
  LOGOUT: `${prefix}/logout`,
  LOGOUT_CALLBACK: `${prefix}/logout-callback`,

  LOGIN_ERROR: `${prefix}/login-error`,
  LOGOUT_ERROR: `${prefix}/logout-error`,
  PAGE_ERROR: `${prefix}/error`
} as const;

export const AuthenticationResultStatus = {
  Success: 'success',
  Fail: 'fail',
  Redirect: 'redirect'
}