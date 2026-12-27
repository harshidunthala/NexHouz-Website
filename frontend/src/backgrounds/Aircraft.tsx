import { CSSProperties, useEffect, useState } from 'react'

/**
 * Up to three distant passenger aircraft crossing the sky. Each one is a small SVG airliner with a contrail,
 * moved only with a CSS transform animation (compositor only, no JavaScript per frame).
 *
 * Every aircraft enters from the left edge, flies up and to the right on its own slope / speed / delay, and
 * stays ABOVE the landing-page content: its altitude is calculated from where the logo / heading / buttons
 * really are on this screen, so it can never cross them. If a screen is too short to leave clear sky above
 * the content (for example a phone held sideways), no aircraft are shown.
 */
interface Spec { scale: number; frac: number; slope: number; speed: number; delay: number; exitSlope: number }

const SPECS: Spec[] = [
  { scale: 1.0, frac: 0.78, slope: -0.14, speed: 0.0135, delay: 4, exitSlope: -0.24 },     // nearest, biggest
  { scale: 0.78, frac: 0.42, slope: -0.09, speed: 0.0108, delay: 52, exitSlope: -0.30 },
  { scale: 0.64, frac: 0.12, slope: -0.18, speed: 0.0158, delay: 108, exitSlope: -0.36 }  // farthest, smallest, fastest
]
const CROSS = 0.62                                         // share of each cycle spent crossing; the rest is waiting off-screen

interface Flight { pw: number; x0: number; y0: number; x1: number; y1: number; rot: number; dur: number; delay: number }

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

/** Top / left edge of the real landing content (logo, heading, buttons, cards). */
function measureContent() {
  const els = document.querySelectorAll<HTMLElement>('.landing-hero img, .landing-hero h1, .landing-hero a, .landing-hero button')
  if (!els.length) return null
  let top = Infinity, left = Infinity
  els.forEach(e => {
    const b = e.getBoundingClientRect()
    if (b.width === 0 && b.height === 0) return
    top = Math.min(top, b.top); left = Math.min(left, b.left)
  })
  return Number.isFinite(top) ? { top, left } : null
}

/**
 * Two flight modes, chosen per screen:
 *  A) clear sky ABOVE the content: fly in from the left on a gentle climb and carry on over the top of the logo.
 *  B) content reaches nearly to the top (short laptop windows): fly through the open sky at the left, over the Buddha
 *     statue, climbing more steeply and leaving through the top edge before reaching the content column.
 * If neither is possible (phone held sideways) no aircraft are shown.
 */
function plan(): Flight[] {
  const ui = measureContent()
  if (!ui) return []
  const vw = window.innerWidth
  const base = clamp(vw * 0.046, 44, 92)
  const flights: Flight[] = []
  SPECS.forEach((s, i) => {
    const pw = base * s.scale
    const half = pw * 0.26                                   // how far the aircraft reaches above / below its centre line
    const yMax = ui.top - 26 - half                          // lowest allowed centre line at the left edge of the content
    const yMin = 14 + half
    const x0 = -6 * pw
    let x1: number, at: (x: number) => number, slope: number

    if (yMax - yMin >= 22) {                                 // mode A
      const yL = yMin + s.frac * (yMax - yMin)
      slope = s.slope
      x1 = vw + 2 * pw
      at = x => yL + slope * (x - ui.left)                   // climbing line: lowest on the left, so clear of the content
    } else if (ui.left >= vw * 0.22) {                       // mode B
      slope = s.exitSlope
      const ex = ui.left - 36 - pw * 0.5 - (1 - s.frac) * 0.18 * ui.left   // x where it leaves through the top edge
      const ey = -pw * 0.6
      x1 = ex + 40
      at = x => ey + slope * (x - ex)
    } else return                                            // no clear sky for this screen

    const speed = clamp(vw * s.speed, 9, 32)                 // px per second, scaled to the screen width
    flights.push({
      pw, x0, y0: at(x0), x1, y1: at(x1), rot: (Math.atan(slope) * 180) / Math.PI,
      dur: Math.round((x1 - x0) / speed / CROSS), delay: s.delay
    })
  })
  return flights
}

export default function Aircraft() {
  const [flights, setFlights] = useState<Flight[]>([])

  useEffect(() => {
    const update = () => setFlights(plan())
    update()
    const t1 = setTimeout(update, 1500)                      // after the page's own entrance animation has finished
    const t2 = setTimeout(update, 4000)
    window.addEventListener('resize', update)
    window.addEventListener('orientationchange', update)
    const hero = document.querySelector('.landing-hero')
    const ro = hero && 'ResizeObserver' in window ? new ResizeObserver(update) : null
    if (hero && ro) ro.observe(hero)
    return () => {
      clearTimeout(t1); clearTimeout(t2)
      window.removeEventListener('resize', update)
      window.removeEventListener('orientationchange', update)
      ro?.disconnect()
    }
  }, [])

  if (!flights.length) return null

  return (
    <div className="lx-planes" data-testid="aircraft-layer">
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="lx-fus" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fffaf0" /><stop offset=".55" stopColor="#efe1c6" /><stop offset="1" stopColor="#b9ab92" />
          </linearGradient>
          <linearGradient id="lx-wing" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#8d929c" /><stop offset="1" stopColor="#565a64" />
          </linearGradient>
          <g id="lx-plane-art">
            <path d="M96 27 L50 9.5 L60 7.8 L118 25 Z" fill="#4d515a" />
            <path d="M27 28 L9 18.5 L15.5 17.3 L38 26.5 Z" fill="#5a5e68" />
            <ellipse cx="84" cy="17.8" rx="7" ry="2.6" fill="#6c707a" />
            <path d="M25 28 L18.5 9.5 L29.5 10.4 L45 26.5 Z" fill="#d71920" />
            <path d="M25 28 L18.5 9.5 L21.5 9.8 L30 27.2 Z" fill="#a8121a" />
            <path d="M10 33 C10 29 26 26.6 60 26 L158 23.6 C178 23.2 192 26 197 30.4 C192 34.4 178 37.2 158 37.6 L60 38.4 C28 39 10 37.4 10 33 Z" fill="url(#lx-fus)" />
            <path d="M70 29.6 L168 27.6" stroke="#4b4f58" strokeOpacity=".45" strokeWidth="1.3" strokeLinecap="round" strokeDasharray="2.2 1.6" fill="none" />
            <path d="M176 27.3 C184 27.6 190 28.6 194 30" stroke="#3a3d45" strokeOpacity=".55" strokeWidth="1.4" fill="none" strokeLinecap="round" />
            <path d="M30 36 L11 43.5 L20 44.6 L44 37.6 Z" fill="#8a8e98" />
            <path d="M104 37 L60 56.5 L72 58.5 L134 38.4 Z" fill="url(#lx-wing)" />
            <path d="M104 37 L60 56.5 L63 57 L108 38 Z" fill="#a6aab3" fillOpacity=".7" />
            <ellipse cx="101" cy="45.4" rx="10.5" ry="4.3" fill="#c9ccd3" />
            <ellipse cx="110" cy="45.2" rx="2.6" ry="3.5" fill="#43464e" />
            <ellipse cx="98" cy="46.6" rx="9" ry="2.4" fill="#8f939c" />
          </g>
        </defs>
      </svg>
      {flights.map((f, i) => (
        <div
          key={i}
          className="lx-plane"
          data-plane={i + 1}
          style={{
            '--pw': `${f.pw}px`, '--x0': `${f.x0}px`, '--y0': `${f.y0}px`, '--x1': `${f.x1}px`, '--y1': `${f.y1}px`,
            '--rot': `${f.rot}deg`, '--dur': `${f.dur}s`, '--delay': `${f.delay}s`
          } as CSSProperties}
        >
          <div className="lx-plane-inner">
            <span className="lx-trail" />
            <svg viewBox="0 0 200 64" aria-hidden="true" focusable="false"><use href="#lx-plane-art" /></svg>
          </div>
        </div>
      ))}
    </div>
  )
}
