import Link from 'next/link'
import { GiftLayout } from '@/components/GiftLayout'

export const metadata = { title: 'Děkujeme · Inspiruj.se', robots: { index: false, follow: false } }

export default function ThankYou() {
  return (
    <GiftLayout>
      <main className="gift-frame gift-single">
        <h1>Děkujeme za objednávku.</h1>
        <p>Po potvrzení objednávky vám přijde e-mail s odkazem. Na něm vyberete dárek, přidáte jméno a vytvoříte certifikát.</p>
        <Link className="gift-button" href="/">Zpět na úvod</Link>
      </main>
    </GiftLayout>
  )
}
