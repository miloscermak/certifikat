import { GiftLayout, PaperCertificate } from '@/components/GiftLayout'
import { OrderForm } from '@/components/GiftForms'
import { giftOffer, giftPrice } from '@/lib/gift-config'

export const dynamic = 'force-dynamic'

export default async function HomePage({ searchParams }: { searchParams: Promise<{ platba?: string }> }) {
  const offer = giftOffer()
  const price = giftPrice()
  const canceled = (await searchParams).platba === 'zrusena'
  return (
    <GiftLayout orderLink>
      <main>
        <section className="gift-frame gift-hero">
          <div className="gift-intro">
            <p className="gift-kicker">Vánoční dárkový certifikát</p>
            <h1>Letos darujte<br /><em>AI.</em></h1>
            <p>Workshop nebo online konzultace s Inspiruj.se. Obdarovaný si vybere, co se mu hodí, i kdy se mu to hodí.</p>
            <a className="gift-button" href="#objednat">Objednat certifikát <span aria-hidden="true">↗</span></a>
          </div>
          <div className="gift-preview" role="img" aria-label="Ukázka vánočního certifikátu Inspiruj.se">
            <div className="gift-envelope" aria-hidden="true" />
            <span className="gift-twinkle" aria-hidden="true">✦</span>
            <div aria-hidden="true" className="gift-preview-paper"><PaperCertificate /></div>
          </div>
        </section>

        <section className="gift-options">
          <div className="gift-frame">
            <h2>Co se skrývá pod stromečkem</h2>
            <div className="gift-options-grid">
              <article><h3>Workshop o AI</h3><p>Praktické zkoušení nástrojů a nápady, co s nimi dělat v práci i mimo ni.</p></article>
              <article><h3>Online konzultace</h3><p>Čas na vlastní otázku, rozdělaný projekt nebo něco, s čím se chcete konečně pohnout.</p></article>
            </div>
          </div>
        </section>

        <section className="gift-frame gift-order" id="objednat">
          <div>
            <h2>Připravte dárek</h2>
            <p>Po zaplacení vám pošleme PDF s unikátním odkazem. Můžete ho vytisknout, dát do obálky nebo přeposlat.</p>
            {canceled && <p role="status">Platba byla zrušena. Pokud chcete certifikát objednat, můžete to zkusit znovu.</p>}
          </div>
          {offer ? <OrderForm price={offer.price} /> : <p className="gift-closed">{price && <><strong>{price.price}</strong><br /></>}Objednávky zatím nejsou otevřené.</p>}
        </section>
      </main>
    </GiftLayout>
  )
}
