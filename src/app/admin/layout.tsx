'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null)
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (pathname === '/admin') {
      // Login page doesn't need auth check here
      setAuthenticated(false)
      return
    }

    fetch('/api/auth')
      .then((res) => res.json())
      .then((data) => {
        if (!data.authenticated) {
          router.replace('/admin')
        } else {
          setAuthenticated(true)
        }
      })
      .catch(() => router.replace('/admin'))
  }, [pathname, router])

  const handleLogout = async () => {
    await fetch('/api/auth', { method: 'DELETE' })
    router.replace('/admin')
  }

  // Show loading while checking auth for protected routes
  if (pathname !== '/admin' && authenticated === null) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <div className="spinner" />
      </div>
    )
  }

  // Login page - render without admin nav
  if (pathname === '/admin') {
    return children
  }

  // Protected admin pages
  return (
    <div className="min-h-screen bg-cream">
      {/* Admin header */}
      <header className="bg-black text-white border-b-4 border-comic-yellow">
        <nav className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-8">
              <Link
                href="/"
                className="font-bangers text-2xl text-comic-yellow hover:text-white transition-colors"
              >
                Dárkový Certifikát
              </Link>

              <div className="hidden md:flex items-center gap-6">
                <Link
                  href="/admin/certificates"
                  className={`font-comic font-bold transition-colors ${
                    pathname === '/admin/certificates'
                      ? 'text-comic-yellow'
                      : 'text-white hover:text-comic-yellow'
                  }`}
                >
                  Certifikáty
                </Link>
                <Link
                  href="/admin/events"
                  className={`font-comic font-bold transition-colors ${
                    pathname === '/admin/events'
                      ? 'text-comic-yellow'
                      : 'text-white hover:text-comic-yellow'
                  }`}
                >
                  Akce
                </Link>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="font-comic text-sm text-gray-400 hover:text-white transition-colors"
            >
              Odhlásit se
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile navigation */}
      <div className="md:hidden bg-gray-900 border-b-2 border-gray-700">
        <div className="flex">
          <Link
            href="/admin/certificates"
            className={`flex-1 py-3 text-center font-comic font-bold transition-colors ${
              pathname === '/admin/certificates'
                ? 'text-comic-yellow bg-gray-800'
                : 'text-white'
            }`}
          >
            Certifikáty
          </Link>
          <Link
            href="/admin/events"
            className={`flex-1 py-3 text-center font-comic font-bold transition-colors ${
              pathname === '/admin/events'
                ? 'text-comic-yellow bg-gray-800'
                : 'text-white'
            }`}
          >
            Akce
          </Link>
        </div>
      </div>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">{children}</main>
    </div>
  )
}
