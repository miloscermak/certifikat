import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { requireAdmin } from '@/lib/auth'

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
      where: { id: id.toUpperCase() },
    })

    if (!certificate) {
      return NextResponse.json(
        { error: 'Certifikát nenalezen' },
        { status: 404 }
      )
    }

    return NextResponse.json(certificate)
  } catch (error) {
    console.error('Error fetching certificate:', error)
    return NextResponse.json(
      { error: 'Nepodařilo se načíst certifikát' },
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

    const existing = await prisma.certificate.findUnique({
      where: { id },
    })

    if (!existing) {
      return NextResponse.json(
        { error: 'Certifikát nenalezen' },
        { status: 404 }
      )
    }

    await prisma.certificate.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting certificate:', error)
    return NextResponse.json(
      { error: 'Nepodařilo se smazat certifikát' },
      { status: 500 }
    )
  }
}
