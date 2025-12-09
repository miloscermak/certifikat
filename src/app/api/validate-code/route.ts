import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { validateCodeSchema } from '@/lib/validation'

// POST /api/validate-code - Validate a discount code
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validation = validateCodeSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Neplatná data', details: validation.error.errors },
        { status: 400 }
      )
    }

    const { code } = validation.data
    const upperCode = code.toUpperCase()

    // Find certificate by discount code
    const certificate = await prisma.certificate.findFirst({
      where: {
        discountCode: upperCode,
        type: 'credit',
      },
    })

    if (!certificate) {
      return NextResponse.json({
        valid: false,
        error: 'Kód nebyl nalezen',
      })
    }

    if (certificate.used) {
      return NextResponse.json({
        valid: false,
        error: 'Tento kód již byl uplatněn',
        usedAt: certificate.usedAt,
      })
    }

    return NextResponse.json({
      valid: true,
      amount: certificate.creditAmount,
      certificateId: certificate.id,
      recipientName: certificate.recipientName,
    })
  } catch (error) {
    console.error('Error validating code:', error)
    const errorMessage = error instanceof Error ? error.message : String(error)
    return NextResponse.json(
      {
        error: 'Nepodařilo se ověřit kód',
        details: process.env.NODE_ENV === 'development' ? errorMessage : undefined
      },
      { status: 500 }
    )
  }
}
