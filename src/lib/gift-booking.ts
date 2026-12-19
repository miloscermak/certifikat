import { Prisma, type GiftKind } from '@prisma/client'
import type { z } from 'zod'
import prisma from './db'
import { giftDate, giftKindLabels } from './gift-config'
import { sendGiftMail } from './gift-email'
import { bookingSchema } from './gift-validation'

export async function availableGiftSlots(kind?: GiftKind) {
  const slots = await prisma.giftSlot.findMany({
    where: { kind, active: true, startsAt: { gt: new Date() } },
    include: { _count: { select: { bookings: true } } },
    orderBy: { startsAt: 'asc' },
  })
  return slots.filter((slot) => slot._count.bookings < slot.capacity)
}

export async function bookGift(token: string, input: z.infer<typeof bookingSchema>) {
  const order = await prisma.giftOrder.findUnique({
    where: { token },
    select: { id: true, paidAt: true, personalizationToken: true, personalizedAt: true, experience: true },
  })
  if (!order?.paidAt || (order.personalizationToken && !order.personalizedAt)) return { error: 'Certifikát jsme nenašli.', status: 404 } as const

  if (order.experience === 'consultation') {
    return { error: 'Termín konzultace si domluvte přes kontakt na certifikátu.', status: 409 } as const
  }

  try {
    return await prisma.$transaction(async (tx) => {
      // Zámek brání překročení kapacity při souběžných rezervacích.
      await tx.$queryRaw`SELECT "id" FROM "GiftSlot" WHERE "id" = ${input.slotId}::uuid FOR UPDATE`
      const existing = await tx.giftBooking.findUnique({ where: { orderId: order.id } })
      if (existing) {
        if (existing.slotId === input.slotId && existing.email === input.email && existing.name === input.name) {
          return { orderId: order.id }
        }
        return { error: 'Certifikát už má rezervaci.', status: 409 } as const
      }
      const slot = await tx.giftSlot.findUnique({
        where: { id: input.slotId },
        include: { _count: { select: { bookings: true } } },
      })
      if (!slot?.active || (order.experience && order.experience !== slot.kind) || slot.startsAt <= new Date() || slot._count.bookings >= slot.capacity) {
        return { error: 'Termín už není volný. Vyberte jiný.', status: 409 } as const
      }
      await tx.giftBooking.create({ data: { ...input, orderId: order.id } })
      return { orderId: order.id }
    })
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return { error: 'Certifikát už má rezervaci.', status: 409 } as const
    }
    throw error
  }
}

export async function sendBookingConfirmation(orderId: string) {
  const booking = await prisma.giftBooking.findUnique({
    where: { orderId },
    include: { slot: true },
  })
  if (!booking || booking.sentAt) return
  const { slot } = booking
  const instructions = [slot.details, slot.meetingUrl].filter(Boolean)
  await sendGiftMail('gift-booking/' + orderId, {
    to: booking.email,
    subject: 'Potvrzení termínu · Inspiruj.se',
    text: [
      'Dobrý den,',
      'Termín máte rezervovaný.',
      giftKindLabels[slot.kind] + ' · ' + slot.title + '\n' + giftDate(slot.startsAt) + ' · ' + slot.duration + ' min',
      ...instructions,
      'Těšíme se na vás!\nInspiruj.se',
    ].join('\n\n'),
  })
  await prisma.giftBooking.update({ where: { orderId }, data: { sentAt: new Date() } })
}
