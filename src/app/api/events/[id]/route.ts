import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { updateEventSchema } from '@/lib/validation'

interface RouteParams {
  params: Promise<{ id: string }>
}

// GET /api/events/:id - Get event details
export async function GET(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { id } = await params

    const event = await prisma.event.findUnique({
      where: { id },
      include: {
        _count: {
          select: { certificates: true },
        },
      },
    })

    if (!event) {
      return NextResponse.json(
        { error: 'Akce nenalezena' },
        { status: 404 }
      )
    }

    return NextResponse.json(event)
  } catch (error) {
    console.error('Error fetching event:', error)
    const errorMessage = error instanceof Error ? error.message : String(error)
    return NextResponse.json(
      {
        error: 'Nepodařilo se načíst akci',
        details: process.env.NODE_ENV === 'development' ? errorMessage : undefined
      },
      { status: 500 }
    )
  }
}

// PATCH /api/events/:id - Update event (admin only)
export async function PATCH(
  request: NextRequest,
  { params }: RouteParams
) {
  const authError = await requireAdmin(request)
  if (authError) return authError

  try {
    const { id } = await params
    const body = await request.json()
    const validation = updateEventSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Neplatná data', details: validation.error.errors },
        { status: 400 }
      )
    }

    const data = validation.data

    // Check if event exists
    const existing = await prisma.event.findUnique({
      where: { id },
    })

    if (!existing) {
      return NextResponse.json(
        { error: 'Akce nenalezena' },
        { status: 404 }
      )
    }

    // Prepare update data
    const updateData: Record<string, unknown> = {}

    if (data.name !== undefined) updateData.name = data.name
    if (data.date !== undefined) updateData.date = new Date(data.date)
    if (data.time !== undefined) updateData.time = data.time
    if (data.location !== undefined) updateData.location = data.location
    if (data.description !== undefined) updateData.description = data.description
    if (data.price !== undefined) updateData.price = data.price
    if (data.capacity !== undefined) updateData.capacity = data.capacity
    if (data.active !== undefined) updateData.active = data.active

    const event = await prisma.event.update({
      where: { id },
      data: updateData,
    })

    return NextResponse.json(event)
  } catch (error) {
    console.error('Error updating event:', error)
    const errorMessage = error instanceof Error ? error.message : String(error)
    return NextResponse.json(
      {
        error: 'Nepodařilo se aktualizovat akci',
        details: process.env.NODE_ENV === 'development' ? errorMessage : undefined
      },
      { status: 500 }
    )
  }
}

// DELETE /api/events/:id - Delete event (admin only)
export async function DELETE(
  request: NextRequest,
  { params }: RouteParams
) {
  const authError = await requireAdmin(request)
  if (authError) return authError

  try {
    const { id } = await params

    // Check if event exists
    const existing = await prisma.event.findUnique({
      where: { id },
      include: {
        _count: {
          select: { certificates: true },
        },
      },
    })

    if (!existing) {
      return NextResponse.json(
        { error: 'Akce nenalezena' },
        { status: 404 }
      )
    }

    // Check if there are certificates linked to this event
    if (existing._count.certificates > 0) {
      return NextResponse.json(
        { error: 'Nelze smazat akci, která má přiřazené certifikáty' },
        { status: 400 }
      )
    }

    // Delete event
    await prisma.event.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting event:', error)
    const errorMessage = error instanceof Error ? error.message : String(error)
    return NextResponse.json(
      {
        error: 'Nepodařilo se smazat akci',
        details: process.env.NODE_ENV === 'development' ? errorMessage : undefined
      },
      { status: 500 }
    )
  }
}
