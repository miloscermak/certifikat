import { z } from 'zod'

// Certificate schemas
export const createCertificateSchema = z.object({
  type: z.enum(['event', 'credit']),
  recipientName: z.string().min(1, 'Jméno obdarovaného je povinné').max(255),
  giverName: z.string().max(255).optional().nullable(),
  message: z.string().optional().nullable(),

  // Event type fields
  eventId: z.string().max(6).optional().nullable(),
  eventName: z.string().max(255).optional().nullable(),
  eventDate: z.string().optional().nullable(),
  eventTime: z.string().max(10).optional().nullable(),
  eventLocation: z.string().max(255).optional().nullable(),

  // Credit type fields
  creditAmount: z.number().positive().optional().nullable(),
}).refine((data) => {
  if (data.type === 'event') {
    return data.eventId || data.eventName
  }
  if (data.type === 'credit') {
    return data.creditAmount && data.creditAmount > 0
  }
  return true
}, {
  message: 'Pro typ akce je nutné zadat událost, pro typ kredit je nutná částka',
})

export const updateCertificateSchema = z.object({
  recipientName: z.string().min(1).max(255).optional(),
  giverName: z.string().max(255).optional().nullable(),
  message: z.string().optional().nullable(),
  eventId: z.string().max(6).optional().nullable(),
  eventName: z.string().max(255).optional().nullable(),
  eventDate: z.string().optional().nullable(),
  eventTime: z.string().max(10).optional().nullable(),
  eventLocation: z.string().max(255).optional().nullable(),
  creditAmount: z.number().positive().optional().nullable(),
  used: z.boolean().optional(),
})

// Event schemas
export const createEventSchema = z.object({
  name: z.string().min(1, 'Název akce je povinný').max(255),
  date: z.string().min(1, 'Datum akce je povinné'),
  time: z.string().max(10).optional().nullable(),
  location: z.string().max(255).optional().nullable(),
  description: z.string().optional().nullable(),
  price: z.number().nonnegative().optional().nullable(),
  capacity: z.number().positive().optional().nullable(),
  active: z.boolean().optional(),
})

export const updateEventSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  date: z.string().optional(),
  time: z.string().max(10).optional().nullable(),
  location: z.string().max(255).optional().nullable(),
  description: z.string().optional().nullable(),
  price: z.number().nonnegative().optional().nullable(),
  capacity: z.number().positive().optional().nullable(),
  active: z.boolean().optional(),
})

// Auth schemas
export const loginSchema = z.object({
  password: z.string().min(1, 'Heslo je povinné'),
})

// Validate discount code
export const validateCodeSchema = z.object({
  code: z.string().min(1).max(6),
})

// Reservation schemas
export const createReservationSchema = z.object({
  certificateId: z.string().min(1),
  eventId: z.string().min(1),
  attendeeEmail: z.string().email('Neplatný e-mail'),
  attendeePhone: z.string().max(20).optional().nullable(),
  notes: z.string().optional().nullable(),
})

export type CreateCertificateInput = z.infer<typeof createCertificateSchema>
export type UpdateCertificateInput = z.infer<typeof updateCertificateSchema>
export type CreateEventInput = z.infer<typeof createEventSchema>
export type UpdateEventInput = z.infer<typeof updateEventSchema>
export type CreateReservationInput = z.infer<typeof createReservationSchema>
