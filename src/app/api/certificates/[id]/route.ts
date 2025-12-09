import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { requireAdmin, getTokenFromRequest, verifyToken } from '@/lib/auth'
import { updateCertificateSchema } from '@/lib/validation'

interface RouteParams {
  params: Promise<{ id: string }>
}

// GET /api/certificates/:id - Get certificate details (public)
export async function GET(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { id } = await params

    const certificate = await prisma.certificate.findUnique({
      where: { id },
      include: { event: true },
    })

    if (!certificate) {
      return NextResponse.json(
        { error: 'Certifikát nenalezen' },
        { status: 404 }
      )
    }

    // For public access, return limited data
    const token = getTokenFromRequest(request)
    const isAdmin = token ? await verifyToken(token) : null

    if (isAdmin) {
      return NextResponse.json(certificate)
    }

    // Public view - hide sensitive data
    return NextResponse.json({
      id: certificate.id,
      type: certificate.type,
      recipientName: certificate.recipientName,
      giverName: certificate.giverName,
      message: certificate.message,
      eventName: certificate.eventName,
      eventDate: certificate.eventDate,
      eventTime: certificate.eventTime,
      eventLocation: certificate.eventLocation,
      creditAmount: certificate.creditAmount,
      used: certificate.used,
      event: certificate.event ? {
        id: certificate.event.id,
        name: certificate.event.name,
        date: certificate.event.date,
        time: certificate.event.time,
        location: certificate.event.location,
        description: certificate.event.description,
      } : null,
    })
  } catch (error) {
    console.error('Error fetching certificate:', error)
    const errorMessage = error instanceof Error ? error.message : String(error)
    return NextResponse.json(
      {
        error: 'Nepodařilo se načíst certifikát',
        details: process.env.NODE_ENV === 'development' ? errorMessage : undefined
      },
      { status: 500 }
    )
  }
}

// PATCH /api/certificates/:id - Update certificate (admin only)
export async function PATCH(
  request: NextRequest,
  { params }: RouteParams
) {
  const authError = await requireAdmin(request)
  if (authError) return authError

  try {
    const { id } = await params
    const body = await request.json()
    const validation = updateCertificateSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Neplatná data', details: validation.error.errors },
        { status: 400 }
      )
    }

    const data = validation.data

    // Check if certificate exists
    const existing = await prisma.certificate.findUnique({
      where: { id },
    })

    if (!existing) {
      return NextResponse.json(
        { error: 'Certifikát nenalezen' },
        { status: 404 }
      )
    }

    // Prepare update data
    const updateData: Record<string, unknown> = {}

    if (data.recipientName !== undefined) updateData.recipientName = data.recipientName
    if (data.giverName !== undefined) updateData.giverName = data.giverName
    if (data.message !== undefined) updateData.message = data.message
    if (data.eventId !== undefined) updateData.eventId = data.eventId
    if (data.eventName !== undefined) updateData.eventName = data.eventName
    if (data.eventDate !== undefined) updateData.eventDate = data.eventDate ? new Date(data.eventDate) : null
    if (data.eventTime !== undefined) updateData.eventTime = data.eventTime
    if (data.eventLocation !== undefined) updateData.eventLocation = data.eventLocation
    if (data.creditAmount !== undefined) updateData.creditAmount = data.creditAmount

    // Handle used status
    if (data.used !== undefined) {
      updateData.used = data.used
      updateData.usedAt = data.used ? new Date() : null
    }

    const certificate = await prisma.certificate.update({
      where: { id },
      data: updateData,
      include: { event: true },
    })

    return NextResponse.json(certificate)
  } catch (error) {
    console.error('Error updating certificate:', error)
    const errorMessage = error instanceof Error ? error.message : String(error)
    return NextResponse.json(
      {
        error: 'Nepodařilo se aktualizovat certifikát',
        details: process.env.NODE_ENV === 'development' ? errorMessage : undefined
      },
      { status: 500 }
    )
  }
}

// DELETE /api/certificates/:id - Delete certificate (admin only)
export async function DELETE(
  request: NextRequest,
  { params }: RouteParams
) {
  const authError = await requireAdmin(request)
  if (authError) return authError

  try {
    const { id } = await params

    // Check if certificate exists
    const existing = await prisma.certificate.findUnique({
      where: { id },
    })

    if (!existing) {
      return NextResponse.json(
        { error: 'Certifikát nenalezen' },
        { status: 404 }
      )
    }

    // Delete related reservations first
    await prisma.reservation.deleteMany({
      where: { certificateId: id },
    })

    // Delete certificate
    await prisma.certificate.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting certificate:', error)
    const errorMessage = error instanceof Error ? error.message : String(error)
    return NextResponse.json(
      {
        error: 'Nepodařilo se smazat certifikát',
        details: process.env.NODE_ENV === 'development' ? errorMessage : undefined
      },
      { status: 500 }
    )
  }
}
