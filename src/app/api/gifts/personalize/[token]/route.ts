import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { giftTokenSchema, personalizationSchema } from '@/lib/gift-validation'

export async function POST(request: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  if (!giftTokenSchema.safeParse(token).success) {
    return NextResponse.json({ error: 'Odkaz na objednávku neplatí.' }, { status: 404 })
  }
  const input = personalizationSchema.safeParse(await request.json().catch(() => null))
  if (!input.success) {
    return NextResponse.json({ error: 'Vyberte dárek a vyplňte jméno obdarovaného.' }, { status: 400 })
  }

  const changed = await prisma.giftOrder.updateMany({
    where: { personalizationToken: token, paidAt: { not: null }, personalizedAt: null },
    data: { ...input.data, personalizedAt: new Date() },
  })
  if (changed.count) return NextResponse.json({ ready: true }, { status: 201 })

  const order = await prisma.giftOrder.findUnique({
    where: { personalizationToken: token },
    select: { paidAt: true, personalizedAt: true },
  })
  if (order?.paidAt && order.personalizedAt) return NextResponse.json({ ready: true })
  return NextResponse.json({ error: 'Odkaz na objednávku neplatí.' }, { status: 404 })
}
