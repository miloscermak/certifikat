import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { generateUniqueCode } from '@/lib/utils'
import { createCertificateSchema } from '@/lib/validation'

// GET /api/certificates - List all certificates (admin only)
export async function GET(request: NextRequest) {
  const authError = await requireAdmin(request)
  if (authError) return authError

  try {
    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type')
    const used = searchParams.get('used')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')
    const skip = (page - 1) * limit

    const where: Record<string, unknown> = {}
    if (type === 'event' || type === 'credit') {
      where.type = type
    }
    if (used === 'true') where.used = true
    if (used === 'false') where.used = false

    const [certificates, total] = await Promise.all([
      prisma.certificate.findMany({
        where,
        include: { event: true },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.certificate.count({ where }),
    ])

    return NextResponse.json({
      certificates,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Error fetching certificates:', error)
    const errorMessage = error instanceof Error ? error.message : String(error)
    return NextResponse.json(
      {
        error: 'Nepodařilo se načíst certifikáty',
        details: process.env.NODE_ENV === 'development' ? errorMessage : undefined
      },
      { status: 500 }
    )
  }
}

// POST /api/certificates - Create a new certificate (admin only)
export async function POST(request: NextRequest) {
  const authError = await requireAdmin(request)
  if (authError) return authError

  try {
    const body = await request.json()
    const validation = createCertificateSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Neplatná data', details: validation.error.errors },
        { status: 400 }
      )
    }

    const data = validation.data

    // Generate unique IDs
    const id = await generateUniqueCode(6)
    const discountCode = data.type === 'credit' ? await generateUniqueCode(5) : null

    // If event is selected by ID, fetch event details
    let eventDetails = {}
    if (data.eventId) {
      const event = await prisma.event.findUnique({
        where: { id: data.eventId },
      })
      if (event) {
        eventDetails = {
          eventName: event.name,
          eventDate: event.date,
          eventTime: event.time,
          eventLocation: event.location,
        }
      }
    }

    const certificate = await prisma.certificate.create({
      data: {
        id,
        type: data.type,
        recipientName: data.recipientName,
        giverName: data.giverName || null,
        message: data.message || null,
        eventId: data.eventId || null,
        eventName: data.eventName || (eventDetails as { eventName?: string }).eventName || null,
        eventDate: data.eventDate ? new Date(data.eventDate) : (eventDetails as { eventDate?: Date }).eventDate || null,
        eventTime: data.eventTime || (eventDetails as { eventTime?: string }).eventTime || null,
        eventLocation: data.eventLocation || (eventDetails as { eventLocation?: string }).eventLocation || null,
        creditAmount: data.creditAmount || null,
        discountCode,
      },
      include: { event: true },
    })

    return NextResponse.json(certificate, { status: 201 })
  } catch (error) {
    console.error('Error creating certificate:', error)
    const errorMessage = error instanceof Error ? error.message : String(error)
    return NextResponse.json(
      {
        error: 'Nepodařilo se vytvořit certifikát',
        details: process.env.NODE_ENV === 'development' ? errorMessage : undefined
      },
      { status: 500 }
    )
  }
}
