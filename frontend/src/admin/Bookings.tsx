import { useCallback, useEffect, useMemo, useState } from 'react'
import { CalendarCheck, MapPin, Phone, RefreshCw, Search, Trash2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { ConfirmDialog, EmptyState, ErrorState, PageHead, Spinner, StatusBadge, fmtDate, useToast } from './common'

export const STATUSES = ['New', 'Contacted', 'Completed'] as const
type Status = typeof STATUSES[number]
interface Row { id: string; full_name: string; phone: string; location: string; status: Status; created_at: string }

export default function Bookings() {
  const toast = useToast()
  const [rows, setRows] = useState<Row[] | null>(null)
  const [err, setErr] = useState('')
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState<'All' | Status>('All')
  const [del, setDel] = useState<Row | null>(null)
  const [busyId, setBusyId] = useState('')

  const load = useCallback(async () => {
    if (!supabase) return
    setErr('')
    const { data, error } = await supabase.from('booking_enquiries').select('id,full_name,phone,location,status,created_at').order('created_at', { ascending: false }).limit(2000)
    if (error) setErr(error.message); else setRows(data as Row[])
  }, [])
  useEffect(() => { load() }, [load])

  const counts = useMemo(() => {
    const c: Record<string, number> = { All: rows?.length ?? 0, New: 0, Contacted: 0, Completed: 0 }
    rows?.forEach(r => { c[r.status] += 1 })
    return c
  }, [rows])

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase()
    // Phone numbers are matched only when the search itself looks like a number (so "Place 1" never matches phones).
    const digits = s.replace(/[\s+\-()]/g, '').replace(/^91(?=\d{10})/, '')
    const numeric = /^\d{3,}$/.test(digits)
    return (rows ?? []).filter(r =>
      (filter === 'All' || r.status === filter) &&
      (!s || r.full_name.toLowerCase().includes(s) || r.location.toLowerCase().includes(s) || (numeric && r.phone.includes(digits))))
  }, [rows, q, filter])

  const setStatus = async (r: Row, status: Status) => {
    if (!supabase || status === r.status) return
    setBusyId(r.id)
    const { error, count } = await supabase.from('booking_enquiries').update({ status }, { count: 'exact' }).eq('id', r.id)
    setBusyId('')
    if (error || !count) { toast.err(`Could not update status${error ? `: ${error.message}` : '.'}`); return }
    setRows(rs => (rs ?? []).map(x => x.id === r.id ? { ...x, status } : x))
    toast.ok(`${r.full_name} marked ${status}.`)
  }

  const remove = async (r: Row) => {
    if (!supabase) return
    const { error, count } = await supabase.from('booking_enquiries').delete({ count: 'exact' }).eq('id', r.id)
    setDel(null)
    if (error || !count) { toast.err(`Could not delete enquiry${error ? `: ${error.message}` : '.'}`); return }
    setRows(rs => (rs ?? []).filter(x => x.id !== r.id))
    toast.ok('Enquiry deleted.')
  }

  const StatusSelect = ({ r }: { r: Row }) => (
    <select aria-label={`Status for ${r.full_name}`} value={r.status} disabled={busyId === r.id} onChange={e => setStatus(r, e.target.value as Status)}
      className="rounded-lg border border-black bg-white px-2 py-1.5 text-xs font-bold outline-none focus:border-red disabled:opacity-50">
      {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
    </select>
  )

  return (
    <>
      <PageHead title="Booking Enquiries" sub="Free expert session requests submitted from the website."
        actions={<button type="button" onClick={load} className="btn-o !px-4 !py-2"><RefreshCw size={16} aria-hidden="true" /> Refresh</button>} />

      {err ? <ErrorState text={`Could not load enquiries: ${err}`} onRetry={load} />
        : !rows ? <Spinner label="Loading enquiries…" />
        : (
          <>
            <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative w-full lg:max-w-sm">
                <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-red" aria-hidden="true" />
                <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search name, phone or location" aria-label="Search enquiries" className="inp pl-10" />
              </div>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
                {(['All', ...STATUSES] as const).map(s => (
                  <button key={s} type="button" aria-pressed={filter === s} onClick={() => setFilter(s)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${filter === s ? 'border-red bg-red text-white' : 'border-black bg-white hover:border-red hover:text-red'}`}>
                    {s} ({counts[s]})
                  </button>
                ))}
              </div>
            </div>

            {rows.length === 0 ? (
              <EmptyState icon={<CalendarCheck size={30} />} title="No enquiries yet" text="When a visitor books a free expert session, it will appear here." />
            ) : shown.length === 0 ? (
              <EmptyState icon={<Search size={30} />} title="No matching enquiries" text="Try a different search or filter."
                action={<button type="button" className="btn-o" onClick={() => { setQ(''); setFilter('All') }}>Clear filters</button>} />
            ) : (
              <>
                {/* desktop table */}
                <div className="surface hidden overflow-x-auto md:block">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-black text-xs uppercase tracking-wider">
                      <tr><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Contact number</th><th className="px-4 py-3">Location</th><th className="px-4 py-3">Submitted</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right"><span className="sr-only">Actions</span></th></tr>
                    </thead>
                    <tbody className="divide-y divide-black">
                      {shown.map(r => (
                        <tr key={r.id}>
                          <td className="px-4 py-3 font-bold">{r.full_name}</td>
                          <td className="px-4 py-3"><a href={`tel:+91${r.phone}`} className="inline-flex items-center gap-1.5 font-bold hover:text-red"><Phone size={14} aria-hidden="true" /> +91 {r.phone}</a></td>
                          <td className="px-4 py-3">{r.location}</td>
                          <td className="whitespace-nowrap px-4 py-3 text-xs">{fmtDate(r.created_at)}</td>
                          <td className="px-4 py-3"><div className="flex items-center gap-2"><StatusBadge status={r.status} /><StatusSelect r={r} /></div></td>
                          <td className="px-4 py-3 text-right"><button type="button" onClick={() => setDel(r)} aria-label={`Delete enquiry from ${r.full_name}`} className="rounded-full p-2 hover:text-red"><Trash2 size={17} /></button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {/* mobile cards */}
                <ul className="space-y-3 md:hidden">
                  {shown.map(r => (
                    <li key={r.id} className="surface p-4">
                      <div className="flex items-start justify-between gap-3">
                        <p className="font-bold">{r.full_name}</p><StatusBadge status={r.status} />
                      </div>
                      <a href={`tel:+91${r.phone}`} className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold hover:text-red"><Phone size={14} aria-hidden="true" /> +91 {r.phone}</a>
                      <p className="mt-1 flex items-center gap-1.5 text-sm"><MapPin size={14} className="text-red" aria-hidden="true" /> {r.location}</p>
                      <p className="mt-1 text-xs">{fmtDate(r.created_at)}</p>
                      <div className="mt-3 flex items-center justify-between gap-3 border-t border-black pt-3">
                        <StatusSelect r={r} />
                        <button type="button" onClick={() => setDel(r)} className="inline-flex items-center gap-1.5 text-xs font-bold hover:text-red"><Trash2 size={15} /> Delete</button>
                      </div>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs">Showing {shown.length} of {rows.length}</p>
              </>
            )}
          </>
        )}

      {del && <ConfirmDialog title="Delete enquiry?" confirmLabel="Delete enquiry"
        message={<>Permanently delete the enquiry from <strong>{del.full_name}</strong> (+91 {del.phone})? This cannot be undone.</>}
        onCancel={() => setDel(null)} onConfirm={() => remove(del)} />}
    </>
  )
}
