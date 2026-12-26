import { FormEvent, useCallback, useEffect, useRef, useState } from 'react'
import { Eye, EyeOff, ImagePlus, Loader2, Pencil, Plus, Trash2, Users } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { Avatar } from '../ui'
import { ConfirmDialog, EmptyState, ErrorState, Modal, PageHead, Spinner, useToast } from './common'
import { checkPhoto, removePhoto, uploadPhoto, uuid } from './photos'

export interface AdvisorRow {
  id: string; full_name: string; role_title: string; photo_url: string | null; photo_path: string | null
  is_published: boolean; created_at: string
}
const DEFAULT_ROLE = 'Real Estate Advisor'
const COLS = 'id,full_name,role_title,photo_url,photo_path,is_published,created_at'

/* ---------- add / edit form ---------- */
function AdvisorForm({ advisor, onClose, onSaved }: { advisor: AdvisorRow | null; onClose: () => void; onSaved: (a: AdvisorRow) => void }) {
  const toast = useToast()
  const editing = !!advisor
  const [name, setName] = useState(advisor?.full_name ?? '')
  const [role, setRole] = useState(advisor?.role_title ?? DEFAULT_ROLE)
  const [published, setPublished] = useState(advisor?.is_published ?? false)
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(advisor?.photo_url ?? null)
  const [removeCurrent, setRemoveCurrent] = useState(false)
  const [errs, setErrs] = useState<{ name?: string; role?: string; photo?: string }>({})
  const [formErr, setFormErr] = useState('')
  const [busy, setBusy] = useState(false)
  const pick = useRef<HTMLInputElement>(null)

  useEffect(() => () => { if (preview?.startsWith('blob:')) URL.revokeObjectURL(preview) }, [preview])

  const onFile = (f?: File) => {
    if (!f) return
    const m = checkPhoto(f)
    if (m) { setErrs(e => ({ ...e, photo: m })); return }
    setErrs(e => ({ ...e, photo: undefined }))
    if (preview?.startsWith('blob:')) URL.revokeObjectURL(preview)
    setFile(f); setPreview(URL.createObjectURL(f)); setRemoveCurrent(false)
  }
  const dropPhoto = () => {
    if (preview?.startsWith('blob:')) URL.revokeObjectURL(preview)
    setFile(null); setPreview(null); setRemoveCurrent(true)
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (busy || !supabase) return
    const n = name.trim(), r = role.trim()
    const x: typeof errs = {}
    if (n.length < 2 || n.length > 80) x.name = 'Full name must be 2 to 80 characters'
    if (r.length < 2 || r.length > 80) x.role = 'Role must be 2 to 80 characters'
    setErrs(x); setFormErr('')
    if (x.name || x.role) return

    setBusy(true)
    let uploaded: { path: string; url: string } | null = null
    try {
      const id = advisor?.id ?? uuid()
      if (file) uploaded = await uploadPhoto(id, file)

      if (!advisor) {
        const { data, error } = await supabase.from('advisor_profiles')
          .insert({ id, full_name: n, role_title: r, is_published: published, photo_url: uploaded?.url ?? null, photo_path: uploaded?.path ?? null })
          .select(COLS).single()
        if (error) throw new Error(error.message)
        toast.ok(`${n} was added${published ? ' and is now live on the website' : ' (unpublished)'}.`)
        onSaved(data as AdvisorRow)
      } else {
        const patch: Record<string, unknown> = { full_name: n, role_title: r, is_published: published }
        if (uploaded) { patch.photo_url = uploaded.url; patch.photo_path = uploaded.path }
        else if (removeCurrent) { patch.photo_url = null; patch.photo_path = null }
        const { data, error } = await supabase.from('advisor_profiles').update(patch).eq('id', advisor.id).select(COLS).single()
        if (error) throw new Error(error.message)
        if (uploaded || removeCurrent) await removePhoto(advisor.photo_path)      // old file is no longer referenced
        toast.ok(`${n} was updated.`)
        onSaved(data as AdvisorRow)
      }
      onClose()
    } catch (ex) {
      if (uploaded) await removePhoto(uploaded.path)                             // do not leave an orphan upload behind
      setFormErr(ex instanceof Error ? ex.message : 'Something went wrong. Please try again.')
    } finally { setBusy(false) }
  }

  return (
    <Modal title={editing ? 'Edit advisor' : 'Add advisor'} onClose={onClose} busy={busy} wide>
      <form onSubmit={submit} noValidate className="space-y-4">
        <div className="flex flex-col items-center gap-3">
          <Avatar src={preview ?? undefined} className="h-28 w-28 rounded-full border-2 border-red" />
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" className="btn-o !px-4 !py-2 text-xs" onClick={() => pick.current?.click()} disabled={busy}>
              <ImagePlus size={15} aria-hidden="true" /> {preview ? 'Replace photo' : 'Upload photo'}
            </button>
            {preview && <button type="button" className="btn-o !px-4 !py-2 text-xs" onClick={dropPhoto} disabled={busy}><Trash2 size={15} aria-hidden="true" /> Remove photo</button>}
          </div>
          <input ref={pick} type="file" accept="image/jpeg,image/png,image/webp" hidden aria-label="Advisor photograph"
            onChange={e => { onFile(e.target.files?.[0]); e.target.value = '' }} />
          <p className="text-[11px] font-medium">JPG, PNG or WebP · up to 2 MB · square photos look best</p>
          {errs.photo && <p role="alert" className="text-xs font-bold text-red">{errs.photo}</p>}
        </div>

        <div>
          <label htmlFor="adv-name" className="mb-1.5 block text-xs font-bold uppercase tracking-[.14em]">Full name</label>
          <input id="adv-name" className="inp" value={name} maxLength={80} onChange={e => setName(e.target.value)} disabled={busy}
            aria-invalid={errs.name ? true : undefined} placeholder="e.g. Priya Sharma" />
          {errs.name && <p role="alert" className="mt-1 text-xs font-bold text-red">{errs.name}</p>}
        </div>
        <div>
          <label htmlFor="adv-role" className="mb-1.5 block text-xs font-bold uppercase tracking-[.14em]">Role / designation</label>
          <input id="adv-role" className="inp" value={role} maxLength={80} onChange={e => setRole(e.target.value)} disabled={busy}
            aria-invalid={errs.role ? true : undefined} placeholder={DEFAULT_ROLE} />
          {errs.role && <p role="alert" className="mt-1 text-xs font-bold text-red">{errs.role}</p>}
        </div>

        <div className="flex items-center justify-between gap-4 rounded-xl border border-black p-3">
          <div>
            <p id="pub-l" className="text-sm font-bold">Publish on website</p>
            <p className="text-xs">{published ? 'Visible on the public Our Advisors page.' : 'Hidden from the public website.'}</p>
          </div>
          <button type="button" role="switch" aria-checked={published} aria-labelledby="pub-l" disabled={busy} onClick={() => setPublished(p => !p)}
            className={`relative h-7 w-12 shrink-0 rounded-full border-2 border-black transition ${published ? 'bg-red' : 'bg-white'}`}>
            <span className={`absolute top-0.5 h-5 w-5 rounded-full border border-black bg-white transition-all ${published ? 'left-[22px]' : 'left-0.5'}`} />
          </button>
        </div>

        {formErr && <p role="alert" className="rounded-xl border-2 border-red p-3 text-sm font-bold text-red">{formErr}</p>}
        <div className="flex justify-end gap-3 pt-1">
          <button type="button" className="btn-o !px-5" onClick={onClose} disabled={busy}>Cancel</button>
          <button type="submit" className="btn !px-6" disabled={busy}>
            {busy ? <><Loader2 size={16} className="animate-spin" aria-hidden="true" /> Saving…</> : editing ? 'Save changes' : 'Add advisor'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

/* ---------- page ---------- */
export default function Advisors() {
  const toast = useToast()
  const [rows, setRows] = useState<AdvisorRow[] | null>(null)
  const [err, setErr] = useState('')
  const [form, setForm] = useState<{ advisor: AdvisorRow | null } | null>(null)
  const [del, setDel] = useState<AdvisorRow | null>(null)
  const [busyId, setBusyId] = useState('')

  const load = useCallback(async () => {
    if (!supabase) return
    setErr('')
    const { data, error } = await supabase.from('advisor_profiles').select(COLS).order('full_name')
    if (error) setErr(error.message); else setRows(data as AdvisorRow[])
  }, [])
  useEffect(() => { load() }, [load])

  const upsertRow = (a: AdvisorRow) =>
    setRows(rs => { const o = rs ?? []; const i = o.findIndex(x => x.id === a.id); const n = i < 0 ? [...o, a] : o.map(x => x.id === a.id ? a : x); return n.sort((p, q) => p.full_name.localeCompare(q.full_name)) })

  const toggle = async (a: AdvisorRow) => {
    if (!supabase) return
    setBusyId(a.id)
    const { data, error } = await supabase.from('advisor_profiles').update({ is_published: !a.is_published }).eq('id', a.id).select(COLS).single()
    setBusyId('')
    if (error) { toast.err(`Could not update ${a.full_name}: ${error.message}`); return }
    upsertRow(data as AdvisorRow)
    toast.ok(`${a.full_name} is now ${data.is_published ? 'published' : 'unpublished'}.`)
  }

  const remove = async (a: AdvisorRow) => {
    if (!supabase) return
    const { error, count } = await supabase.from('advisor_profiles').delete({ count: 'exact' }).eq('id', a.id)
    if (error || !count) { toast.err(`Could not delete ${a.full_name}${error ? `: ${error.message}` : '.'}`); setDel(null); return }
    await removePhoto(a.photo_path)
    setRows(rs => (rs ?? []).filter(x => x.id !== a.id))
    setDel(null)
    toast.ok(`${a.full_name} was deleted.`)
  }

  const published = rows?.filter(r => r.is_published).length ?? 0

  return (
    <>
      <PageHead title="Manage Advisors"
        sub={rows ? `${rows.length} advisor${rows.length === 1 ? '' : 's'} · ${published} published · ${rows.length - published} unpublished` : undefined}
        actions={<button type="button" className="btn !px-5" onClick={() => setForm({ advisor: null })}><Plus size={17} aria-hidden="true" /> Add advisor</button>} />

      {err ? <ErrorState text={`Could not load advisors: ${err}`} onRetry={load} />
        : !rows ? <Spinner label="Loading advisors…" />
        : rows.length === 0 ? (
          <EmptyState icon={<Users size={30} />} title="No advisors yet" text="Add your first advisor. Published advisors appear on the public Our Advisors page."
            action={<button type="button" className="btn" onClick={() => setForm({ advisor: null })}><Plus size={17} /> Add advisor</button>} />
        ) : (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {rows.map(a => (
              <li key={a.id} className="surface flex flex-col overflow-hidden">
                <div className="flex items-center gap-4 p-4">
                  <Avatar src={a.photo_url ?? undefined} name={a.full_name} className="h-20 w-20 shrink-0 rounded-full border-2 border-black" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-base font-bold">{a.full_name}</p>
                    <p className="truncate text-xs font-bold text-red">{a.role_title}</p>
                    <span className={`mt-2 inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${a.is_published ? 'border-red bg-red text-white' : 'border-black bg-white text-black'}`}>
                      {a.is_published ? 'Published' : 'Unpublished'}
                    </span>
                  </div>
                </div>
                <div className="mt-auto grid grid-cols-3 divide-x divide-black border-t border-black text-xs font-bold">
                  <button type="button" onClick={() => setForm({ advisor: a })} className="flex items-center justify-center gap-1.5 py-3 hover:text-red" aria-label={`Edit ${a.full_name}`}><Pencil size={15} aria-hidden="true" /> Edit</button>
                  <button type="button" onClick={() => toggle(a)} disabled={busyId === a.id} className="flex items-center justify-center gap-1.5 py-3 hover:text-red disabled:opacity-50"
                    aria-label={`${a.is_published ? 'Unpublish' : 'Publish'} ${a.full_name}`}>
                    {busyId === a.id ? <Loader2 size={15} className="animate-spin" /> : a.is_published ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
                    {a.is_published ? 'Unpublish' : 'Publish'}
                  </button>
                  <button type="button" onClick={() => setDel(a)} className="flex items-center justify-center gap-1.5 py-3 hover:text-red" aria-label={`Delete ${a.full_name}`}><Trash2 size={15} aria-hidden="true" /> Delete</button>
                </div>
              </li>
            ))}
          </ul>
        )}

      {form && <AdvisorForm advisor={form.advisor} onClose={() => setForm(null)} onSaved={upsertRow} />}
      {del && <ConfirmDialog title="Delete advisor?" confirmLabel="Delete advisor"
        message={<>Permanently delete <strong>{del.full_name}</strong> and their photograph? This cannot be undone. To hide them without deleting, use <strong>Unpublish</strong> instead.</>}
        onCancel={() => setDel(null)} onConfirm={() => remove(del)} />}
    </>
  )
}
