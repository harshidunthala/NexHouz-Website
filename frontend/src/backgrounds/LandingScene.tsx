import { CSSProperties } from 'react'
import type { PageImage } from './scenes'
import Aircraft from './Aircraft'

/**
 * Landing-page scenery, built from separate layers so each part moves on its own (the photo itself never moves):
 *   1. base photo           static
 *   2. clouds (2 layers)    slow left -> right drift, seamless tiles, only in the sky above the landmarks
 *   3. lake ripples         thin horizontal strips of the lake that sway by a few pixels (travelling wave)
 *   4. ripple streaks       faint streak tiles that drift slowly in opposite directions
 *   5. reflection glints    sparkles that twinkle exactly on the sunset reflections
 *   6. aircraft             separate layer, see Aircraft.tsx
 * All layers sit inside "the stage": a box with the photo's proportions that is sized like background-size: cover,
 * so the layers always line up with the picture on every screen size. Everything is behind the page content,
 * ignores the mouse, and is switched off for people who ask for reduced motion.
 */
const FX = '/backgrounds/landing-fx'
const WATER_TOP = 86.2        // % of picture height where the lake strips start (just below the shore line)
const STRIPS = 18

function WaterStrips({ src }: { src: string }) {
  const h = (100 - WATER_TOP) / STRIPS
  const hh = h + 0.16                                         // tiny overlap so no hairline gaps appear between strips
  return (
    <>
      {Array.from({ length: STRIPS }, (_, i) => {
        const top = WATER_TOP + i * h
        const near = i / (STRIPS - 1)                           // 0 = far shore, 1 = closest to the viewer
        return (
          <div
            key={i}
            className="lx-strip"
            style={{
              top: `${top}%`,
              height: `${hh}%`,
              backgroundImage: `url(${src})`,
              backgroundSize: `100% ${10000 / hh}%`,
              backgroundPosition: `0 ${(top / (100 - hh)) * 100}%`,
              '--k': (0.45 + 3.6 * near).toFixed(2),            // sway grows toward the viewer
              '--d': `${(6.4 + (i % 5) * 0.75).toFixed(2)}s`,
              '--dl': `${(-i * 0.55).toFixed(2)}s`              // phase shift per strip = ripple travelling toward the shore
            } as CSSProperties}
          />
        )
      })}
    </>
  )
}

export default function LandingScene({ img, animate }: { img: PageImage; animate: boolean }) {
  return (
    <>
      <div className="lx-stage">
        <img className="lx-base" src={img.src} srcSet={img.srcSet} sizes="100vw" alt="" decoding="async" loading="eager" />
        {animate && (
          <div className="lx-fx">
            <div className="lx-clouds"><div className="lx-track lx-cloud-far" style={{ backgroundImage: `url(${FX}/clouds-far.webp)` }} /></div>
            <div className="lx-clouds"><div className="lx-track lx-cloud-near" style={{ backgroundImage: `url(${FX}/clouds-near.webp)` }} /></div>
            <WaterStrips src={img.src} />
            <div className="lx-ripples">
              <div className="lx-track lx-ripple-a" style={{ backgroundImage: `url(${FX}/water-ripples-a.webp)` }} />
              <div className="lx-track lx-ripple-b" style={{ backgroundImage: `url(${FX}/water-ripples-b.webp)` }} />
            </div>
            {[1, 2, 3].map(n => (
              <div key={n} className={`lx-glint lx-glint-${n}`} style={{ backgroundImage: `url(${FX}/water-glints-${n}.webp)` }} />
            ))}
          </div>
        )}
      </div>
      {animate && <Aircraft />}
    </>
  )
}
