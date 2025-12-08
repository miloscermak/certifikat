'use client'

import { useEffect, useState } from 'react'
import ComicBurst from './ComicBurst'
import HalftonePattern from './HalftonePattern'

interface CertificateCardProps {
  id: string
  type: 'event' | 'credit'
  recipientName: string
  giverName?: string | null
  message?: string | null
  eventName?: string | null
  eventDate?: string | Date | null
  eventTime?: string | null
  eventLocation?: string | null
  creditAmount?: number | null
  discountCode?: string | null
  used?: boolean
  showQR?: boolean
  className?: string
}

export default function CertificateCard({
  id,
  type,
  recipientName,
  giverName,
  message,
  eventName,
  eventDate,
  eventTime,
  eventLocation,
  creditAmount,
  discountCode,
  used = false,
  showQR = true,
  className = '',
}: CertificateCardProps) {
  const [qrCode, setQrCode] = useState<string | null>(null)

  useEffect(() => {
    if (showQR) {
      // Generate QR code client-side
      import('qrcode').then((QRCode) => {
        const url = `${window.location.origin}/${id}`
        QRCode.toDataURL(url, {
          width: 120,
          margin: 1,
          color: {
            dark: '#000000',
            light: '#FFF8E7',
          },
        }).then(setQrCode)
      })
    }
  }, [id, showQR])

  const formatDate = (date: string | Date | null | undefined) => {
    if (!date) return null
    const d = new Date(date)
    return d.toLocaleDateString('cs-CZ', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('cs-CZ', {
      style: 'currency',
      currency: 'CZK',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const bgColor = type === 'event' ? 'bg-comic-blue' : 'bg-comic-yellow'
  const accentColor = type === 'event' ? '#4ECDC4' : '#FFE135'

  return (
    <div
      className={`certificate-card comic-border rounded-2xl p-6 md:p-8 relative ${className} ${
        used ? 'opacity-60' : ''
      }`}
    >
      <HalftonePattern opacity={0.05} />

      {/* Header */}
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="font-bangers text-4xl md:text-5xl text-black comic-text-shadow-sm mb-2">
              Dárkový Certifikát
            </h1>
            <div className={`badge ${type === 'event' ? 'badge-event' : 'badge-credit'}`}>
              {type === 'event' ? 'Na akci' : 'Kredit'}
            </div>
            {used && (
              <div className="badge badge-used ml-2">Uplatněno</div>
            )}
          </div>

          <ComicBurst color={accentColor} size={80} points={10}>
            <span className="font-bangers text-sm text-black text-center leading-tight">
              {type === 'event' ? 'ZÁŽITEK!' : 'KREDIT!'}
            </span>
          </ComicBurst>
        </div>

        {/* Recipient */}
        <div className="mb-6">
          <p className="text-sm text-gray-600 mb-1">Pro:</p>
          <p className="font-bangers text-3xl md:text-4xl text-black">
            {recipientName}
          </p>
        </div>

        {/* Content based on type */}
        {type === 'event' ? (
          <div className={`${bgColor} comic-border-thin rounded-xl p-4 mb-6`}>
            <h2 className="font-bangers text-2xl md:text-3xl text-black mb-3">
              {eventName}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
              {eventDate && (
                <div className="flex items-center gap-2">
                  <span className="text-2xl">📅</span>
                  <span className="font-bold">{formatDate(eventDate)}</span>
                </div>
              )}
              {eventTime && (
                <div className="flex items-center gap-2">
                  <span className="text-2xl">⏰</span>
                  <span className="font-bold">{eventTime}</span>
                </div>
              )}
              {eventLocation && (
                <div className="flex items-center gap-2 md:col-span-2">
                  <span className="text-2xl">📍</span>
                  <span className="font-bold">{eventLocation}</span>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className={`${bgColor} comic-border-thin rounded-xl p-4 mb-6 text-center`}>
            <p className="text-sm text-gray-700 mb-2">Hodnota kreditu:</p>
            <p className="font-bangers text-4xl md:text-5xl text-black comic-text-shadow-sm">
              {creditAmount ? formatCurrency(creditAmount) : '-'}
            </p>
            {discountCode && (
              <div className="mt-4 bg-white rounded-lg p-3 inline-block">
                <p className="text-xs text-gray-600 mb-1">Slevový kód:</p>
                <p className="font-mono font-bold text-2xl tracking-wider">{discountCode}</p>
              </div>
            )}
          </div>
        )}

        {/* Message */}
        {message && (
          <div className="bg-white comic-border-thin rounded-xl p-4 mb-6">
            <p className="text-sm text-gray-600 mb-2">Osobní vzkaz:</p>
            <p className="font-comic text-lg italic">&ldquo;{message}&rdquo;</p>
            {giverName && (
              <p className="text-right text-sm text-gray-600 mt-2">— {giverName}</p>
            )}
          </div>
        )}

        {/* Footer with QR */}
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs text-gray-500 mb-1">Kód certifikátu:</p>
            <p className="font-mono font-bold text-lg">{id}</p>
          </div>

          {showQR && qrCode && (
            <div className="bg-cream p-2 rounded-lg border-2 border-black">
              <img src={qrCode} alt="QR kód" className="w-24 h-24" />
            </div>
          )}
        </div>

        {/* Inspiruj.se branding */}
        <div className="mt-6 pt-4 border-t-2 border-dashed border-gray-300 text-center">
          <p className="font-bangers text-xl text-gray-500">
            Inspiruj.se
          </p>
          <p className="text-xs text-gray-400">darujiai.cz</p>
        </div>
      </div>
    </div>
  )
}
