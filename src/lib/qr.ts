import QRCode from 'qrcode'
import { getCertificateUrl } from './utils'

export interface QRCodeOptions {
  width?: number
  margin?: number
  darkColor?: string
  lightColor?: string
}

const defaultOptions: QRCodeOptions = {
  width: 120,
  margin: 1,
  darkColor: '#000000',
  lightColor: '#FFF8E7',
}

/**
 * Generate QR code as data URL for a certificate
 */
export async function generateQRCode(
  certificateId: string,
  options: QRCodeOptions = {}
): Promise<string> {
  const url = getCertificateUrl(certificateId)
  const mergedOptions = { ...defaultOptions, ...options }

  return QRCode.toDataURL(url, {
    width: mergedOptions.width,
    margin: mergedOptions.margin,
    color: {
      dark: mergedOptions.darkColor!,
      light: mergedOptions.lightColor!,
    },
  })
}

/**
 * Generate QR code as SVG string
 */
export async function generateQRCodeSVG(
  certificateId: string,
  options: QRCodeOptions = {}
): Promise<string> {
  const url = getCertificateUrl(certificateId)
  const mergedOptions = { ...defaultOptions, ...options }

  return QRCode.toString(url, {
    type: 'svg',
    width: mergedOptions.width,
    margin: mergedOptions.margin,
    color: {
      dark: mergedOptions.darkColor!,
      light: mergedOptions.lightColor!,
    },
  })
}
