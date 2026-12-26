import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BellRing, CalendarCheck, EyeOff, Globe, RefreshCw, Users } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { ErrorState, PageHead, Spinner, StatusBadge, fmtDate } from './common'

interface Counts { advisors: number; published: number; unpublished: number; bookings: number; fresh: number }
interface Recent { id: string; full_name: string; phone: string; location: string; status: string; created_at: string }

export default function Dashboard() {
  const [c, setC] = useState<Counts | null>(null)
  const [recent, setRecent] = useState<Recent[]>([])
  const [err, setErr] = useState('')

  const load = useCallback(async () => {
    if (!supabase) return
    setErr('')
    const head = (t: string) => supabase!.from(t).select('id', { count: 'exact', head: true })
    const [a, p, b, n, r] = await Promise.all([
      head('advisor_profiles'),
      head('advisor_profiles').eq('is_published', true),
      head('booking_enquiries'),
      head('booking_enquiries').eq('status', 'New'),
      supabase.from('booking_enquiries').select('id,full_name,phone,location,status,created_at').order('created_at', { ascending: false }).limit(5)
    ])
    const bad = [a, p, b, n, r].find(x => x.error)
    if (bad?.error) { setErr(bad.error.message); return }
    const total = a.count ?? 0, pub = p.count ?? 0
    setC({ advisors: total, published: pub, unpublished: total - pub, bookings: b.count ?? 0, fresh: n.count ?? 0 })
    setRecent((r.data || []) as Recent[])
  }, [])

  useEffect(() => { load() }, [load])

  if (err) return <ErrorState text={`Could not load the dashboard: ${err}`} onRetry={load} />
  if (!c) return <Spinner />

  const cards = [
    { label: 'Total advisor profiles', value: c.advisors, Icon: Users, to: '/admin/advisors' },
    { label: 'Published advisors', value: c.published, Icon: Globe, to: '/admin/advisors' },
    { label: 'Unpublished advisors', value: c.unpublished, Icon: EyeOff, to: '/admin/advisors' },
    { label: 'Total booking enquiries', value: c.bookings, Icon: CalendarCheck, to: '/admin/bookings' },
    { label: 'New booking enquiries', value: c.fresh, Icon: BellRing, to: '/admin/bookings', hot: c.fresh > 0 }
  ]

  return (
    <>
      <PageHead title="Dashboard" sub="A quick overview of your advisors and booking enquiries."
        actions={<button type="button" onClick={load} className="btn-o !px-4 !py-2"><RefreshCw size={16} aria-hidden="true" /> Refresh</button>} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(({ label, value, Icon, to, hot }) => (
          <Link key={label} to={to} className={`surface group flex items-center gap-4 p-5 transition hover:-translate-y-1 hover:border-red ${hot ? '!border-red' : ''}`}>
            <span className={`rounded-full border p-3 ${hot ? 'border-red bg-red text-white' : 'border-black text-red'}`}><Icon size={22} aria-hidden="true" /></span>
            <span>
              <span className="block text-3xl font-bold leading-none">{value}</span>
              <span className="mt-1.5 block text-xs font-bold uppercase tracking-wider">{label}</span>
            </span>
          </Link>
        ))}
      </div>

      <section className="mt-8" aria-labelledby="recent-h">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="recent-h" className="text-lg font-bold">Latest enquiries</h2>
          <Link to="/admin/bookings" className="text-sm font-bold hover:text-red">View all &rarr;</Link>
        </div>
        {recent.length === 0 ? (
          <p className="surface p-6 text-center text-sm">No booking enquiries yet. They will appear here as visitors submit the form.</p>
        ) : (
          <ul className="surface divide-y divide-black overflow-hidden">
            {recent.map(r => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">{r.full_name}</p>
                  <p className="truncate text-xs">{r.location} · {fmtDate(r.created_at)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <a href={`tel:+91${r.phone}`} className="text-sm font-bold hover:text-red">+91 {r.phone}</a>
                  <StatusBadge status={r.status} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}
