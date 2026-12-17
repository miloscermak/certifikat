import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'

function jwtSecret() {
  const secret = process.env.JWT_SECRET
  return secret && secret.length >= 32 ? new TextEncoder().encode(secret) : null
}

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD
const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || '').split(',').filter(Boolean)

export interface JWTPayload {
  isAdmin: boolean
  email?: string
  iat: number
  exp: number
}

/**
 * Verify admin password
 */
export async function verifyPassword(password: string): Promise<boolean> {
  // If ADMIN_PASSWORD looks like a bcrypt hash, compare as hash
  if (!ADMIN_PASSWORD || !jwtSecret()) return false
  if (ADMIN_PASSWORD.startsWith('$2')) {
    return bcrypt.compare(password, ADMIN_PASSWORD)
  }
  // Otherwise, direct comparison (for development)
  return password === ADMIN_PASSWORD
}

/**
 * Check if email is in admin whitelist
 */
export function isAdminEmail(email: string): boolean {
  if (ADMIN_EMAILS.length === 0) return false
  return ADMIN_EMAILS.includes(email.toLowerCase())
}

/**
 * Create a JWT token
 */
export async function createToken(payload: Partial<JWTPayload>): Promise<string> {
  const secret = jwtSecret()
  if (!secret) throw new Error('Chybí JWT_SECRET.')
  const token = await new SignJWT({ ...payload, isAdmin: true })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(secret)

  return token
}

/**
 * Verify a JWT token
 */
export async function verifyToken(token: string): Promise<JWTPayload | null> {
  try {
    const secret = jwtSecret()
    if (!secret) return null
    const { payload } = await jwtVerify(token, secret, { algorithms: ['HS256'] })
    return payload as unknown as JWTPayload
  } catch {
    return null
  }
}

/**
 * Get token from request (cookie or Authorization header)
 */
export function getTokenFromRequest(request: NextRequest): string | null {
  // Check Authorization header first
  const authHeader = request.headers.get('Authorization')
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.slice(7)
  }

  // Check cookie
  const token = request.cookies.get('adminToken')?.value
  return token || null
}

/**
 * Middleware to check if user is authenticated as admin
 */
export async function requireAdmin(request: NextRequest): Promise<NextResponse | null> {
  const token = getTokenFromRequest(request)

  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const payload = await verifyToken(token)
  if (!payload || !payload.isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  return null // Authentication successful
}

/**
 * Set auth cookie
 */
export async function setAuthCookie(token: string): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.set('adminToken', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24, // 24 hours
    path: '/',
  })
}

/**
 * Clear auth cookie
 */
export async function clearAuthCookie(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete('adminToken')
}

/**
 * Get current admin session from cookies (for server components)
 */
export async function getSession(): Promise<JWTPayload | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get('adminToken')?.value

  if (!token) return null

  return verifyToken(token)
}
