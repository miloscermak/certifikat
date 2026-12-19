import { NextRequest } from 'next/server'
import prisma from '@/lib/db'
import { giftOrigin } from '@/lib/gift-config'
import { giftPdf } from '@/lib/gift-pdf'
import { giftTokenSchema } from '@/lib/gift-validation'

export async function GET(_request: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  if (!giftTokenSchema.safeParse(token).success) return new Response(null, { status: 404 })
  const gift = await prisma.giftOrder.findUnique({ where: { token } })
  if (!gift?.paidAt || (gift.personalizationToken && !gift.personalizedAt)) return new Response(null, { status: 404 })

  const pdf = await giftPdf(gift, giftOrigin() + '/darek/' + token)
  return new Response(new Uint8Array(pdf), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="Vanocni-certifikat-Inspiruj-se.pdf"',
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  })
}
