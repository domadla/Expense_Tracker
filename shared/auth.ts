export type AuthAction = 'login' | 'signup'
export type Credentials = { email: string; password: string }
export const registeredEmailMessage = 'This email is already registered. Log in with your existing password.'

export type AuthResult =
  | { state: 'confirm-email' }
  | { state: 'signed-in'; session: { access_token: string; refresh_token: string } }
