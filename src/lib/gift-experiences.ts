export const giftVenue = 'Inspiruj.se, Václavské náměstí, Praha'

export const giftExperiences = {
  workshop: { title: 'AI Masterclass', duration: '4 hodiny' },
  consultation: { title: 'Individuální konzultace', duration: '2 hodiny' },
} as const

export function consultationContact() {
  return {
    email: process.env.GIFT_CONSULTATION_EMAIL || 'senta@inspiruj.se',
    phone: process.env.GIFT_CONSULTATION_PHONE || '+420 602 318 216',
  }
}
