import { ReactNode, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, Eye, EyeOff, Menu, User, X } from 'lucide-react'

export const LOGO = '/nexhouz-logo.png' // official NexHouz logo (transparent, tightly cropped). Change the logo in ONE place: here.

export const Logo = ({ size = 64 }: { size?: number; tagline?: boolean; dark?: boolean }) => (
  <div className="flex flex-col items-center">
    <img src={LOGO} alt="NexHouz" style={{ width: size * 1.9, maxWidth: '100%', height: 'auto' }} />
  </div>
)

/* Public navigation items (landing page and every public page) */
export const SITE_MENU = [
  { to: '/', label: 'Home', end: true },
  { to: '/links', label: 'NexHouz Links' },
  { to: '/advisors', label: 'Our Advisors' },
  { to: '/contact', label: 'Contact Us' }
]

/** Top navigation: white bar, black links, red active indicator. Collapses to a menu below 1024px. */
export const SiteHeader = ({ landing = false }: { landing?: boolean }) => {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => setOpen(false), [pathname])

  const cur = (to: string, end?: boolean) =>
    (end ? pathname === to : pathname === to || pathname.startsWith(to + '/')) ? 'page' : undefined

  return (
    <header className="relative z-30 w-full border-b border-black bg-white">
      <div className={`mx-auto flex w-full max-w-7xl items-center gap-4 px-4 py-3 sm:px-8 ${landing ? 'justify-end' : 'justify-between'}`}>
        {!landing && (
          <Link to="/" aria-label="NexHouz home">
            <img src={LOGO} alt="NexHouz" className="h-9 w-auto sm:h-10" />
          </Link>
        )}

        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
          {SITE_MENU.map(m => (
            <Link key={m.to} to={m.to} aria-current={cur(m.to, m.end)} className="nav-link">
              {m.label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          className="rounded-lg border border-black bg-white p-2.5 text-black lg:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen(o => !o)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <nav
          aria-label="Mobile navigation"
          className="mobile-menu surface absolute inset-x-4 top-full mt-2 flex flex-col gap-1 p-3 sm:inset-x-8 lg:hidden"
        >
          {SITE_MENU.map(m => (
            <Link
              key={m.to}
              to={m.to}
              aria-current={cur(m.to, m.end)}
              className="rounded-lg border-l-4 border-transparent px-4 py-3 text-sm font-bold uppercase tracking-[.12em] hover:text-red aria-[current=page]:border-red"
            >
              {m.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  )
}

/**
 * Page frame: full viewport, no outer box. Content sits directly on the page background.
 * header: kept for API compatibility; the public pages render no navigation bar.
 */
export const Shell = ({
  children,
  className = '',
  max = 'max-w-6xl',
  header = 'none',
  center = true,
  back,
  backTo
}: {
  children: ReactNode
  className?: string
  max?: string
  header?: 'site' | 'none'
  center?: boolean
  back?: boolean
  backTo?: string
}) => {
  const nav = useNavigate()

  return (
    <div className="flex min-h-screen flex-col">
      <main className={`flex flex-1 flex-col px-4 pb-10 pt-6 sm:px-8 ${center ? 'justify-center' : ''}`}>
        <div className={`relative mx-auto w-full ${max} ${className}`}>
          {back && (
            <button className="back relative z-10 mb-4" onClick={() => (backTo ? nav(backTo) : nav(-1))}>
              <ArrowLeft size={12} /> Back
            </button>
          )}
          {children}
        </div>
      </main>
    </div>
  )
}

export const Title = ({ children }: { children: ReactNode }) => (
  <div className="mb-8 mt-4 text-center">
    <h1 className="text-3xl font-bold sm:text-4xl">{children}</h1>
    <span className="rule mx-auto mt-3" />
  </div>
)

export const Avatar = ({
  src,
  name,
  className = ''
}: {
  src?: string
  name?: string
  className?: string
}) => {
  // If the photo cannot be loaded (deleted file, bad URL) fall back to the initial instead of a broken image.
  const [failed, setFailed] = useState(false)
  useEffect(() => setFailed(false), [src])
  return src && !failed
    ? <img src={src} alt={name} onError={() => setFailed(true)} className={`object-cover ${className}`} />
    : (
      <div className={`flex items-center justify-center border border-black bg-white text-red ${className}`}>
        {name
          ? <span className="text-3xl font-bold">{name[0]}</span>
          : <User size={48} />}
      </div>
    )
}

export const Field = ({
  pw,
  error,
  ...p
}: React.InputHTMLAttributes<HTMLInputElement> & { pw?: boolean; error?: string }) => {
  const [show, setShow] = useState(false)

  return (
    <div>
      <div className="relative">
        <input
          {...p}
          aria-invalid={error ? true : undefined}
          type={pw && !show ? 'password' : pw ? 'text' : p.type || 'text'}
          className="inp pr-10"
        />
        {pw && (
          <button
            type="button"
            aria-label="Toggle password"
            onClick={() => setShow(!show)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-black hover:text-red"
          >
            {show ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>
      {error && <p className="mt-1 text-xs font-bold text-red">{error}</p>}
    </div>
  )
}

export const ErrorMsg = ({ m }: { m: string }) =>
  m ? <p className="my-2 text-center text-sm font-bold text-red">{m}</p> : null

export { Link }
