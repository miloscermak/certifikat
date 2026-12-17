import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth'
import prisma from '@/lib/db'
import { sendBookingConfirmation } from '@/lib/gift-booking'
import { parsePragueDate } from '@/lib/gift-config'
import { deliverGift } from '@/lib/gift-payments'
import { giftIdSchema, slotSchema } from '@/lib/gift-validation'

export async function POST(request: NextRequest) {
  const authError = await requireAdmin(request)
  if (authError) return authError
  const body = await request.json().catch(() => null)

  try {
    const id = giftIdSchema.safeParse(body?.id)
    if (body?.action === 'hide' && id.success) {
      await prisma.giftSlot.update({ where: { id: id.data }, data: { active: false } })
      return NextResponse.json({ ok: true })
    }
    if (body?.action === 'sendGift' && id.success) {
      await deliverGift(id.data)
      return NextResponse.json({ ok: true })
    }
    if (body?.action === 'sendBooking' && id.success) {
      await sendBookingConfirmation(id.data)
      return NextResponse.json({ ok: true })
    }
    const slot = slotSchema.safeParse(body)
    if (!slot.success) {
      return NextResponse.json({ error: 'Zkontrolujte údaje o termínu. Odkaz musí začínat https://.' }, { status: 400 })
    }
    const startsAt = parsePragueDate(slot.data.startsAt)
    if (!startsAt || startsAt <= new Date()) {
      return NextResponse.json({ error: 'Zadejte datum a čas v budoucnosti.' }, { status: 400 })
    }
    await prisma.giftSlot.create({
      data: { ...slot.data, startsAt, meetingUrl: slot.data.meetingUrl || null },
    })
    return NextResponse.json({ ok: true }, { status: 201 })
  } catch (error) {
    console.error('Gift administration failed', error instanceof Error ? error.name : 'unknown')
    return NextResponse.json({ error: 'Změnu se nepodařilo uložit.' }, { status: 500 })
  }
}
