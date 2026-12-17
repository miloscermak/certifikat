import { NextRequest, NextResponse } from 'next/server'
import { bookGift, sendBookingConfirmation } from '@/lib/gift-booking'
import { bookingSchema, giftTokenSchema } from '@/lib/gift-validation'

export async function POST(request: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  if (!giftTokenSchema.safeParse(token).success) {
    return NextResponse.json({ error: 'Certifikát jsme nenašli.' }, { status: 404 })
  }
  const input = bookingSchema.safeParse(await request.json().catch(() => null))
  if (!input.success) return NextResponse.json({ error: 'Vyberte termín a vyplňte jméno a e-mail.' }, { status: 400 })

  try {
    const result = await bookGift(token, input.data)
    if ('error' in result) return NextResponse.json({ error: result.error }, { status: result.status })

    try {
      await sendBookingConfirmation(result.orderId)
    } catch (error) {
      console.error('Booking confirmation failed', error instanceof Error ? error.name : 'unknown')
    }
    return NextResponse.json({ reserved: true })
  } catch (error) {
    console.error('Gift booking failed', error instanceof Error ? error.name : 'unknown')
    return NextResponse.json({ error: 'Rezervaci se nepodařilo dokončit. Zkuste to znovu.' }, { status: 500 })
  }
}
