import { GiftLayout, PaperCertificate } from '@/components/GiftLayout'
import { OrderForm } from '@/components/GiftForms'
import { formatGiftPrice, giftOffer, giftPrice } from '@/lib/gift-config'

import { giftVenue } from '@/lib/gift-experiences'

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
            <p>Darujte čtyřhodinovou AI Masterclass nebo dvě hodiny individuální konzultace. Obojí osobně na Václavském náměstí v Praze.</p>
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
              <article><h3>AI Masterclass</h3><p>Čtyři hodiny praktického zkoušení AI. Obdarovaný si pak vybere, který termín mu sedne.</p></article>
              <article><h3>Individuální konzultace</h3><p>Dvě hodiny na vlastní otázku nebo rozdělaný projekt. Termín domluvíme přímo s obdarovaným.</p></article>
            </div>
          </div>
        </section>

        <section className="gift-frame gift-order" id="objednat">
          <div>
            <h2>Připravte dárek</h2>
            <p>Po potvrzení objednávky vám přijde odkaz. Vyberete dárek, doplníte jméno a stáhnete PDF, které můžete vytisknout nebo přeposlat.</p>
            {price && <p><strong>{price.price} včetně 21 % DPH</strong><br />{formatGiftPrice(price.subtotal)} bez DPH</p>}
            <p>{giftVenue}</p>
            {canceled && <p role="status">Platba byla zrušena. Pokud chcete certifikát objednat, můžete to zkusit znovu.</p>}
          </div>
          {offer ? <OrderForm price={offer.price} /> : <p className="gift-closed">Objednávky zatím nejsou otevřené.</p>}
        </section>
      </main>
    </GiftLayout>
  )
}
