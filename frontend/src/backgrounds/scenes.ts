/**
 * Background registry. EXACTLY ONE image per page, never shared between pages.
 *
 *  landing   : public/backgrounds/landing-*.jpg (static, so it can be preloaded). Shown in full colour; all other pages stay white.
 *  links     : src/assets/backgrounds/links-*.jpg
 *  advisors  : src/assets/backgrounds/advisors-*.jpg   (also advisor profiles)
 *  contact   : src/assets/backgrounds/contact-*.jpg
 *  portal    : src/assets/backgrounds/portal-*.jpg     (employee portal, auth screens, dashboard)
 *
 * A page whose file does not exist stays plain white: no placeholder or borrowed image is ever used.
 */
export type PageId = 'landing' | 'links' | 'advisors' | 'contact' | 'portal'

export interface PageImage { src: string; srcSet?: string }

export const LANDING_IMAGE: PageImage = {
  src: '/backgrounds/landing-1777.jpg',
  srcSet: '/backgrounds/landing-800.jpg 800w, /backgrounds/landing-1777.jpg 1777w',
}

const files = import.meta.glob('../assets/backgrounds/*.{jpg,jpeg,png,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

const sets: Partial<Record<PageId, Record<string, string>>> = {}
for (const [path, url] of Object.entries(files)) {
  const m = path.split('/').pop()!.match(/^(links|advisors|contact|portal)(?:-(800|1600))?\.(?:jpe?g|png|webp)$/)
  if (m) (sets[m[1] as PageId] ??= {})[m[2] || 'single'] = url
}

export const pageFor = (pathname: string): PageId => {
  const p = pathname.replace(/\/+$/, '') || '/'
  if (p === '/') return 'landing'
  if (p.startsWith('/employee')) return 'portal'
  if (p.startsWith('/links')) return 'links'
  if (p.startsWith('/advisors')) return 'advisors'
  if (p.startsWith('/contact')) return 'contact'
  return 'portal'
}

/** The page's own image, or null (page stays white). */
export function imageFor(page: PageId): PageImage | null {
  if (page === 'landing') return LANDING_IMAGE
  const s = sets[page]
  if (!s) return null
  const big = s['1600'] || s.single || s['800']
  return { src: big, srcSet: s['1600'] && s['800'] ? `${s['800']} 800w, ${s['1600']} 1600w` : undefined }
}
