// Central place for URLs and contact info. Replace placeholders here.
export const OFFICIAL_URLS = {
  linkedin: 'https://www.linkedin.com/company/nexhouz',   // PLACEHOLDER
  youtube: 'https://www.youtube.com/@nexhouz',            // PLACEHOLDER
  website: 'https://nexhouz.com',                         // PLACEHOLDER
  threads: 'https://www.threads.net/@nexhouz',            // PLACEHOLDER
  twitter: 'https://x.com/nexhouz',                       // PLACEHOLDER
  instagram: 'https://www.instagram.com/nexhouz',         // PLACEHOLDER
  facebook: 'https://www.facebook.com/nexhouz',           // PLACEHOLDER
  whatsapp: 'https://whatsapp.com/channel/nexhouz',       // PLACEHOLDER
}
/** Phone number opened by the TALK TO AN ADVISOR button on the home page (native dialer via tel:). */
export const ADVISOR_PHONE = { label: '+91 85858 54853', tel: '+918585854853' }

/** Official office contact details. Shown on the Contact Us page; every number is a tel: link. */
export const CONTACT = {
  addressLines: ['B-609, B Block, 6th Floor,', 'Asian Sun City,', 'Behind AMB Mall, Kothaguda X Road,', 'Kondapur, Hyderabad, Telangana 500084'],
  phones: [
    { label: '+91 85858 54853', tel: '+918585854853' },
    { label: '+91 98858 58529', tel: '+919885858529' },
  ],
  email: 'info@nexhouz.com',
}

/**
 * Google Maps link for the "Find Our Office" card.
 * Built from the verified office address above (CONTACT.addressLines), so it opens a search for that address.
 * For an exact pin, paste your Google Maps "Share" link here instead (e.g. 'https://maps.app.goo.gl/...').
 */
export const OFFICE_MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(CONTACT.addressLines.join(' '))

/** Google Maps location for the "Find Our Office" card on the NexHouz Links page. */
export const FIND_OFFICE_MAPS_URL = 'https://maps.app.goo.gl/QrhDDzkyrKoTLsgf7'

/** Google Maps location for the "Open in Google Maps" button on the Contact page. */
export const CONTACT_MAPS_URL = 'https://maps.app.goo.gl/FRC9biMqvwrgAZSL8'
