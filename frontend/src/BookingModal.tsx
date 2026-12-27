import { FormEvent, useEffect, useRef, useState } from 'react'
import { CalendarCheck, CheckCircle2, Loader2, MapPin, Phone, User, X } from 'lucide-react'
import { BookingErrors, submitBooking, validateBooking } from './lib/booking'

/** "Book Your Free Expert Session" popup. Real submission to Supabase; closes itself on success. */
export default function BookingModal({ open, onClose, onSuccess }: { open: boolean; onClose: () => void; onSuccess: () => void }) {
  // Mounted fresh every time it opens, so the form always starts empty without any reset effect.
  return open ? <BookingDialog onClose={onClose} onSuccess={onSuccess} /> : null
}

function BookingDialog({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [vals, setVals] = useState({ name: '', phone: '', location: '' })
  const [errors, setErrors] = useState<BookingErrors>({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  const dialog = useRef<HTMLDivElement>(null)
  const first = useRef<HTMLInputElement>(null)
  const opener = useRef<Element | null>(null)

  // Remember what had focus (restored on close), focus the first field, lock page scroll.
  useEffect(() => {
    opener.current = document.activeElement
    const t = setTimeout(() => first.current?.focus(), 30)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      clearTimeout(t)
      document.body.style.overflow = prevOverflow
      ;(opener.current as HTMLElement | null)?.focus?.()
    }
  }, [])

  // Escape closes; Tab stays inside the dialog.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) { onClose(); return }
      if (e.key !== 'Tab' || !dialog.current) return
      const f = dialog.current.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled])')
      if (!f.length) return
      const a = f[0], z = f[f.length - 1]
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus() }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [busy, onClose])

  const set = (k: keyof typeof vals) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setVals(v => ({ ...v, [k]: e.target.value }))
    if (errors[k]) setErrors(x => ({ ...x, [k]: undefined }))
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (busy) return
    const errs = validateBooking(vals)
    setErrors(errs); setFormError('')
    if (Object.keys(errs).length) return
    setBusy(true)
    const r = await submitBooking(vals)
    setBusy(false)
    if (r.ok) { onSuccess(); onClose() }
    else setFormError(r.message)
  }

  const fields: { k: keyof typeof vals; label: string; ph: string; Icon: typeof User; type: string; mode?: 'tel'; auto: string; max: number }[] = [
    { k: 'name', label: 'Full Name', ph: 'Enter your full name', Icon: User, type: 'text', auto: 'name', max: 80 },
    { k: 'phone', label: 'Contact Number', ph: 'Enter your mobile number', Icon: Phone, type: 'tel', mode: 'tel', auto: 'tel', max: 18 },
    { k: 'location', label: 'Preferred Location', ph: 'Enter your Preferred location', Icon: MapPin, type: 'text', auto: 'address-level2', max: 120 }
  ]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4" onMouseDown={e => { if (e.target === e.currentTarget && !busy) onClose() }}>
      <div ref={dialog} role="dialog" aria-modal="true" aria-labelledby="booking-title" className="surface relative my-auto w-full max-w-md overflow-hidden">
        <div className="h-1.5 w-full bg-red" />
        <button type="button" onClick={onClose} disabled={busy} aria-label="Close" className="absolute right-3 top-4 rounded-full p-2 text-black hover:text-red disabled:opacity-40">
          <X size={20} />
        </button>

        <form onSubmit={submit} noValidate className="px-5 pb-7 pt-6 text-center sm:px-8">
          <span className="mx-auto inline-flex rounded-full border border-black p-3 text-red"><CalendarCheck size={26} aria-hidden="true" /></span>
          <h2 id="booking-title" className="mt-3 text-xl font-bold sm:text-2xl">Book Your Free Expert Session</h2>
          <span className="rule mx-auto mt-3" />

          <div className="mt-6 space-y-4">
            {fields.map(({ k, label, ph, Icon, type, mode, auto, max }) => (
              <div key={k}>
                <label htmlFor={`bk-${k}`} className="mb-1.5 block text-xs font-bold uppercase tracking-[.14em]">{label}</label>
                <div className="relative">
                  <Icon size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-red" aria-hidden="true" />
                  <input
                    id={`bk-${k}`} ref={k === 'name' ? first : undefined}
                    type={type} inputMode={mode} autoComplete={auto} maxLength={max}
                    value={vals[k]} onChange={set(k)} placeholder={ph} disabled={busy}
                    aria-invalid={errors[k] ? true : undefined} aria-describedby={errors[k] ? `bk-${k}-err` : undefined}
                    className="inp px-10 text-center"
                  />
                </div>
                {errors[k] && <p id={`bk-${k}-err`} role="alert" className="mt-1.5 text-xs font-bold text-red">{errors[k]}</p>}
              </div>
            ))}
          </div>

          {formError && (
            <p role="alert" className="mt-4 rounded-xl border-2 border-red p-3 text-sm font-bold text-red">{formError}</p>
          )}

          <button type="submit" disabled={busy} className="btn mt-6 w-full !py-3 uppercase tracking-[.14em]">
            {busy ? <><Loader2 size={18} className="animate-spin" aria-hidden="true" /> Submitting…</> : 'SUBMIT'}
          </button>
          <p className="mt-3 text-[11px] font-medium">We use your details only to contact you about your free session.</p>
        </form>
      </div>
    </div>
  )
}

/** Confirmation shown after the popup closes. */
export const BookingToast = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  useEffect(() => {
    if (!open) return
    const t = setTimeout(onClose, 9000)
    return () => clearTimeout(t)
  }, [open, onClose])
  if (!open) return null
  return (
    <div role="status" aria-live="polite" className="fixed inset-x-4 top-4 z-50 mx-auto flex max-w-md items-start gap-3 rounded-2xl border-2 border-red bg-white p-4 shadow-[0_12px_32px_rgba(0,0,0,.18)]">
      <CheckCircle2 className="mt-0.5 shrink-0 text-red" size={22} aria-hidden="true" />
      <div className="flex-1 text-left">
        <p className="text-sm font-bold">Thank you! Your request has been received.</p>
        <p className="mt-0.5 text-xs font-medium">A NexHouz expert will call you soon to schedule your free session.</p>
      </div>
      <button type="button" onClick={onClose} aria-label="Dismiss" className="shrink-0 text-black hover:text-red"><X size={18} /></button>
    </div>
  )
}
