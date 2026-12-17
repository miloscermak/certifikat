import { NextRequest, NextResponse } from 'next/server'
import { fulfillCheckout, stripeClient } from '@/lib/gift-payments'

export async function POST(request: NextRequest) {
  const signature = request.headers.get('stripe-signature')
  const secret = process.env.STRIPE_WEBHOOK_SECRET
  if (!secret) return new NextResponse('Chybí konfigurace Stripe.', { status: 503 })
  if (!signature) return new NextResponse('Chybí podpis.', { status: 400 })

  let event
  try {
    event = stripeClient().webhooks.constructEvent(await request.text(), signature, secret)
  } catch {
    return new NextResponse('Neplatný podpis.', { status: 400 })
  }

  try {
    if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
      await fulfillCheckout(event.data.object)
    }
    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Gift fulfillment failed', event.id, error instanceof Error ? error.message : 'unknown')
    // Chyba v doručení ponechá objednávku zaplacenou a Stripe doručení zopakuje.
    return new NextResponse('Zpracování platby se nepodařilo dokončit.', { status: 500 })
  }
}
