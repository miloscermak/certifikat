export const giftTitle = 'Vánoční certifikát Inspiruj.se'
export const publicDomain = 'https://darek.inspiruj.se'

export function giftOrigin() {
  return new URL(process.env.GIFT_SITE_URL || publicDomain).origin
}

export function giftOffer() {
  const koruny = Number(process.env.GIFT_PRICE_CZK)
  const enabled = process.env.GIFT_SALES_OPEN === 'true'
  const ready = Boolean(process.env.DATABASE_URL || process.env.NETLIFY_DB_URL) && [
    'STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET',
    'RESEND_API_KEY', 'GIFT_FROM_EMAIL',
  ].every((name) => Boolean(process.env[name]))
  return enabled && ready && Number.isSafeInteger(koruny) && koruny > 0 && koruny <= 99999
    ? { amount: koruny * 100, price: new Intl.NumberFormat('cs-CZ').format(koruny) + ' Kč' }
    : null
}

export function giftDate(value: Date) {
  return new Intl.DateTimeFormat('cs-CZ', {
    dateStyle: 'full', timeStyle: 'short', timeZone: 'Europe/Prague',
  }).format(value)
}

export const giftKindLabels = {
  workshop: 'Workshop',
  consultation: 'Online konzultace',
} as const

export function parsePragueDate(value: string) {
  const placeholder = Date.parse(value + 'Z')
  if (!Number.isFinite(placeholder)) return null

  const formatter = new Intl.DateTimeFormat('sv-SE', {
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
    hourCycle: 'h23', timeZone: 'Europe/Prague',
  })
  for (const offset of [1, 2]) {
    const date = new Date(placeholder - offset * 60 * 60 * 1000)
    if (formatter.format(date).replace(' ', 'T') === value) return date
  }
  return null
}
