export type AuthAction = 'login' | 'signup'
export type Credentials = { email: string; password: string }

export type AuthResult =
  | { state: 'confirm-email' }
  | { state: 'signed-in'; session: { access_token: string; refresh_token: string } }
