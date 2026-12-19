import { timingSafeEqual } from 'node:crypto'

export const giftTitle = 'Dárkový certifikát Inspiruj.se'
export const publicDomain = 'https://certifikat.inspiruj.se'
export const giftVatPercent = 21

export function giftOrigin() {
  return new URL(process.env.GIFT_SITE_URL || publicDomain).origin
}

export function giftVat(subtotal: number) {
  return Math.round(subtotal * giftVatPercent / 100)
}

export function formatGiftPrice(amount: number) {
  return new Intl.NumberFormat('cs-CZ', {
    style: 'currency', currency: 'CZK', minimumFractionDigits: amount % 100 ? 2 : 0,
  }).format(amount / 100)
}

export function giftPrice() {
  const koruny = Number(process.env.GIFT_PRICE_CZK)
  if (!Number.isSafeInteger(koruny) || koruny <= 0 || koruny > 99999) return null

  const subtotal = koruny * 100
  const amount = subtotal + giftVat(subtotal)
  return { subtotal, amount, price: formatGiftPrice(amount) }
}

function readyGiftPrice() {
  const ready = ['DATABASE_URL', 'STRIPE_WEBHOOK_SECRET', 'STRIPE_GIFT_PRICE_ID', 'STRIPE_GIFT_TAX_RATE_ID', 'RESEND_API_KEY', 'GIFT_FROM_EMAIL']
    .every((name) => Boolean(process.env[name]))
  return ready ? giftPrice() : null
}

function stripeMode() {
  return process.env.STRIPE_SECRET_KEY?.match(/^(?:sk|rk)_(test|live)_/)?.[1]
}

export function giftOffer() {
  return process.env.GIFT_SALES_OPEN === 'true' && stripeMode() === 'live' ? readyGiftPrice() : null
}

export function sandboxGiftOffer(token: string | null) {
  const expected = process.env.GIFT_TEST_CHECKOUT_TOKEN
  if (stripeMode() !== 'test' || !expected || !token) return null

  const suppliedBytes = Buffer.from(token)
  const expectedBytes = Buffer.from(expected)
  if (suppliedBytes.length !== expectedBytes.length || !timingSafeEqual(suppliedBytes, expectedBytes)) return null

  return readyGiftPrice()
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
