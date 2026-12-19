import Link from 'next/link'
import { notFound } from 'next/navigation'
import { GiftLayout, PaperCertificate } from '@/components/GiftLayout'
import { PersonalizationForm } from '@/components/GiftForms'
import prisma from '@/lib/db'
import { giftExperiences, giftVenue } from '@/lib/gift-experiences'
import { giftTokenSchema } from '@/lib/gift-validation'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'Vytvořte certifikát · Inspiruj.se',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
}

export default async function PersonalizationPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  if (!giftTokenSchema.safeParse(token).success) notFound()

  const order = await prisma.giftOrder.findUnique({
    where: { personalizationToken: token },
    select: { paidAt: true, personalizedAt: true, token: true, experience: true, recipient: true, giver: true, dedication: true },
  })
  if (!order?.paidAt) notFound()
  const experience = order.experience && giftExperiences[order.experience]

  return (
    <GiftLayout>
      <main className="gift-frame gift-redemption">
        <div>
          <h1>{experience ? 'Dárek je připravený.' : 'Vytvořte dárek.'}</h1>
          <p>{experience ? 'PDF můžete vytisknout nebo přeposlat spolu s odkazem pro obdarovaného.' : 'Vyberte zážitek. Jméno a případné věnování budou na certifikátu.'}</p>
        </div>
        {order.personalizedAt && experience ? (
          <section>
            <PaperCertificate recipient={order.recipient} giver={order.giver} dedication={order.dedication} />
            <p><strong>{experience.title}</strong> · {experience.duration}<br />{giftVenue}</p>
            <a className="gift-button" href={'/api/gifts/pdf/' + order.token}>Stáhnout PDF ↓</a>
            <p><Link className="gift-download" href={'/darek/' + order.token}>Otevřít odkaz pro obdarovaného ↗</Link></p>
          </section>
        ) : <PersonalizationForm token={token} />}
      </main>
    </GiftLayout>
  )
}
