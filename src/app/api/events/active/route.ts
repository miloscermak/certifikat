import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

// GET /api/events/active - List only active future events (public)
export async function GET() {
  try {
    const events = await prisma.event.findMany({
      where: {
        active: true,
        date: { gte: new Date() },
      },
      orderBy: { date: 'asc' },
    })

    return NextResponse.json({ events })
  } catch (error) {
    console.error('Error fetching active events:', error)
    const errorMessage = error instanceof Error ? error.message : String(error)
    return NextResponse.json(
      {
        error: 'Nepodařilo se načíst akce',
        details: process.env.NODE_ENV === 'development' ? errorMessage : undefined
      },
      { status: 500 }
    )
  }
}
