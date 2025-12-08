import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import prisma from '@/lib/db'
import CertificateCard from '@/components/CertificateCard'
import Layout from '@/components/Layout'
import Link from 'next/link'

interface PageProps {
  params: Promise<{ id: string }>
}

async function getCertificate(id: string) {
  const certificate = await prisma.certificate.findUnique({
    where: { id: id.toUpperCase() },
    include: { event: true },
  })
  return certificate
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params
  const certificate = await getCertificate(id)

  if (!certificate) {
    return {
      title: 'Certifikát nenalezen',
    }
  }

  const title = certificate.type === 'event'
    ? `Dárkový certifikát pro ${certificate.recipientName} - ${certificate.eventName}`
    : `Dárkový certifikát pro ${certificate.recipientName}`

  return {
    title: `${title} | Inspiruj.se`,
    description: certificate.message || 'Dárkový certifikát na workshop nebo akci Inspiruj.se',
    openGraph: {
      title,
      description: certificate.message || 'Dárkový certifikát na workshop nebo akci Inspiruj.se',
    },
  }
}

export default async function CertificatePage({ params }: PageProps) {
  const { id } = await params
  const certificate = await getCertificate(id)

  if (!certificate) {
    notFound()
  }

  return (
    <Layout>
      <div className="min-h-screen py-8 md:py-16">
        <div className="max-w-2xl mx-auto px-4">
          {/* Back link */}
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-comic text-gray-600 hover:text-black mb-8 transition-colors"
          >
            ← Zpět na hlavní stránku
          </Link>

          {/* Certificate */}
          <CertificateCard
            id={certificate.id}
            type={certificate.type}
            recipientName={certificate.recipientName}
            giverName={certificate.giverName}
            message={certificate.message}
            eventName={certificate.eventName || certificate.event?.name}
            eventDate={certificate.eventDate || certificate.event?.date}
            eventTime={certificate.eventTime || certificate.event?.time}
            eventLocation={certificate.eventLocation || certificate.event?.location}
            creditAmount={certificate.creditAmount}
            discountCode={certificate.discountCode}
            used={certificate.used}
          />

          {/* Actions */}
          <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => window.print()}
              className="btn btn-secondary"
            >
              🖨️ Vytisknout
            </button>
            <button
              onClick={() => {
                if (navigator.share) {
                  navigator.share({
                    title: `Dárkový certifikát pro ${certificate.recipientName}`,
                    url: window.location.href,
                  })
                } else {
                  navigator.clipboard.writeText(window.location.href)
                  alert('Odkaz zkopírován!')
                }
              }}
              className="btn btn-primary"
            >
              📤 Sdílet
            </button>
          </div>

          {/* Event info */}
          {certificate.type === 'event' && certificate.event && (
            <div className="mt-8 bg-white comic-border rounded-xl p-6">
              <h2 className="font-bangers text-2xl mb-4">O akci</h2>
              {certificate.event.description && (
                <p className="font-comic text-gray-700 mb-4">
                  {certificate.event.description}
                </p>
              )}
              {certificate.event.price && (
                <p className="font-comic">
                  <strong>Běžná cena:</strong>{' '}
                  {new Intl.NumberFormat('cs-CZ', {
                    style: 'currency',
                    currency: 'CZK',
                    minimumFractionDigits: 0,
                  }).format(certificate.event.price)}
                </p>
              )}
              <div className="mt-4">
                <a
                  href="https://inspiruj.se"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost"
                >
                  Více o Inspiruj.se →
                </a>
              </div>
            </div>
          )}

          {/* Credit redemption info */}
          {certificate.type === 'credit' && !certificate.used && certificate.discountCode && (
            <div className="mt-8 bg-comic-yellow comic-border rounded-xl p-6 text-center">
              <h2 className="font-bangers text-2xl mb-4">Jak uplatnit kredit</h2>
              <ol className="font-comic text-left space-y-3 mb-6">
                <li className="flex items-start gap-3">
                  <span className="bg-black text-white rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0">1</span>
                  <span>Navštivte web <a href="https://inspiruj.se" className="underline font-bold">inspiruj.se</a></span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="bg-black text-white rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0">2</span>
                  <span>Vyberte si akci podle svého zájmu</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="bg-black text-white rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0">3</span>
                  <span>Při platbě zadejte slevový kód <strong className="font-mono">{certificate.discountCode}</strong></span>
                </li>
              </ol>
              <a
                href="https://inspiruj.se"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                Vybrat akci →
              </a>
            </div>
          )}

          {/* Used notice */}
          {certificate.used && (
            <div className="mt-8 bg-gray-200 comic-border rounded-xl p-6 text-center">
              <p className="font-bangers text-2xl text-gray-600">
                Tento certifikát byl již uplatněn
              </p>
              {certificate.usedAt && (
                <p className="font-comic text-gray-500 mt-2">
                  Datum uplatnění:{' '}
                  {new Date(certificate.usedAt).toLocaleDateString('cs-CZ', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Print styles */}
      <style jsx global>{`
        @media print {
          header, footer, .btn, a[href="/"] {
            display: none !important;
          }
          .comic-border {
            box-shadow: none !important;
            border-width: 2px !important;
          }
          body {
            background: white !important;
          }
        }
      `}</style>
    </Layout>
  )
}
