import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import prisma from '@/lib/db'
import CertificateView from '@/components/CertificateView'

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

  // Serialize dates for client component
  const serializedCertificate = {
    ...certificate,
    eventDate: certificate.eventDate?.toISOString() || null,
    usedAt: certificate.usedAt?.toISOString() || null,
    createdAt: certificate.createdAt.toISOString(),
    updatedAt: certificate.updatedAt.toISOString(),
    event: certificate.event ? {
      ...certificate.event,
      date: certificate.event.date.toISOString(),
      createdAt: certificate.event.createdAt.toISOString(),
    } : null,
  }

  return <CertificateView certificate={serializedCertificate} />
}
