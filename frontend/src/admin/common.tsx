import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { AlertTriangle, CheckCircle2, Loader2, X } from 'lucide-react'

/* ---------- toasts ---------- */
type Toast = { id: number; kind: 'ok' | 'err'; text: string }
const T = createContext<{ ok(t: string): void; err(t: string): void }>({ ok() {}, err() {} })
export const useToast = () => useContext(T)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Toast[]>([])
  const push = useCallback((kind: Toast['kind'], text: string) => {
    const id = Date.now() + Math.random()
    setItems(x => [...x.slice(-3), { id, kind, text }])
    setTimeout(() => setItems(x => x.filter(i => i.id !== id)), kind === 'err' ? 8000 : 4000)
  }, [])
  const api = { ok: (t: string) => push('ok', t), err: (t: string) => push('err', t) }
  return (
    <T.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed inset-x-4 top-4 z-[60] ml-auto flex max-w-sm flex-col gap-2" aria-live="polite">
        {items.map(i => (
          <div key={i.id} role={i.kind === 'err' ? 'alert' : 'status'}
            className={`pointer-events-auto flex items-start gap-2.5 rounded-xl border-2 bg-white p-3 text-sm font-bold shadow-[0_10px_28px_rgba(0,0,0,.18)] ${i.kind === 'err' ? 'border-red' : 'border-black'}`}>
            {i.kind === 'err' ? <AlertTriangle size={18} className="mt-0.5 shrink-0 text-red" /> : <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-red" />}
            <span className="flex-1">{i.text}</span>
            <button type="button" aria-label="Dismiss" onClick={() => setItems(x => x.filter(y => y.id !== i.id))}><X size={16} /></button>
          </div>
        ))}
      </div>
    </T.Provider>
  )
}

/* ---------- modal (focus trap, Esc, backdrop) ---------- */
export function Modal({ title, onClose, children, busy = false, wide = false }: { title: string; onClose: () => void; children: ReactNode; busy?: boolean; wide?: boolean }) {
  const box = useRef<HTMLDivElement>(null)
  const opener = useRef<Element | null>(document.activeElement)
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const el = box.current
    el?.querySelector<HTMLElement>('input, select, textarea, button:not([data-close])')?.focus()
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onClose()
      if (e.key === 'Tab' && el) {
        const f = el.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [href]')
        if (!f.length) return
        const a = f[0], z = f[f.length - 1]
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus() }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus() }
      }
    }
    document.addEventListener('keydown', key)
    return () => { document.body.style.overflow = prev; document.removeEventListener('keydown', key); (opener.current as HTMLElement | null)?.focus?.() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busy])
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4" onMouseDown={e => { if (e.target === e.currentTarget && !busy) onClose() }}>
      <div ref={box} role="dialog" aria-modal="true" aria-label={title} className={`surface relative my-auto w-full overflow-hidden ${wide ? 'max-w-lg' : 'max-w-md'}`}>
        <div className="h-1.5 bg-red" />
        <div className="flex items-center justify-between gap-3 px-5 pt-4 sm:px-6">
          <h2 className="text-lg font-bold">{title}</h2>
          <button type="button" data-close onClick={onClose} disabled={busy} aria-label="Close" className="rounded-full p-1.5 hover:text-red disabled:opacity-40"><X size={20} /></button>
        </div>
        <div className="px-5 pb-5 pt-3 sm:px-6">{children}</div>
      </div>
    </div>
  )
}

export function ConfirmDialog({ title, message, confirmLabel = 'Delete', onConfirm, onCancel }: { title: string; message: ReactNode; confirmLabel?: string; onConfirm: () => Promise<void>; onCancel: () => void }) {
  const [busy, setBusy] = useState(false)
  return (
    <Modal title={title} onClose={onCancel} busy={busy}>
      <p className="text-sm">{message}</p>
      <div className="mt-5 flex flex-wrap justify-end gap-3">
        <button type="button" className="btn-o !px-5" onClick={onCancel} disabled={busy}>Cancel</button>
        <button type="button" className="btn !px-5" disabled={busy}
          onClick={async () => { setBusy(true); try { await onConfirm() } finally { setBusy(false) } }}>
          {busy ? <Loader2 size={16} className="animate-spin" /> : null} {confirmLabel}
        </button>
      </div>
    </Modal>
  )
}

/* ---------- small bits ---------- */
export const Spinner = ({ label = 'Loading…' }: { label?: string }) => (
  <div className="flex items-center justify-center gap-3 py-16 text-sm font-bold" role="status"><Loader2 className="animate-spin text-red" size={20} /> {label}</div>
)

export const EmptyState = ({ icon, title, text, action }: { icon: ReactNode; title: string; text?: string; action?: ReactNode }) => (
  <div className="surface mx-auto flex max-w-md flex-col items-center p-8 text-center">
    <span className="rounded-full border border-black p-4 text-red">{icon}</span>
    <h3 className="mt-4 text-lg font-bold">{title}</h3>
    {text && <p className="mt-1 text-sm">{text}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
)

export const ErrorState = ({ text, onRetry }: { text: string; onRetry?: () => void }) => (
  <div className="surface mx-auto flex max-w-md flex-col items-center border-red p-6 text-center" role="alert">
    <AlertTriangle className="text-red" size={28} />
    <p className="mt-2 text-sm font-bold text-red">{text}</p>
    {onRetry && <button type="button" className="btn mt-4" onClick={onRetry}>Try again</button>}
  </div>
)

export const StatusBadge = ({ status }: { status: string }) => {
  const cls = status === 'New' ? 'border-red bg-red text-white' : status === 'Contacted' ? 'border-black bg-white text-black' : 'border-black bg-black text-white'
  return <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${cls}`}>{status}</span>
}

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })

export const PageHead = ({ title, sub, actions }: { title: string; sub?: string; actions?: ReactNode }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
    <div>
      <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
      <span className="rule mt-2" />
      {sub && <p className="mt-2 text-sm">{sub}</p>}
    </div>
    {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
  </div>
)
