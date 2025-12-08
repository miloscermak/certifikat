import Link from 'next/link'
import Layout from '@/components/Layout'
import ComicBurst from '@/components/ComicBurst'

export default function HomePage() {
  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative py-16 md:py-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center relative z-10">
            <div className="inline-block mb-8">
              <ComicBurst color="#FFE135" size={150} points={12}>
                <span className="font-bangers text-2xl">DARUJ!</span>
              </ComicBurst>
            </div>

            <h1 className="font-bangers text-5xl md:text-7xl text-black comic-text-shadow mb-6">
              Dárkový Certifikát
            </h1>

            <p className="font-comic text-xl md:text-2xl text-gray-700 max-w-2xl mx-auto mb-8">
              Darujte jedinečný zážitek! Certifikáty na workshopy a akce Inspiruj.se
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/admin" className="btn btn-primary text-xl">
                Vytvořit certifikát
              </Link>
              <a
                href="https://inspiruj.se"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary text-xl"
              >
                Prohlédnout akce
              </a>
            </div>
          </div>
        </div>

        {/* Background decorations */}
        <div className="absolute top-10 left-10 opacity-20">
          <ComicBurst color="#FF69B4" size={100} points={8} />
        </div>
        <div className="absolute bottom-10 right-10 opacity-20">
          <ComicBurst color="#4ECDC4" size={120} points={10} />
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="font-bangers text-4xl text-center mb-12">
            Jak to funguje?
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="text-center">
              <div className="bg-comic-yellow comic-border rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6">
                <span className="text-5xl">1️⃣</span>
              </div>
              <h3 className="font-bangers text-2xl mb-4">Vyberte typ</h3>
              <p className="font-comic text-gray-600">
                Certifikát na konkrétní akci nebo kredit k volnému utracení
              </p>
            </div>

            {/* Feature 2 */}
            <div className="text-center">
              <div className="bg-comic-blue comic-border rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6">
                <span className="text-5xl">2️⃣</span>
              </div>
              <h3 className="font-bangers text-2xl mb-4">Personalizujte</h3>
              <p className="font-comic text-gray-600">
                Přidejte jméno obdarovaného a osobní vzkaz
              </p>
            </div>

            {/* Feature 3 */}
            <div className="text-center">
              <div className="bg-comic-pink comic-border rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6">
                <span className="text-5xl">3️⃣</span>
              </div>
              <h3 className="font-bangers text-2xl mb-4">Darujte radost</h3>
              <p className="font-comic text-gray-600">
                Sdílejte odkaz nebo vytiskněte certifikát jako překvapení
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Types Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="font-bangers text-4xl text-center mb-12">
            Dva typy certifikátů
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Event Certificate */}
            <div className="bg-comic-blue comic-border rounded-2xl p-8">
              <div className="text-center mb-6">
                <span className="text-6xl">🎭</span>
              </div>
              <h3 className="font-bangers text-3xl text-center mb-4">
                Na konkrétní akci
              </h3>
              <p className="font-comic text-lg text-center mb-6">
                Darujte místo na vybraném workshopu nebo události. Perfektní když víte, co obdarovaného zajímá.
              </p>
              <ul className="font-comic space-y-2">
                <li className="flex items-center gap-2">
                  <span>✓</span> Konkrétní datum a místo
                </li>
                <li className="flex items-center gap-2">
                  <span>✓</span> Jasný zážitek
                </li>
                <li className="flex items-center gap-2">
                  <span>✓</span> Žádné rozhodování
                </li>
              </ul>
            </div>

            {/* Credit Certificate */}
            <div className="bg-comic-yellow comic-border rounded-2xl p-8">
              <div className="text-center mb-6">
                <span className="text-6xl">💰</span>
              </div>
              <h3 className="font-bangers text-3xl text-center mb-4">
                Kredit k utracení
              </h3>
              <p className="font-comic text-lg text-center mb-6">
                Darujte kredit v libovolné hodnotě. Obdarovaný si sám vybere, co ho zajímá.
              </p>
              <ul className="font-comic space-y-2">
                <li className="flex items-center gap-2">
                  <span>✓</span> Volná volba akce
                </li>
                <li className="flex items-center gap-2">
                  <span>✓</span> Slevový kód
                </li>
                <li className="flex items-center gap-2">
                  <span>✓</span> Flexibilita
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-comic-purple text-white">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="font-bangers text-4xl md:text-5xl mb-6 comic-text-shadow">
            Připraveni darovat zážitek?
          </h2>
          <p className="font-comic text-xl mb-8 opacity-90">
            Vytvořte dárkový certifikát během pár minut
          </p>
          <Link href="/admin" className="btn bg-white text-black text-xl">
            Začít nyní
          </Link>
        </div>
      </section>

      {/* Verify Certificate Section */}
      <section className="py-16 bg-white">
        <div className="max-w-xl mx-auto px-4 text-center">
          <h2 className="font-bangers text-3xl mb-6">
            Máte certifikát?
          </h2>
          <p className="font-comic text-gray-600 mb-6">
            Zadejte kód certifikátu pro zobrazení detailů
          </p>
          <form
            action="/verify"
            method="GET"
            className="flex gap-4"
            onSubmit={(e) => {
              e.preventDefault()
              const form = e.target as HTMLFormElement
              const code = (form.elements.namedItem('code') as HTMLInputElement).value
              if (code) {
                window.location.href = `/${code.toUpperCase()}`
              }
            }}
          >
            <input
              type="text"
              name="code"
              placeholder="Např. ABC123"
              className="form-input flex-1 text-center font-mono text-xl tracking-wider uppercase"
              maxLength={6}
            />
            <button type="submit" className="btn btn-primary">
              Ověřit
            </button>
          </form>
        </div>
      </section>
    </Layout>
  )
}
