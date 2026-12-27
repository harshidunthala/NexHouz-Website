import { supabase } from './supabase'
import { ADVISOR_PHONE } from '../config'

export interface BookingInput { name: string; phone: string; location: string }
export type BookingErrors = Partial<Record<keyof BookingInput, string>>

/** Strips spaces/dashes and a leading +91 / 0091 / 91 / 0, leaving the bare 10-digit number. */
export const normalizePhone = (raw: string): string => {
  let d = raw.replace(/[\s\-().]/g, '')
  if (d.startsWith('+91')) d = d.slice(3)
  else if (d.startsWith('0091')) d = d.slice(4)
  else if (/^91\d{10}$/.test(d)) d = d.slice(2)
  else if (/^0\d{10}$/.test(d)) d = d.slice(1)
  return d
}

/** Indian mobile numbers are 10 digits and start with 6, 7, 8 or 9. */
export const isValidIndianMobile = (digits: string) => /^[6-9]\d{9}$/.test(digits)

export function validateBooking(v: BookingInput): BookingErrors {
  const e: BookingErrors = {}
  const name = v.name.trim()
  if (!name) e.name = 'Please enter your full name'
  else if (name.length < 2 || name.length > 80) e.name = 'Name must be 2 to 80 characters'
  else if (!/^[\p{L}][\p{L}\p{M}\s.'’-]*$/u.test(name)) e.name = 'Use letters only (spaces, . - \' allowed)'

  const rawPhone = v.phone.trim()
  const digits = normalizePhone(rawPhone)
  if (!rawPhone) e.phone = 'Please enter your contact number'
  else if (!/^\d+$/.test(digits) || !isValidIndianMobile(digits))
    e.phone = 'Enter a valid 10-digit Indian mobile number (starting 6, 7, 8 or 9)'

  const loc = v.location.trim()
  if (!loc) e.location = 'Please enter your Preferred location'
  else if (loc.length < 2 || loc.length > 120) e.location = 'Preferred Location must be 2 to 120 characters'
  return e
}

export type BookingResult = { ok: true } | { ok: false; message: string }

/** Stores one enquiry in Supabase (booking_enquiries). Visitors may only INSERT; the database enforces everything again. */
export async function submitBooking(v: BookingInput): Promise<BookingResult> {
  const callUs = `Please call us on ${ADVISOR_PHONE.label}.`
  if (!supabase) return { ok: false, message: `Booking is temporarily unavailable. ${callUs}` }
  try {
    const { error } = await supabase.from('booking_enquiries').insert({
      full_name: v.name.trim(),
      phone: normalizePhone(v.phone.trim()),
      location: v.location.trim()
    })
    if (!error) return { ok: true }
    console.error('Booking failed:', error)
    if (/rate_limited/.test(error.message))
      return { ok: false, message: `We already received several requests for this number. Please try again in a few minutes, or call ${ADVISOR_PHONE.label}.` }
    return { ok: false, message: `We could not submit your request. Please try again, or call ${ADVISOR_PHONE.label}.` }
  } catch (e) {
    console.error('Booking network error:', e)
    return { ok: false, message: `Network problem. Please check your connection and try again, or call ${ADVISOR_PHONE.label}.` }
  }
}
