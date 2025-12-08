import prisma from './db'

// Characters that are easy to distinguish (no 0/O, 1/I/L confusion)
const SAFE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'

/**
 * Generate a unique code for certificates or discount codes
 */
export async function generateUniqueCode(length: number = 6): Promise<string> {
  let code: string
  let attempts = 0
  const maxAttempts = 100

  do {
    code = Array.from(
      { length },
      () => SAFE_CHARS[Math.floor(Math.random() * SAFE_CHARS.length)]
    ).join('')
    attempts++

    if (attempts >= maxAttempts) {
      throw new Error('Failed to generate unique code after maximum attempts')
    }
  } while (await codeExists(code))

  return code
}

/**
 * Check if a code already exists in the database
 */
async function codeExists(code: string): Promise<boolean> {
  const [certificate, discountCode] = await Promise.all([
    prisma.certificate.findUnique({ where: { id: code } }),
    prisma.certificate.findFirst({ where: { discountCode: code } }),
  ])
  return certificate !== null || discountCode !== null
}

/**
 * Format date for display
 */
export function formatDate(date: Date | string): string {
  const d = new Date(date)
  return d.toLocaleDateString('cs-CZ', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

/**
 * Format time for display
 */
export function formatTime(time: string): string {
  return time.replace(':', ':')
}

/**
 * Format currency
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('cs-CZ', {
    style: 'currency',
    currency: 'CZK',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

/**
 * Generate certificate URL
 */
export function getCertificateUrl(id: string): string {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://darujiai.cz'
  return `${baseUrl}/${id}`
}

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}
