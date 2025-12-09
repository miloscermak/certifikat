import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-gray-300 mb-4">404</h1>
        <p className="text-xl text-gray-600 mb-8">
          Stránka nenalezena
        </p>
        <Link href="/" className="btn btn-primary">
          Zpět na hlavní stránku
        </Link>
      </div>
    </main>
  )
}
