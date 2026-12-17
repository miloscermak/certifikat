import { notFound } from 'next/navigation'
import { prisma } from '@/lib/db'
import Link from 'next/link'

interface PageProps {
  params: Promise<{ kod: string }>
}

export default async function CertificatePage({ params }: PageProps) {
  const { kod } = await params
  const certificate = await prisma.certificate.findUnique({
    where: { id: kod.toUpperCase() },
  })

  if (!certificate) {
    notFound()
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-2xl">
        <div className="certificate text-center">
          <p className="text-sm text-indigo-600 font-medium mb-4">
            Dárkový certifikát
          </p>

          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
            {certificate.nazev}
          </h1>

          <div className="text-xl text-gray-700 mb-8">
            pro <span className="font-semibold">{certificate.jmeno}</span>
          </div>

          {certificate.zprava && (
            <div className="bg-white/60 rounded-xl p-6 mb-8">
              <p className="text-gray-600 italic">
                &ldquo;{certificate.zprava}&rdquo;
              </p>
            </div>
          )}

          <div className="text-sm text-gray-500">
            Kód: <span className="font-mono font-semibold">{certificate.id}</span>
          </div>
        </div>

        <div className="text-center mt-8">
          <Link href="/" className="text-blue-600 hover:text-blue-700 text-sm">
            &larr; Zpět na hlavní stránku
          </Link>
        </div>
      </div>
    </main>
  )
}
