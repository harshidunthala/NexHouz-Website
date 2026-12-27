import { useEffect, useRef, useState } from 'react'
import { Link, useParams, Navigate } from 'react-router-dom'
import { Search, Users, MessageCircle, Mail, MapPin, Phone, ArrowRight, CalendarCheck, ChevronRight, ArrowLeft } from 'lucide-react'
import { LOGO, Shell, Title, Avatar } from './ui'
import { OFFICIAL, SOCIAL_ICONS, SocialKey } from './data'
import { ADVISOR_PHONE, CONTACT, CONTACT_MAPS_URL } from './config'
import { useAdvisors } from './useAdvisors'
import BookingModal, { BookingToast } from './BookingModal'

/* Accessible typewriter effect for the public landing heading */
const TypingText = ({
  text,
  speed = 58,
  delay = 0,
}: {
  text: string
  speed?: number
  delay?: number
}) => {
  const [displayed, setDisplayed] = useState('')

  useEffect(() => {
    let index = 0
    let interval: ReturnType<typeof setInterval> | undefined

    const timeout = setTimeout(() => {
      interval = setInterval(() => {
        index += 1
        setDisplayed(text.slice(0, index))

        if (index >= text.length && interval) {
          clearInterval(interval)
        }
      }, speed)
    }, delay)

    return () => {
      clearTimeout(timeout)
      if (interval) clearInterval(interval)
    }
  }, [text, speed, delay])

  return (
    <span>
      {displayed}
      <span className="landing-type-cursor" aria-hidden="true" />
    </span>
  )
}

/* 1. Public landing page. Content order is fixed:
   large logo -> HYDERABAD'S TRUSTED -> REAL ESTATE PROPERTY ADVISORY -> Explore NexHouz (largest button)
   -> MEET OUR ADVISORS | CONTACT US (equal, slightly smaller) -> BOOK FREE EXPERT SESSION | TALK TO AN ADVISOR (smallest).
   Navigation stays in the header bar (without a second logo). */
export const UserLanding = () => {
  const [booking, setBooking] = useState(false)
  const [thanks, setThanks] = useState(false)
  return (
  <div className="flex min-h-screen flex-col">
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col items-center justify-center px-4 py-3 sm:px-8 sm:py-4">
      <div className="landing-hero mx-auto w-full max-w-3xl">
        {/* 1. LOGO: the dominant element */}
        <img src={LOGO} alt="NexHouz" className="landing-logo landing-rise mx-auto" style={{ animationDelay: '.05s' }} />

        {/* 2-3. HEADING: two black lines, second directly below the first; smaller than the logo, much larger than any button text */}
        {/* Column is exactly as wide as the heading on sm+ screens, so Explore NexHouz runs from the heading's left edge to the end of "ADVISORY" */}
        <div className="mx-auto w-full sm:w-fit">
        <h1 className="landing-title landing-rise mt-1 text-center sm:mt-2" style={{ animationDelay: '.2s' }}>
          <span className="block">HYDERABAD'S TRUSTED</span>
          <span className="block">REAL ESTATE PROPERTY ADVISORY</span>
        </h1>

        {/* 4. EXPLORE NEXHOUZ: largest navigation button. Icon left, heading + caption, arrow right. Whole card is the link. */}
        <Link
          to="/links"
          className="landing-rise group mt-6 flex min-h-[3.25rem] items-center gap-3 rounded-xl border-2 border-red bg-red px-4 py-2.5 text-white shadow-[0_10px_28px_rgba(215,25,32,.28)] transition hover:-translate-y-1 hover:border-black hover:bg-black sm:min-h-[3.75rem] sm:gap-4 sm:px-5"
          style={{ animationDelay: '.35s' }}
        >
          <Search className="h-5 w-5 shrink-0 sm:h-6 sm:w-6" />
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-bold leading-tight sm:text-base">Explore NexHouz</span>
            <span className="mt-0.5 block text-[11px] font-medium sm:text-xs">Connect with NexHouz</span>
          </span>
          <ArrowRight className="h-5 w-5 shrink-0 transition group-hover:translate-x-1" />
        </Link>

        {/* 5. TWO EQUAL BUTTONS, slightly smaller than Explore NexHouz */}
        <div className="landing-rise mt-5 grid grid-cols-2 gap-3 sm:[contain:inline-size]" style={{ animationDelay: '.5s' }}>
          {[
            { to: '/advisors', t: 'MEET OUR ADVISORS', d: 'Meet the NexHouz Team', Icon: Users },
            { to: '/contact', t: 'CONTACT US', d: 'Visit or Call Our Office', Icon: Phone }
          ].map(({ to, t, d, Icon }) => (
            <Link
              key={t}
              to={to}
              className="surface flex min-h-[4.5rem] flex-col items-center justify-center px-2 py-3 text-center transition hover:-translate-y-1 hover:border-red hover:shadow-[0_10px_28px_rgba(215,25,32,.28)] sm:min-h-[5.5rem]"
            >
              <Icon className="mb-1 h-5 w-5 text-red sm:h-6 sm:w-6" aria-hidden="true" />
              <span className="text-xs font-bold leading-tight tracking-wide sm:text-base">{t}</span>
              <span className="mt-1 text-[11px] font-medium leading-tight sm:text-sm">{d}</span>
            </Link>
          ))}
        </div>

        {/* 6. TWO SMALLER ACTION BUTTONS. BOOK opens the booking popup (stored in Supabase). TALK dials the advisor line. */}
        <div className="landing-rise mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:[contain:inline-size]" style={{ animationDelay: '.65s' }}>
          <button
            type="button"
            onClick={() => setBooking(true)}
            aria-haspopup="dialog"
            className="btn min-h-[2.75rem] w-full !px-2 !py-1.5 text-center text-[11px] uppercase leading-tight tracking-wide sm:min-h-[3rem] sm:text-sm"
          >
            <CalendarCheck className="h-4 w-4 shrink-0 text-white sm:h-5 sm:w-5" aria-hidden="true" />
            BOOK FREE EXPERT SESSION
          </button>
          <a
            href={`tel:${ADVISOR_PHONE.tel}`}
            aria-label={`Talk to an advisor: call ${ADVISOR_PHONE.label}`}
            className="btn-k min-h-[2.75rem] w-full !px-2 !py-1.5 text-center text-[11px] uppercase leading-tight tracking-wide sm:min-h-[3rem] sm:text-sm"
          >
            <Phone className="h-4 w-4 shrink-0 text-white sm:h-5 sm:w-5" aria-hidden="true" />
            TALK TO AN ADVISOR
          </a>
        </div>
        </div>
      </div>
    </main>
    <BookingModal open={booking} onClose={() => setBooking(false)} onSuccess={() => setThanks(true)} />
    <BookingToast open={thanks} onClose={() => setThanks(false)} />
  </div>
  )
}

const linkTile = ({ label, url, Icon }: any) => (
  <a
    key={label}
    href={url}
    target="_blank"
    rel="noreferrer"
    className="tile min-h-[7rem] sm:min-h-[8rem]"
  >
    <Icon size={30} />
    {label}
  </a>
)

export const LinksGrid = () => (
  <>
    <Title>Our Official Links</Title>
    <div className="relative z-10 mx-auto grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5">
      {OFFICIAL.map(t => linkTile(t))}
    </div>
  </>
)

/* 2. Links page */
export const LinksPage = () => (
  <Shell header="site">
    <LinksGrid />
  </Shell>
)

/* Advisor carousel */
const Carousel = ({ to }: { to: (id: string) => string }) => {
  const r = useRef<HTMLDivElement>(null)
  const { list, loading, error } = useAdvisors()

  if (loading)
    return <p className="relative z-10 py-10 text-center text-sm">Loading advisors…</p>

  if (error)
    return (
      <p className="surface relative z-10 mx-auto max-w-md p-6 text-center text-sm font-bold text-red">
        Could not load advisors: {error}
      </p>
    )

  if (!list.length)
    return (
      <div className="surface relative z-10 mx-auto flex max-w-md flex-col items-center p-8 text-center">
        <span className="rounded-full border border-black p-4 text-red"><Users size={32} /></span>
        <h2 className="mt-4 text-xl font-bold">No advisors to show yet</h2>
        <p className="mt-2 text-sm">Our advisory team will appear here as soon as profiles are published.</p>
        <Link to="/contact" className="btn mt-5">Contact Us</Link>
      </div>
    )

  return (
    <div className="relative z-10 flex items-center gap-2">
      <div ref={r} className="flex flex-1 gap-4 overflow-x-auto scroll-smooth px-1 pb-4 pt-1">
        {list.map(a => (
          <Link
            key={a.id}
            to={to(a.id)}
            className="surface w-44 shrink-0 p-2.5 text-center transition hover:-translate-y-1 hover:border-red hover:shadow-[0_10px_28px_rgba(215,25,32,.28)] sm:w-52"
          >
            <Avatar src={a.photo} name={a.name} className="h-48 w-full rounded-xl sm:h-56" />
            <p className="mt-3 text-base font-bold">{a.name}</p>
            <p className="pb-1 text-xs font-bold text-red">{a.role}</p>
          </Link>
        ))}
      </div>

      <button
        aria-label="Next"
        onClick={() => {
          const e = r.current
          if (!e) return
          e.scrollLeft + e.clientWidth >= e.scrollWidth - 4
            ? e.scrollTo({ left: 0 })
            : e.scrollBy({ left: 160 })
        }}
        className="rounded-full border border-black bg-white p-2 text-red transition hover:border-red hover:bg-red hover:text-white"
      >
        <ChevronRight size={18} />
      </button>
    </div>
  )
}

/* 3. Advisors page */
export const AdvisorsPage = () => (
  <Shell header="site">
    <Title>Our Advisors</Title>
    <Carousel to={id => `/advisors/${id}`} />
  </Shell>
)

/* Only http(s) links are ever rendered (stored data is never trusted to be a safe URL). */
const safeUrl = (u?: string) => {
  try { return u && /^https?:$/.test(new URL(u).protocol) ? u : undefined } catch { return undefined }
}

/* 4. Advisor profile */
export const AdvisorProfile = () => {
  const { id } = useParams()
  const { list, loading } = useAdvisors()
  const a = list.find(x => x.id === id)

  if (loading) return null
  if (!a) return <Navigate to="/advisors" />

  const socials = (Object.keys(SOCIAL_ICONS) as SocialKey[])
    .map(k => ({ k, I: SOCIAL_ICONS[k], u: safeUrl(a.links[k]) }))
    .filter(s => s.u)

  return (
    <Shell header="site" back backTo="/advisors">
      <div className={`relative z-10 mx-auto grid max-w-3xl items-center gap-6 ${socials.length ? 'md:grid-cols-[1.4fr_1fr] md:gap-10' : ''}`}>
        <div className="text-center">
          <Avatar src={a.photo} name={a.name} className="mx-auto h-40 w-40 rounded-full border-4 border-red shadow-[0_10px_30px_rgba(0,0,0,.18)] sm:h-52 sm:w-52" />
          <h1 className="mt-5 text-3xl font-bold sm:text-4xl">{a.name}</h1>
          <p className="mt-1 text-sm font-bold text-red">{a.role}</p>
        </div>

        {socials.length > 0 && (
          <div className="surface p-5 text-center">
            <p className="mb-4 text-sm font-bold">Connect with me</p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {socials.map(({ k, I, u }) => (
                <a
                  key={k}
                  href={u}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={k}
                  className="rounded-full border border-black bg-white p-3 text-red transition hover:border-red hover:bg-red hover:text-white"
                >
                  <I size={20} />
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </Shell>
  )
}

/* Contact details (all values come from config.ts: nothing invented) */
const ContactBody = () => (
  <div className="relative z-10 mx-auto max-w-5xl">
    <div className="grid gap-4 md:grid-cols-3">
      <div className="surface flex flex-col items-center p-6 text-center">
        <span className="inline-flex rounded-full border border-black p-3 text-red"><MapPin /></span>
        <h2 className="mt-4 text-lg font-bold">Visit Us</h2>
        <p className="mt-2 text-sm leading-relaxed">
          {CONTACT.addressLines.map((l, i) => (
            <span key={i}>{l}<br /></span>
          ))}
        </p>
      </div>

      <div className="surface flex flex-col items-center p-6 text-center">
        <span className="inline-flex rounded-full border border-black p-3 text-red"><Phone /></span>
        <h2 className="mt-4 text-lg font-bold">Call Us</h2>
        <p className="mt-2 text-sm">
          {CONTACT.phones.map(p => (
            <a key={p.tel} href={`tel:${p.tel}`} className="block py-0.5 font-medium hover:text-red">
              {p.label}
            </a>
          ))}
        </p>
      </div>

      <div className="surface flex flex-col items-center p-6 text-center">
        <span className="inline-flex rounded-full border border-black p-3 text-red"><Mail /></span>
        <h2 className="mt-4 text-lg font-bold">Email Us</h2>
        <p className="mt-2 text-sm">
          <a href={`mailto:${CONTACT.email}`} className="break-all font-medium hover:text-red">
            {CONTACT.email}
          </a>
        </p>
      </div>
    </div>

    <div className="mt-6 text-center">
      <a href={CONTACT_MAPS_URL} target="_blank" rel="noreferrer" className="btn">
        <MapPin size={16} /> Open in Google Maps
      </a>
    </div>
  </div>
)

/* 5. Contact page */
export const ContactPage = () => (
  <Shell header="site">
    <Title>Contact Us</Title>
    <ContactBody />
  </Shell>
)
