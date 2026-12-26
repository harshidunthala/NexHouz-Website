import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { CalendarCheck, LayoutDashboard, LogOut, Menu, ShieldCheck, Users, X } from 'lucide-react'
import { LOGO } from '../ui'
import { useAdmin } from './AdminAuth'
import { ConfirmDialog, ToastProvider } from './common'

const NAV = [
  { to: '/admin/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { to: '/admin/advisors', label: 'Manage Advisors', Icon: Users },
  { to: '/admin/bookings', label: 'Booking Enquiries', Icon: CalendarCheck }
]

/** Sidebar + content frame for every admin screen. */
export default function AdminLayout() {
  const { email, logout } = useAdmin()
  const nav = useNavigate()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [confirm, setConfirm] = useState(false)
  useEffect(() => setOpen(false), [pathname])

  const doLogout = async () => { await logout(); nav('/admin/login', { replace: true }) }

  const Sidebar = (
    <div className="flex h-full flex-col">
      <Link to="/admin/dashboard" className="block px-6 pb-4 pt-6" aria-label="NexHouz admin home">
        <img src={LOGO} alt="NexHouz" className="h-11 w-auto" />
        <span className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[.22em] text-red"><ShieldCheck size={14} aria-hidden="true" /> Admin Portal</span>
      </Link>
      <nav aria-label="Admin navigation" className="mt-2 flex flex-col gap-1 px-3">
        {NAV.map(({ to, label, Icon }) => (
          <NavLink key={to} to={to}
            className={({ isActive }) => `flex items-center gap-3 rounded-xl border-l-4 px-4 py-3 text-sm font-bold transition ${isActive ? 'border-red bg-black text-white' : 'border-transparent hover:text-red'}`}>
            <Icon size={18} aria-hidden="true" /> {label}
          </NavLink>
        ))}
        <button type="button" onClick={() => setConfirm(true)}
          className="mt-1 flex items-center gap-3 rounded-xl border-l-4 border-transparent px-4 py-3 text-left text-sm font-bold transition hover:text-red">
          <LogOut size={18} aria-hidden="true" /> Logout
        </button>
      </nav>
      <div className="mt-auto border-t border-black px-6 py-4">
        <p className="text-[11px] font-bold uppercase tracking-wider">Signed in as</p>
        <p className="mt-0.5 break-all text-xs font-medium">{email}</p>
        <Link to="/" className="mt-3 inline-block text-xs font-bold hover:text-red">&larr; View public website</Link>
      </div>
    </div>
  )

  return (
    <ToastProvider>
      <div className="relative z-10 min-h-screen lg:pl-72">
        {/* desktop sidebar */}
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 border-r border-black bg-white lg:block">{Sidebar}</aside>

        {/* mobile top bar + drawer */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-black bg-white px-4 py-3 lg:hidden">
          <Link to="/admin/dashboard"><img src={LOGO} alt="NexHouz" className="h-8 w-auto" /></Link>
          <button type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(o => !o)}
            className="rounded-lg border border-black bg-white p-2.5">{open ? <X size={20} /> : <Menu size={20} />}</button>
        </header>
        {open && (
          <div className="fixed inset-0 z-40 lg:hidden" onMouseDown={e => { if (e.target === e.currentTarget) setOpen(false) }}>
            <div className="absolute inset-0 bg-black/50" />
            <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] border-r border-black bg-white">{Sidebar}</aside>
          </div>
        )}

        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-8"><Outlet /></main>
      </div>
      {confirm && <ConfirmDialog title="Log out?" message="You will need to sign in again to manage advisors and enquiries." confirmLabel="Logout"
        onCancel={() => setConfirm(false)} onConfirm={async () => { await doLogout() }} />}
    </ToastProvider>
  )
}
