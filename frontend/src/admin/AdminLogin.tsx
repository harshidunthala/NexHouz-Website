import { FormEvent, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Loader2, ShieldCheck } from 'lucide-react'
import { LOGO, Field } from '../ui'
import { FullScreenSpinner, useAdmin } from './AdminAuth'

export default function AdminLogin() {
  const { status, notice, login } = useAdmin()
  const nav = useNavigate()
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  if (status === 'loading') return <FullScreenSpinner />
  if (status === 'admin') return <Navigate to="/admin/dashboard" replace />

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (busy) return
    if (!email.trim() || !pw) { setErr('Enter your email and password.'); return }
    setBusy(true); setErr('')
    const m = await login(email, pw)
    setBusy(false)
    if (m) setErr(m); else nav('/admin/dashboard', { replace: true })
  }

  const shown = err || notice

  return (
    <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-10">
      <div className="surface w-full max-w-md overflow-hidden">
        <div className="h-1.5 bg-red" />
        <div className="px-6 pb-8 pt-7 text-center sm:px-8">
          <img src={LOGO} alt="NexHouz" className="mx-auto h-14 w-auto" />
          <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[.25em] text-red"><ShieldCheck size={15} aria-hidden="true" /> Admin Portal</p>
          <h1 className="mt-2 text-2xl font-bold">Administrator sign in</h1>
          <span className="rule mx-auto mt-3" />

          {status === 'unconfigured' ? (
            <p role="alert" className="mt-6 rounded-xl border-2 border-red p-3 text-sm font-bold text-red">
              Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to frontend/.env and restart.
            </p>
          ) : (
            <form onSubmit={submit} noValidate className="mt-6 space-y-4 text-left">
              <div>
                <label htmlFor="adm-email" className="mb-1.5 block text-xs font-bold uppercase tracking-[.14em]">Email</label>
                <Field id="adm-email" type="email" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} placeholder="admin email" disabled={busy} />
              </div>
              <div>
                <label htmlFor="adm-pw" className="mb-1.5 block text-xs font-bold uppercase tracking-[.14em]">Password</label>
                <Field id="adm-pw" pw autoComplete="current-password" value={pw} onChange={e => setPw(e.target.value)} placeholder="password" disabled={busy} />
              </div>
              {shown && <p role="alert" className="rounded-xl border-2 border-red p-3 text-center text-sm font-bold text-red">{shown}</p>}
              <button type="submit" disabled={busy} className="btn w-full !py-3 uppercase tracking-[.14em]">
                {busy ? <><Loader2 size={18} className="animate-spin" aria-hidden="true" /> Signing in…</> : 'Sign in'}
              </button>
            </form>
          )}
          <Link to="/" className="mt-6 inline-block text-xs font-bold hover:text-red">&larr; Back to website</Link>
        </div>
      </div>
    </div>
  )
}
