import { useEffect, useState } from 'react'
import { PageId, PageImage, imageFor } from './scenes'
import LandingScene from './LandingScene'

const useReducedMotion = () => {
  const [r, setR] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setR(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return r
}

/**
 * Fixed full-screen background for one page. The landing page shows the Hyderabad scene as separate animated
 * layers (see LandingScene); other pages with a photo use grayscale + Ken Burns + a white wash. No image -> plain white.
 * The element is keyed by page, so it only changes when the user moves to a different page group.
 */
export default function BackgroundLayer({ page }: { page: PageId }) {
  const img: PageImage | null = imageFor(page)
  const reduced = useReducedMotion()
  return (
    <div className="bg-root" aria-hidden="true" data-page={page} data-image={img ? 'true' : 'false'}>
      {img && page === 'landing' && <LandingScene img={img} animate={!reduced} />}
      {img && page !== 'landing' && (
        <img
          className={`bg-media ${reduced ? '' : 'bg-kb'}`}
          src={img.src}
          srcSet={img.srcSet}
          sizes="100vw"
          alt=""
          decoding="async"
          loading="lazy"
        />
      )}
      {img && page !== 'landing' && <div className="bg-red-tint" />}
      {img && page !== 'landing' && <div className="bg-wash" />}
    </div>
  )
}
