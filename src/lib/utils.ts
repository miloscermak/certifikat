import prisma from './db'

// Characters that are easy to distinguish (no 0/O, 1/I/L confusion)
const SAFE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'

/**
 * Generate a unique 5-character code for certificates
 */
export async function generateUniqueCode(): Promise<string> {
  let code: string
  let attempts = 0
  const maxAttempts = 100

  do {
    code = Array.from(
      { length: 5 },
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
  const certificate = await prisma.certificate.findUnique({ where: { id: code } })
  return certificate !== null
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
 * Generate certificate URL
 */
export function getCertificateUrl(id: string): string {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://darujiai.cz'
  return `${baseUrl}/certifikat/${id}`
}
