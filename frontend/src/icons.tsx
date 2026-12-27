// Solid brand-style icons (lucide has only outline versions of these). Cut-outs are white to match the white cards.
type P = { size?: number; className?: string }
const C = '#FFFFFF'
const S = ({ size = 24, className, children }: P & { children: React.ReactNode }) => <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">{children}</svg>
export const Linkedin = (p: P) => <S {...p}><rect width="24" height="24" rx="4" fill="currentColor"/><path fill={C} d="M4.5 9.5h3v10h-3zM6 4.5a1.75 1.75 0 1 1 0 3.5 1.75 1.75 0 0 1 0-3.5zM10 9.5h2.9v1.4c.5-.9 1.6-1.6 3.1-1.6 3 0 3.5 2 3.5 4.5v5.7h-3v-5c0-1.2 0-2.6-1.7-2.6S13 14.3 13 15.5v4h-3z"/></S>
export const Youtube = (p: P) => <S {...p}><rect x="1" y="4" width="22" height="16" rx="5" fill="currentColor"/><path fill={C} d="M10 8.5v7l6-3.5z"/></S>
export const Facebook = (p: P) => <S {...p}><circle cx="12" cy="12" r="11" fill="currentColor"/><path fill={C} d="M13.2 21v-7h2.4l.4-2.8h-2.8V9.5c0-.8.3-1.4 1.4-1.4H16V5.6c-.3 0-1.1-.1-2.1-.1-2.1 0-3.5 1.3-3.5 3.6v2.1H8v2.8h2.4v7z"/></S>
export const Twitter = (p: P) => <S {...p}><path fill="currentColor" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></S>
