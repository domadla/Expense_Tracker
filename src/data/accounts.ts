const accountKey = (email: string) => 'expense-tracker.account.' + email
export const expenseKey = (email: string) => 'expense-tracker.expenses.' + email
export const sessionKey = 'expense-tracker.session'

async function verifier(password: string, salt: string) {
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({
    name: 'PBKDF2', salt: encoder.encode(salt), iterations: 600000, hash: 'SHA-256',
  }, key, 256)
  return Array.from(new Uint8Array(bits), byte => byte.toString(16).padStart(2, '0')).join('')
}

export async function authenticate(email: string, password: string, register: boolean) {
  const key = accountKey(email)
  if (register) {
    const salt = crypto.randomUUID()
    const hash = await verifier(password, salt)
    if (localStorage.getItem(key)) return 'An account already exists with this email.'
    localStorage.setItem(key, JSON.stringify({ salt, hash }))
  } else {
    const stored = localStorage.getItem(key)
    const account = stored && JSON.parse(stored)
    if (!account || await verifier(password, account.salt) !== account.hash) return 'Email or password is incorrect.'
  }
  sessionStorage.setItem(sessionKey, email)
  return ''
}

export function currentAccount() {
  const email = sessionStorage.getItem(sessionKey)
  return email && localStorage.getItem(accountKey(email)) ? email : null
}
