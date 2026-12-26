# Design system and backgrounds

## Colour system (strict: white, black, red)
| Role | Colour |
|---|---|
| Backgrounds | White `#FFFFFF` |
| Text, headings, borders | Black `#000000` |
| Buttons, active states, icons, highlights | Red `#D71920` (white text only inside red buttons) |

Defined once in `frontend/tailwind.config.js` (the default Tailwind palette is removed, so `violet-*`, `gray-*` etc. cannot render) and as CSS variables in `src/index.css`. Shared component classes: `.surface`, `.tile`, `.btn`, `.btn-o`, `.inp`, `.back`, `.nav-link`, `.rule`.
Partial-opacity black/red is used only for shadows, the input placeholder and focus ring.

## Backgrounds (`src/backgrounds/`)
One image per page, never shared. A page without a photo stays plain white (nothing is borrowed or faked).
Photos are shown in grayscale with a white wash and a faint red tint, plus slow Ken Burns movement.

| Page | Image | Status |
|---|---|---|
| Landing `/` | `public/backgrounds/landing-1600.jpg` (+ `-800`) | real photo (supplied) |
| NexHouz Links | `src/assets/backgrounds/links-1600.jpg` | MISSING, add photo |
| Our Advisors + advisor profile | `advisors-1600.jpg` | MISSING, add photo |
| Contact Us | `contact-1600.jpg` | MISSING, add photo |
| Admin portal screens | `portal-1600.jpg` | MISSING, add photo |

Drop files named as above into `src/assets/backgrounds/`; they activate automatically (see the README there). Landscape, 1920-2400 px, under ~400 KB, each a different photograph.

## Google Maps card
`OFFICE_MAPS_URL` in `src/config.ts` is built from the existing office address (`CONTACT.addressLines`). Replace it with a Google Maps "Share" link for an exact pin. Used by the "Find Our Office" card, the Contact page button and the address link.

## Logo
Official logo: `frontend/public/nexhouz-logo.png` (transparent, tightly cropped, original black and red). It is referenced from ONE constant, `LOGO` in `src/ui.tsx`, which feeds the public header, portal header, dashboard sidebar, logout dialog and the landing hero. Landing logo width is the CSS variable `--landing-logo-w` in `src/index.css` (`.landing-logo`).
