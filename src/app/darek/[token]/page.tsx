import { notFound } from 'next/navigation'
import { GiftLayout, PaperCertificate } from '@/components/GiftLayout'
import { BookingForm } from '@/components/GiftForms'
import prisma from '@/lib/db'
import { availableGiftSlots } from '@/lib/gift-booking'
import { giftDate, giftKindLabels } from '@/lib/gift-config'
import { consultationContact, giftExperiences, giftVenue } from '@/lib/gift-experiences'
import { giftTokenSchema } from '@/lib/gift-validation'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'Váš dárek · Inspiruj.se',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
}

export default async function GiftPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  if (!giftTokenSchema.safeParse(token).success) notFound()
  const order = await prisma.giftOrder.findUnique({
    where: { token },
    select: {
      paidAt: true, recipient: true, giver: true, dedication: true, experience: true,
      personalizationToken: true, personalizedAt: true, booking: { include: { slot: true } },
    },
  })
  if (!order?.paidAt || (order.personalizationToken && !order.personalizedAt)) notFound()
  const experience = order.experience && giftExperiences[order.experience]
  const contact = order.experience === 'consultation' ? consultationContact() : null
  const booked = order.booking?.slot
  const slots = booked || contact ? [] : await availableGiftSlots(order.experience ?? undefined)

  return (
    <GiftLayout>
      <main className="gift-frame gift-redemption">
        <div className="gift-recipient">
          <h1>Máte dárek.</h1>
          <PaperCertificate recipient={order.recipient} giver={order.giver} dedication={order.dedication} />
          {experience && <p><strong>{experience.title}</strong> · {experience.duration}<br />{giftVenue}</p>}
          <a className="gift-download" href={'/api/gifts/pdf/' + token}>Stáhnout certifikát v PDF ↓</a>
        </div>
        <section>
          {booked ? (
            <>
              <h2>Termín je váš</h2>
              <p><strong>{booked.title}</strong><br />{giftDate(booked.startsAt)} · {booked.duration} min</p>
              {booked.details && <p>{booked.details}</p>}
              {booked.meetingUrl && <a className="gift-button" href={booked.meetingUrl}>Připojit se online ↗</a>}
              {order.booking?.sentAt ? <p>Potvrzení jsme poslali e-mailem.</p> : <p>Podrobnosti k rezervaci máte na této stránce.</p>}
            </>
          ) : contact ? (
            <>
              <h2>Domluvte si termín</h2>
              <p>Napište nám nebo zavolejte. Domluvíme dvě hodiny v Praze a téma, které chcete probrat.</p>
              <a className="gift-download" href={'mailto:' + contact.email}>{contact.email}</a>
              <br /><a className="gift-download" href={'tel:' + contact.phone.replace(/\s/g, '')}>{contact.phone}</a>
            </>
          ) : (
            <>
              <h2>Vyberte si termín</h2>
              {slots.length ? (
                <BookingForm token={token} recipient={order.recipient} slots={slots.map((slot) => ({
                  id: slot.id, kind: giftKindLabels[slot.kind], title: slot.title, date: giftDate(slot.startsAt),
                  details: slot.details, duration: slot.duration,
                }))} />
              ) : <p>Volné termíny teď nejsou v nabídce. Další budeme přidávat sem na stránku.</p>}
            </>
          )}
        </section>
      </main>
    </GiftLayout>
  )
}
