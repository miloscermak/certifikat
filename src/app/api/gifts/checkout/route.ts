import { NextRequest, NextResponse } from 'next/server'
import { giftOffer, sandboxGiftOffer } from '@/lib/gift-config'
import { createCheckout } from '@/lib/gift-payments'
import { orderSchema } from '@/lib/gift-validation'

export async function POST(request: NextRequest) {
  const testToken = request.headers.get('x-gift-test-token')
  const offer = testToken ? sandboxGiftOffer(testToken) : giftOffer()
  if (!offer) return NextResponse.json({ error: 'Objednávky jsou momentálně zavřené.' }, { status: 503 })

  const parsed = orderSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ error: 'Zkontrolujte e-mail, jméno a délku věnování.' }, { status: 400 })
  }

  try {
    const url = await createCheckout(parsed.data, offer.amount)
    if (!url) return NextResponse.json({ error: 'Tato objednávka už byla zpracována. Obnovte stránku.' }, { status: 409 })
    return NextResponse.json({ url })
  } catch (error) {
    console.error('Gift checkout failed', error instanceof Error ? error.name : 'unknown')
    return NextResponse.json({ error: 'Platbu se nepodařilo otevřít. Zkuste to znovu.' }, { status: 502 })
  }
}
