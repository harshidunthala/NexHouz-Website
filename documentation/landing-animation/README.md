# Landing page background animation

The Hyderabad photo (`frontend/public/backgrounds/landing-1777.jpg`) never moves. Everything that moves is a separate layer on top of it, positioned inside a box that has the photo's proportions and is sized like `background-size: cover`, so the layers always line up with the picture on every screen.

| Layer | What it does | Files |
|---|---|---|
| Clouds (2 layers) | Slow left-to-right drift (420 s and 640 s per full loop). Seamless tiles, so the loop has no visible reset. Only the sky above the landmarks. | `landing-fx/clouds-near.webp`, `clouds-far.webp`, CSS `.lx-clouds`, `.lx-cloud-*` |
| Lake ripples | 18 thin slices of the real lake that sway a few pixels, each a little later than the one before (a ripple travelling across calm water). | `LandingScene.tsx` (`WaterStrips`), CSS `.lx-strip` |
| Ripple streaks | Faint horizontal streaks drifting slowly in opposite directions (a very gentle flow). | `landing-fx/water-ripples-a.webp`, `-b.webp`, CSS `.lx-ripples` |
| Reflection shimmer | Three sets of sparkles, generated from the brightest parts of the real sunset reflections, twinkling out of step. | `landing-fx/water-glints-1..3.webp`, CSS `.lx-glint` |
| Aircraft (up to 3) | Small SVG airliners with contrails. Own speed, climb angle, size and start delay (4 s, 52 s, 108 s). Enter from the left, pass above the Buddha statue, climb on toward the top / right. | `Aircraft.tsx`, CSS `.lx-plane`, `.lx-trail` |

## Safety rules built in
- Aircraft altitude is calculated from where the logo / heading / buttons really are on the current screen, so they stay above the content. On short windows they fly through the open sky at the left and leave through the top edge before reaching the content. Where neither is possible (phone held sideways) no aircraft are drawn.
- All layers are behind the page, ignore the mouse and cannot block clicks.
- Only `transform` and `opacity` are animated (graphics-card friendly, no per-frame JavaScript, no animation libraries).
- `prefers-reduced-motion: reduce` shows only the still photo.
- Only the landing page uses these layers. All other pages are unchanged (plain white).

## Tuning (all in `frontend/src/index.css` unless noted)
- Cloud speed: `.lx-cloud-near` / `.lx-cloud-far` `animation` duration (larger = slower).
- Water movement strength: `--k` values in `LandingScene.tsx` (`0.45 + 3.6 * near`); `--u` in `.lx-stage` is one unit of sway.
- Aircraft count, sizes, speeds, delays, angles: `SPECS` in `Aircraft.tsx`. Remove an entry to show fewer.

## Regenerating the layer images (optional)
`generate_assets.py` (this folder) rebuilds the cloud, ripple and sparkle images:
```
pip install numpy scipy pillow
python generate_assets.py frontend/public/backgrounds/landing-1777.jpg frontend/public/backgrounds/landing-fx
```
