import { supabase } from '../lib/supabase'

export const BUCKET = 'avatars'
export const MAX_BYTES = 2 * 1024 * 1024
const TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }

export const checkPhoto = (f: File): string | null => {
  if (!TYPES[f.type]) return 'Photo must be a JPG, PNG or WebP image.'
  if (f.size > MAX_BYTES) return 'Photo must be 2 MB or smaller.'
  return null
}

/** Browser-safe UUID (crypto.randomUUID needs a secure context; localhost and https are fine, this is the fallback). */
export const uuid = (): string => {
  const c: Crypto = globalThis.crypto
  if (typeof c.randomUUID === 'function') return c.randomUUID()
  const b = c.getRandomValues(new Uint8Array(16))
  b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80
  const h = Array.from(b, (x: number) => x.toString(16).padStart(2, '0')).join('')
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`
}

/** Uploads under advisors/<advisorId>/<timestamp>.<ext>. A new file name every time, so browsers never show a stale photo. */
export async function uploadPhoto(advisorId: string, file: File): Promise<{ path: string; url: string }> {
  if (!supabase) throw new Error('Supabase is not configured.')
  const path = `advisors/${advisorId}/${Date.now()}.${TYPES[file.type]}`
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type, cacheControl: '31536000', upsert: false })
  if (error) throw new Error(`Photo upload failed: ${error.message}`)
  return { path, url: supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl }
}

/** Best effort: a leftover file is harmless, so failures here never block the admin. */
export async function removePhoto(path?: string | null) {
  if (!supabase || !path) return
  try { await supabase.storage.from(BUCKET).remove([path]) } catch { /* ignore */ }
}
