import { NextRequest, NextResponse } from 'next/server'
import { verifyPassword, createToken, setAuthCookie, clearAuthCookie, getSession } from '@/lib/auth'
import { loginSchema } from '@/lib/validation'

// POST /api/auth - Login
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validation = loginSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Neplatná data', details: validation.error.errors },
        { status: 400 }
      )
    }

    const { password } = validation.data
    const isValid = await verifyPassword(password)

    if (!isValid) {
      return NextResponse.json(
        { error: 'Nesprávné heslo' },
        { status: 401 }
      )
    }

    const token = await createToken({ isAdmin: true })
    await setAuthCookie(token)

    return NextResponse.json({ success: true, token })
  } catch (error) {
    console.error('Error during login:', error)
    const errorMessage = error instanceof Error ? error.message : String(error)
    return NextResponse.json(
      {
        error: 'Přihlášení selhalo',
        details: process.env.NODE_ENV === 'development' ? errorMessage : undefined
      },
      { status: 500 }
    )
  }
}

// GET /api/auth - Check session
export async function GET() {
  try {
    const session = await getSession()

    if (!session) {
      return NextResponse.json({ authenticated: false })
    }

    return NextResponse.json({
      authenticated: true,
      isAdmin: session.isAdmin,
    })
  } catch (error) {
    console.error('Error checking session:', error)
    return NextResponse.json({ authenticated: false })
  }
}

// DELETE /api/auth - Logout
export async function DELETE() {
  try {
    await clearAuthCookie()
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error during logout:', error)
    const errorMessage = error instanceof Error ? error.message : String(error)
    return NextResponse.json(
      {
        error: 'Odhlášení selhalo',
        details: process.env.NODE_ENV === 'development' ? errorMessage : undefined
      },
      { status: 500 }
    )
  }
}
