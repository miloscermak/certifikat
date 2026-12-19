import { randomBytes } from 'node:crypto'
import Stripe from 'stripe'
import type { z } from 'zod'
import prisma from './db'
import { giftOrigin, giftVat, giftVatPercent } from './gift-config'
import { sendGiftMail } from './gift-email'
import { giftPdf } from './gift-pdf'
import { giftIdSchema, orderSchema } from './gift-validation'

export class GiftCheckoutInputError extends Error {}

export function stripeClient() {
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) throw new Error('Chybí konfigurace Stripe.')
  return new Stripe(key, {
    httpClient: Stripe.createFetchHttpClient(), timeout: 12000, maxNetworkRetries: 1,
  })
}

type CheckoutPrice = { subtotal: number; amount: number }

export async function createCheckout(data: z.infer<typeof orderSchema>, price: CheckoutPrice) {
  const order = await prisma.giftOrder.upsert({
    where: { id: data.id },
    create: {
      id: data.id,
      buyerEmail: data.buyerEmail,
      promotionCode: data.promotionCode || null,
      recipient: '', giver: '', dedication: '',
      amount: price.amount,
      subtotalAmount: price.subtotal,
      token: randomBytes(24).toString('hex'),
      personalizationToken: randomBytes(24).toString('hex'),
    },
    update: {},
  })
  if (!order.personalizationToken || order.paidAt || order.buyerEmail !== data.buyerEmail ||
    (order.promotionCode || '') !== data.promotionCode) return null

  const stripe = stripeClient()
  if (order.checkoutId) {
    const previous = await stripe.checkout.sessions.retrieve(order.checkoutId)
    return previous.status === 'open' ? previous.url : null
  }

  const taxRateId = process.env.STRIPE_GIFT_TAX_RATE_ID
  const priceId = process.env.STRIPE_GIFT_PRICE_ID
  if (!taxRateId || !priceId) throw new Error('Chybí produktová cena nebo sazba DPH Stripe.')
  const [taxRate, stripePrice] = await Promise.all([
    stripe.taxRates.retrieve(taxRateId),
    stripe.prices.retrieve(priceId),
  ])
  if (!stripePrice.active || stripePrice.type !== 'one_time' || stripePrice.currency !== 'czk' ||
    stripePrice.unit_amount !== order.subtotalAmount || stripePrice.tax_behavior === 'inclusive') {
    throw new Error('Jednorázová cena Stripe musí odpovídat základu bez DPH.')
  }
  if (!taxRate.active || taxRate.inclusive || taxRate.percentage !== giftVatPercent) {
    throw new Error('Sazba musí být aktivní, 21 % a přičítaná k ceně.')
  }

  let discounts: Stripe.Checkout.SessionCreateParams.Discount[] | undefined
  if (order.promotionCode) {
    const result = await stripe.promotionCodes.list({ code: order.promotionCode, active: true, limit: 1 })
    if (!result.data.length) throw new GiftCheckoutInputError('Slevový kód je neplatný nebo už vypršel.')
    discounts = [{ promotion_code: result.data[0].id }]
  }

  const origin = giftOrigin()
  let session
  try {
    session = await stripe.checkout.sessions.create({
      mode: 'payment',
      locale: 'cs',
      customer_email: order.buyerEmail,
      customer_creation: 'always',
      ...(discounts ? { discounts } : { allow_promotion_codes: true }),
      metadata: { giftOrderId: order.id },
      line_items: [{
        quantity: 1,
        tax_rates: [taxRate.id],
        price: stripePrice.id,
      }],
      success_url: origin + '/dekujeme',
      cancel_url: origin + '/?platba=zrusena#objednat',
    }, { idempotencyKey: 'gift-checkout/' + order.id })
  } catch (error) {
    if (discounts && error instanceof Stripe.errors.StripeInvalidRequestError && error.param?.startsWith('discounts')) {
      throw new GiftCheckoutInputError('Tento slevový kód nelze na objednávku použít.')
    }
    throw error
  }
  await prisma.giftOrder.updateMany({
    where: { id: order.id, OR: [{ checkoutId: null }, { checkoutId: session.id }] },
    data: { checkoutId: session.id },
  })
  return session.url
}

function confirmedAmount(session: Stripe.Checkout.Session, order: { amount: number; subtotalAmount: number | null }) {
  const total = session.amount_total
  if (session.currency !== 'czk' || total === null || total < 0) return null
  if (order.subtotalAmount === null) {
    return session.payment_status === 'paid' && total === order.amount ? total : null
  }

  const details = session.total_details
  if (!details || session.amount_subtotal !== order.subtotalAmount) return null
  const discountedSubtotal = order.subtotalAmount - details.amount_discount
  if (discountedSubtotal < 0 || details.amount_tax !== giftVat(discountedSubtotal) ||
    total !== discountedSubtotal + details.amount_tax || total > order.amount) return null

  return session.payment_status === 'paid' ||
    (total === 0 && session.payment_status === 'no_payment_required') ? total : null
}

export async function fulfillCheckout(session: Stripe.Checkout.Session) {
  const parsed = giftIdSchema.safeParse(session.metadata?.giftOrderId)
  if (!parsed.success || session.mode !== 'payment') return
  const order = await prisma.giftOrder.findUnique({ where: { id: parsed.data } })
  if (!order || (order.checkoutId && order.checkoutId !== session.id)) return

  const chargedAmount = confirmedAmount(session, order)
  if (chargedAmount === null) {
    if (session.payment_status !== 'unpaid') {
      console.error('Nečekaná částka nebo daň u potvrzené objednávky certifikátu.', order.id)
    }
    return
  }

  const marked = await prisma.giftOrder.updateMany({
    where: {
      id: order.id,
      paidAt: null,
      OR: [{ checkoutId: session.id }, { checkoutId: null }],
    },
    data: { checkoutId: session.id, paidAt: new Date(), chargedAmount },
  })
  if (!order.paidAt && !marked.count) {
    const current = await prisma.giftOrder.findUnique({ where: { id: order.id } })
    if (!current?.paidAt || current.checkoutId !== session.id || current.sentAt) return
  }
  await deliverGift(order.id)
}

export async function deliverGift(id: string) {
  const order = await prisma.giftOrder.findUnique({ where: { id } })
  if (!order?.paidAt || order.sentAt) return

  if (order.personalizationToken) {
    const url = giftOrigin() + '/vytvorit/' + order.personalizationToken
    await sendGiftMail('gift-personalize/' + order.id, {
      to: order.buyerEmail,
      subject: 'Vytvořte dárkový certifikát Inspiruj.se',
      text: [
        'Dobrý den,',
        'děkujeme za objednávku. Vyberte AI Masterclass nebo individuální konzultaci, vyplňte jméno a připište věnování, pokud chcete.',
        'Certifikát vytvoříte tady:\n' + url,
        'Pak si stáhnete PDF a získáte samostatný odkaz pro obdarovaného.',
        'Inspiruj.se',
      ].join('\n\n'),
    })
  } else {
    const url = giftOrigin() + '/darek/' + order.token
    const pdf = await giftPdf(order, url)
    await sendGiftMail('gift-certificate/' + order.id, {
      to: order.buyerEmail,
      subject: 'Váš vánoční certifikát Inspiruj.se',
      text: [
        'Dobrý den,',
        'vánoční certifikát pro ' + order.recipient + ' je v příloze. Můžete ho vytisknout nebo přeposlat.',
        'Obdarovaný si vybere workshop nebo online konzultaci tady:\n' + url,
        'Děkujeme a přejeme hezké Vánoce!\nInspiruj.se',
      ].join('\n\n'),
      attachments: [{ filename: 'Vanocni-certifikat-Inspiruj-se.pdf', content: pdf.toString('base64') }],
    })
  }

  await prisma.giftOrder.update({ where: { id: order.id }, data: { sentAt: new Date() } })
}
