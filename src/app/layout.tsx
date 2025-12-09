import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Dárkový Certifikát | Inspiruj.se',
  description: 'Darujte zážitek - dárkové certifikáty na workshopy a akce Inspiruj.se',
  keywords: ['dárkový certifikát', 'workshop', 'kurz', 'inspiruj.se', 'dárek'],
  authors: [{ name: 'Inspiruj.se' }],
  icons: {
    icon: '/favicon.svg',
  },
  openGraph: {
    title: 'Dárkový Certifikát | Inspiruj.se',
    description: 'Darujte zážitek - dárkové certifikáty na workshopy a akce Inspiruj.se',
    url: 'https://darujiai.cz',
    siteName: 'Dárkový Certifikát',
    locale: 'cs_CZ',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Dárkový Certifikát | Inspiruj.se',
    description: 'Darujte zážitek - dárkové certifikáty na workshopy a akce',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="cs">
      <body className="min-h-screen bg-cream">
        {children}
      </body>
    </html>
  )
}
