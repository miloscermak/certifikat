import { z } from 'zod'

export const giftTokenSchema = z.string().regex(/^[a-f0-9]{48}$/)
export const giftIdSchema = z.string().uuid()
export const giftEmail = z.string().trim().email('Zadejte platný e-mail.').max(254)
export const personName = z.string().trim().min(1, 'Vyplňte jméno.').max(70)
const oneLine = (value: string) => !/[\u0000-\u001f\u007f]/.test(value)
const httpsLink = z.string().trim().max(500).url().refine((value) => value.startsWith('https://'))

export const orderSchema = z.object({
  id: giftIdSchema,
  buyerEmail: giftEmail,
  promotionCode: z.string().trim().max(64).refine(oneLine).transform((value) => value.toUpperCase()).default(''),
})

export const personalizationSchema = z.object({
  experience: z.enum(['workshop', 'consultation']),
  recipient: personName.refine(oneLine),
  giver: z.string().trim().max(70).refine(oneLine),
  dedication: z.string().trim().max(240),
})

export const bookingSchema = z.object({
  slotId: giftIdSchema,
  email: giftEmail,
  name: personName.refine(oneLine),
})

export const slotSchema = z.object({
  kind: z.enum(['workshop', 'consultation']),
  title: z.string().trim().min(1).max(100).refine(oneLine),
  startsAt: z.string().regex(/^\d{4}-\d\d-\d\dT\d\d:\d\d$/),
  duration: z.number().int().min(15).max(720),
  capacity: z.number().int().min(1).max(100),
  details: z.string().trim().max(300),
  meetingUrl: z.union([z.literal(''), httpsLink]),
})
