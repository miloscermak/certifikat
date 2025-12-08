'use client'

import Link from 'next/link'

interface LayoutProps {
  children: React.ReactNode
  showNav?: boolean
}

export default function Layout({ children, showNav = true }: LayoutProps) {
  return (
    <div className="min-h-screen bg-cream">
      {showNav && (
        <header className="bg-comic-yellow border-b-4 border-black">
          <nav className="max-w-7xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <Link href="/" className="font-bangers text-2xl md:text-3xl text-black hover:text-comic-orange transition-colors">
                Dárkový Certifikát
              </Link>

              <div className="flex items-center gap-4">
                <Link
                  href="/"
                  className="font-comic font-bold text-black hover:text-comic-orange transition-colors"
                >
                  Domů
                </Link>
                <Link
                  href="/admin"
                  className="font-comic font-bold text-black hover:text-comic-orange transition-colors"
                >
                  Admin
                </Link>
              </div>
            </div>
          </nav>
        </header>
      )}

      <main>{children}</main>

      <footer className="bg-black text-white py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="font-bangers text-2xl mb-2">Inspiruj.se</p>
          <p className="text-sm text-gray-400">
            Dárkové certifikáty na workshopy a akce
          </p>
          <p className="text-xs text-gray-500 mt-4">
            © {new Date().getFullYear()} darujiai.cz
          </p>
        </div>
      </footer>
    </div>
  )
}
