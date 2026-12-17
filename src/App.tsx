import { Tracker } from './components/Tracker'
import { Login } from './components/Login'
import { useAuthSession } from './auth/useAuthSession'
import './App.css'
import './components/Dropdown.css'

export default function App() {
  const { account, configurationError, submit, logout, logoutError } = useAuthSession()
  if (configurationError) return <main><p role="alert">{configurationError}</p></main>
  if (account === undefined) return <main><p role="status">Loading your session…</p></main>
  if (!account) return <Login onSubmit={submit} />
  return <>
    {logoutError && <p role="alert">{logoutError}</p>}
    <Tracker key={account} account={account} onLogout={logout} />
  </>
}
