import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import prisma from '@/lib/db'
import { formatGiftPrice, giftDate, giftKindLabels } from '@/lib/gift-config'
import { AddGiftSlot, GiftAdminAction } from '@/components/GiftAdmin'

export const metadata = { title: 'Vánoční certifikáty · správa', robots: { index: false, follow: false } }

export default async function GiftAdminPage() {
  const session = await getSession()
  if (!session?.isAdmin) redirect('/admin')

  const [slots, orders] = await Promise.all([
    prisma.giftSlot.findMany({ orderBy: { startsAt: 'desc' }, include: { bookings: true } }),
    prisma.giftOrder.findMany({ where: { paidAt: { not: null } }, orderBy: { paidAt: 'desc' }, take: 100 }),
  ])

  return (
    <main className="mx-auto max-w-4xl p-4 md:p-8 space-y-6">
      <Link href="/admin" className="underline">← Administrace</Link>
      <h1 className="text-3xl font-bold">Vánoční certifikáty</h1>
      <AddGiftSlot />
      <section className="card space-y-4">
        <h2 className="text-xl font-semibold">Vypsané termíny</h2>
        {!slots.length && <p>Zatím tu nejsou žádné termíny.</p>}
        <ul className="divide-y">
          {slots.map((slot) => <li key={slot.id} className="py-3 space-y-2">
            <p><strong>{slot.title}</strong> · {giftKindLabels[slot.kind]} · {giftDate(slot.startsAt)}</p>
            <p>{slot.bookings.length}/{slot.capacity} míst {slot.active ? '' : '· skrytý'}</p>
            {slot.active && slot.startsAt > new Date() && <GiftAdminAction action="hide" id={slot.id}>Skrýt z nabídky</GiftAdminAction>}
            <ul className="pl-4 list-disc space-y-1">
              {slot.bookings.map((booking) => <li key={booking.orderId}>
                {booking.name} · {booking.email}
                {!booking.sentAt && <GiftAdminAction action="sendBooking" id={booking.orderId}>Poslat potvrzení</GiftAdminAction>}
              </li>)}
            </ul>
          </li>)}
        </ul>
      </section>
      <section className="card space-y-4">
        <h2 className="text-xl font-semibold">Poslední zaplacené objednávky</h2>
        {!orders.length && <p>Zatím tu nejsou žádné zaplacené objednávky.</p>}
        <ul className="divide-y">
          {orders.map((order) => <li key={order.id} className="py-3 space-y-1">
            <p>{order.recipient || 'Čeká na vytvoření certifikátu'} · {order.buyerEmail}
              {order.chargedAmount !== null && ' · ' + formatGiftPrice(order.chargedAmount)}
              {order.checkoutId?.startsWith('cs_test_') && ' · test'}
            </p>
            <p>{order.sentAt ? 'E-mail odeslaný' : 'E-mail čeká na odeslání'}</p>
            {!order.sentAt && <GiftAdminAction action="sendGift" id={order.id}>Poslat e-mail</GiftAdminAction>}
          </li>)}
        </ul>
      </section>
    </main>
  )
}
