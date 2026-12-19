import { join } from 'node:path'
import PDFDocument from 'pdfkit'
import QRCode from 'qrcode'
import type { GiftKind } from '@prisma/client'
import { giftExperiences, giftVenue } from './gift-experiences'

type Certificate = {
  recipient: string
  giver: string
  dedication: string
  createdAt: Date
  experience?: GiftKind | null
}

export async function giftPdf(gift: Certificate, url: string): Promise<Buffer> {
  const qr = await QRCode.toBuffer(url, { margin: 1, width: 280, errorCorrectionLevel: 'M' })
  const doc = new PDFDocument({
    size: 'A5',
    layout: 'landscape',
    margin: 0,
    info: { Title: 'Vánoční certifikát Inspiruj.se', CreationDate: gift.createdAt, ModDate: gift.createdAt },
  })
  const output = new Promise<Buffer>((resolve, reject) => {
    const chunks: Buffer[] = []
    doc.on('data', (chunk: Buffer) => chunks.push(chunk))
    doc.on('end', () => resolve(Buffer.concat(chunks)))
    doc.on('error', reject)
  })

  const { width, height } = doc.page
  doc.font(join(process.cwd(), 'src/assets/NotoSans-Regular.ttf'))
  doc.rect(0, 0, width, height).fill('#faf3e5')
  doc.roundedRect(18, 18, width - 36, height - 36, 11).lineWidth(1).stroke('#af7049')
  const centered = { width: width - 118, align: 'center' as const }
  doc.fillColor('#903325').fontSize(10).text('I N S P I R U J . S E   /   V Á N O C E', 59, 42, centered)
  doc.fillColor('#173a31').fontSize(36).text('Darujte AI', 59, 63, centered)
  const experience = gift.experience && giftExperiences[gift.experience]
  if (experience) {
    doc.fontSize(11).text(experience.title + ' · ' + experience.duration, 59, 110, centered)
    doc.fontSize(9).text(giftVenue, 59, 127, centered)
  } else {
    doc.fontSize(11).text('Workshop o AI nebo online konzultace podle vlastního výběru.', 59, 117, centered)
  }
  doc.fontSize(gift.recipient.length > 41 ? 17 : 24)
    .text(gift.recipient, 59, 147, { ...centered, height: 62 })
  if (gift.giver) {
    doc.fontSize(10).text('Daruje ' + gift.giver, 59, 213, { ...centered, height: 18, ellipsis: true })
  }
  if (gift.dedication) {
    doc.fillColor('#4f493d').fontSize(10).text(gift.dedication, 59, 237, { ...centered, height: 75, ellipsis: true })
  }
  doc.image(qr, 46, 322, { width: 65 })
  const nextStep = gift.experience === 'consultation'
    ? 'Kontakt pro domluvu termínu najdete na stránce certifikátu.'
    : 'Vyberte si termín na stránce certifikátu.'
  doc.fillColor('#173a31').fontSize(11).text(nextStep, 127, 329)
  doc.fontSize(8).text(url, 127, 351, { width: width - 159, link: url, underline: true })
  doc.end()
  return output
}
