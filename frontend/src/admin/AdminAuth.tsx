import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { supabase } from '../lib/supabase'

/**
 * Admin authentication.
 *  - Sign-in is Supabase Auth (email + password).
 *  - Being an administrator is decided ONLY by the database: public.is_admin() checks the admin_users allowlist.
 *    The browser never decides who is an admin; it just asks. Every table / storage policy re-checks it on the server.
 *  - There is no sign-up page and no admin email or secret anywhere in this code.
 */
type Status = 'loading' | 'anon' | 'admin' | 'unconfigured'

interface Ctx {
  status: Status
  email: string
  notice: string                                   // e.g. "not authorized" message shown on the login page
  login(email: string, password: string): Promise<string | null>
  logout(): Promise<void>
}

const C = createContext<Ctx>(null!)
export const useAdmin = () => useContext(C)

const NOT_AUTHORIZED = 'This account is not authorized to use the admin portal.'

async function askIsAdmin(): Promise<boolean> {
  if (!supabase) return false
  const { data, error } = await supabase.rpc('is_admin')
  return !error && data === true
}

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>(supabase ? 'loading' : 'unconfigured')
  const [email, setEmail] = useState('')
  const [notice, setNotice] = useState('')
  const busy = useRef(false)

  /** Re-checks the current session with the server and updates the state. */
  const verify = useCallback(async () => {
    if (!supabase || busy.current) return
    busy.current = true
    try {
      const { data } = await supabase.auth.getSession()
      const session = data.session
      if (!session) { setStatus('anon'); setEmail(''); return }
      if (await askIsAdmin()) { setStatus('admin'); setEmail(session.user.email || ''); return }
      await supabase.auth.signOut()                 // signed in but not on the allowlist: do not keep the session
      setNotice(NOT_AUTHORIZED); setStatus('anon'); setEmail('')
    } finally { busy.current = false }
  }, [])

  useEffect(() => {
    if (!supabase) return
    verify()
    // Never call Supabase directly inside this callback (can deadlock); defer it.
    const { data: sub } = supabase.auth.onAuthStateChange(ev => {
      if (ev === 'SIGNED_OUT') { setStatus('anon'); setEmail(''); return }
      if (ev === 'TOKEN_REFRESHED') setTimeout(verify, 0)
    })
    // If an admin is removed from the allowlist, the next time the tab is used they are signed out.
    const onVisible = () => { if (document.visibilityState === 'visible') verify() }
    document.addEventListener('visibilitychange', onVisible)
    return () => { sub.subscription.unsubscribe(); document.removeEventListener('visibilitychange', onVisible) }
  }, [verify])

  const login: Ctx['login'] = async (em, pw) => {
    if (!supabase) return 'The admin portal is not connected to Supabase.'
    setNotice('')
    const { error } = await supabase.auth.signInWithPassword({ email: em.trim(), password: pw })
    if (error) return 'Invalid email or password.'      // deliberately vague
    if (!(await askIsAdmin())) {
      await supabase.auth.signOut()
      return NOT_AUTHORIZED
    }
    setEmail(em.trim()); setStatus('admin')
    return null
  }

  const logout = async () => {
    if (supabase) await supabase.auth.signOut()
    setStatus('anon'); setEmail(''); setNotice('')
  }

  return <C.Provider value={{ status, email, notice, login, logout }}>{children}</C.Provider>
}

export const FullScreenSpinner = ({ label = 'Loading…' }: { label?: string }) => (
  <div className="flex min-h-screen items-center justify-center gap-3 text-sm font-bold" role="status">
    <Loader2 className="animate-spin text-red" size={22} aria-hidden="true" /> {label}
  </div>
)

/** Route guard: only a verified administrator reaches the child routes. Everyone else is sent to the login page. */
export function RequireAdmin() {
  const { status } = useAdmin()
  const loc = useLocation()
  if (status === 'loading') return <FullScreenSpinner label="Verifying access…" />
  if (status !== 'admin') return <Navigate to="/admin/login" replace state={{ from: loc.pathname }} />
  return <Outlet />
}
