import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Darujte AI · Vánoční certifikát Inspiruj.se',
  description: 'Daruj zážitek s umělou inteligencí',
  openGraph: {
    title: 'Darujte AI · Vánoční certifikát Inspiruj.se',
    description: 'Daruj zážitek s umělou inteligencí',
    url: 'https://certifikat.inspiruj.se',
    siteName: 'Daruj AI',
    locale: 'cs_CZ',
    type: 'website',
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
      <body>
        {children}
      </body>
    </html>
  )
}
