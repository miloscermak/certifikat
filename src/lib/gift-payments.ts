import { randomBytes } from 'node:crypto'
import Stripe from 'stripe'
import type { z } from 'zod'
import prisma from './db'
import { giftOrigin, giftTitle } from './gift-config'
import { sendGiftMail } from './gift-email'
import { giftPdf } from './gift-pdf'
import { giftIdSchema, orderSchema } from './gift-validation'

export function stripeClient() {
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) throw new Error('Chybí konfigurace Stripe.')
  return new Stripe(key, {
    httpClient: Stripe.createFetchHttpClient(), timeout: 12000, maxNetworkRetries: 1,
  })
}

export async function createCheckout(data: z.infer<typeof orderSchema>, amount: number) {
  const order = await prisma.giftOrder.upsert({
    where: { id: data.id },
    create: { ...data, amount, token: randomBytes(24).toString('hex') },
    update: {},
  })
  if (order.paidAt || order.buyerEmail !== data.buyerEmail || order.recipient !== data.recipient ||
    order.giver !== data.giver || order.dedication !== data.dedication) {
    return null
  }

  const stripe = stripeClient()
  if (order.checkoutId) {
    const previous = await stripe.checkout.sessions.retrieve(order.checkoutId)
    return previous.status === 'open' ? previous.url : null
  }

  const session = await startSession(stripe, order)
  return session.url
}

async function startSession(
  stripe: Stripe,
  order: { id: string; buyerEmail: string; amount: number },
) {
  const origin = giftOrigin()
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    locale: 'cs',
    customer_email: order.buyerEmail,
    metadata: { giftOrderId: order.id },
    line_items: [{
      quantity: 1,
      price_data: {
        currency: 'czk',
        unit_amount: order.amount,
        product_data: { name: giftTitle },
      },
    }],
    success_url: origin + '/dekujeme',
    cancel_url: origin + '/?platba=zrusena#objednat',
  }, { idempotencyKey: 'gift-checkout/' + order.id })
  await prisma.giftOrder.updateMany({
    where: { id: order.id, OR: [{ checkoutId: null }, { checkoutId: session.id }] },
    data: { checkoutId: session.id },
  })
  return session
}

export async function fulfillCheckout(session: Stripe.Checkout.Session) {
  const parsed = giftIdSchema.safeParse(session.metadata?.giftOrderId)
  if (!parsed.success || session.mode !== 'payment' || session.payment_status !== 'paid') return
  const order = await prisma.giftOrder.findUnique({ where: { id: parsed.data } })
  if (!order || session.amount_total !== order.amount || session.currency !== 'czk') return
  if (order.checkoutId && order.checkoutId !== session.id) return
  const marked = await prisma.giftOrder.updateMany({
    where: {
      id: order.id,
      paidAt: null,
      OR: [{ checkoutId: session.id }, { checkoutId: null }],
    },
    data: { checkoutId: session.id, paidAt: new Date() },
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
  await prisma.giftOrder.update({ where: { id: order.id }, data: { sentAt: new Date() } })
}
