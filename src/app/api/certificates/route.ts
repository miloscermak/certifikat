import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { generateUniqueCode } from '@/lib/utils'

// GET /api/certificates - List all certificates (admin only)
export async function GET(request: NextRequest) {
  const authError = await requireAdmin(request)
  if (authError) return authError

  try {
    const certificates = await prisma.certificate.findMany({
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(certificates)
  } catch (error) {
    console.error('Error fetching certificates:', error)
    return NextResponse.json(
      { error: 'Nepodařilo se načíst certifikáty' },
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
    const { nazev, jmeno, zprava } = body

    if (!nazev || !jmeno) {
      return NextResponse.json(
        { error: 'Název a jméno jsou povinné' },
        { status: 400 }
      )
    }

    const id = await generateUniqueCode()

    const certificate = await prisma.certificate.create({
      data: {
        id,
        nazev,
        jmeno,
        zprava: zprava || null,
      },
    })

    return NextResponse.json(certificate, { status: 201 })
  } catch (error) {
    console.error('Error creating certificate:', error)
    return NextResponse.json(
      { error: 'Nepodařilo se vytvořit certifikát' },
      { status: 500 }
    )
  }
}
