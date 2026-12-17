import { notFound } from 'next/navigation'
import { GiftLayout, PaperCertificate } from '@/components/GiftLayout'
import { BookingForm } from '@/components/GiftForms'
import prisma from '@/lib/db'
import { availableGiftSlots } from '@/lib/gift-booking'
import { giftDate, giftKindLabels } from '@/lib/gift-config'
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
    select: { paidAt: true, recipient: true, giver: true, dedication: true, booking: { include: { slot: true } } },
  })
  if (!order?.paidAt) notFound()
  const slots = order.booking ? [] : await availableGiftSlots()
  const booked = order.booking?.slot

  return (
    <GiftLayout>
      <main className="gift-frame gift-redemption">
        <div className="gift-recipient">
          <h1>Máte dárek.</h1>
          <PaperCertificate recipient={order.recipient} giver={order.giver} dedication={order.dedication} />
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
