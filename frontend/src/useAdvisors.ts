import { useCallback, useEffect, useState } from 'react'
import { ADVISORS, Advisor } from './data'
import { supabase } from './lib/supabase'

/**
 * Public advisors. With Supabase configured they come from the `advisors` VIEW, which contains only PUBLISHED
 * advisors and only public-safe columns (no email, no mobile). Without Supabase (local preview) the sample data is used.
 * The list is re-read when the tab becomes visible again, so publishing / unpublishing in the admin portal shows up quickly.
 */
export function useAdvisors() {
  const [list, setList] = useState<Advisor[]>(supabase ? [] : ADVISORS)
  const [loading, setLoading] = useState(!!supabase)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    if (!supabase) return
    const { data, error } = await supabase.from('advisors').select('id,name,role,photo_url,links').order('name')
    if (error) { setError(error.message); setLoading(false); return }
    setError('')
    setList((data || []).map((r: any) => ({
      id: r.id, name: r.name, role: r.role || 'Real Estate Advisor', photo: r.photo_url || undefined, links: r.links || {}
    })))
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
    const onVisible = () => { if (document.visibilityState === 'visible') load() }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [load])

  return { list, loading, error }
}
