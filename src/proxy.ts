import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Simple in-memory rate limiting (for production, use Redis or similar)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>()

const RATE_LIMIT_WINDOW = 60 * 1000 // 1 minute
const RATE_LIMIT_MAX_REQUESTS = 60 // 60 requests per minute

function getRateLimitKey(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for')
  const ip = forwarded ? forwarded.split(',')[0].trim() : 'anonymous'
  return ip
}

function isRateLimited(key: string): boolean {
  const now = Date.now()
  const record = rateLimitMap.get(key)

  if (!record || now > record.resetTime) {
    rateLimitMap.set(key, { count: 1, resetTime: now + RATE_LIMIT_WINDOW })
    return false
  }

  if (record.count >= RATE_LIMIT_MAX_REQUESTS) {
    return true
  }

  record.count++
  return false
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Only rate limit API routes
  if (pathname.startsWith('/api/')) {
    const key = getRateLimitKey(request)

    if (isRateLimited(key)) {
      return NextResponse.json(
        { error: 'Příliš mnoho požadavků. Zkuste to znovu za chvíli.' },
        { status: 429 }
      )
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/api/auth', '/api/certificates/:path*', '/api/gifts/checkout', '/api/gifts/book/:path*', '/api/gifts/personalize/:path*', '/api/gifts/admin'],
}
