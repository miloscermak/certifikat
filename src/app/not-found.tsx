import Link from 'next/link'
import Layout from '@/components/Layout'
import ComicBurst from '@/components/ComicBurst'

export default function NotFound() {
  return (
    <Layout>
      <div className="min-h-[60vh] flex items-center justify-center py-16">
        <div className="text-center px-4">
          <div className="inline-block mb-8">
            <ComicBurst color="#E74C3C" size={150} points={10}>
              <span className="font-bangers text-white text-4xl">404</span>
            </ComicBurst>
          </div>

          <h1 className="font-bangers text-4xl md:text-5xl text-black mb-4">
            Certifikát nenalezen
          </h1>

          <p className="font-comic text-xl text-gray-600 mb-8 max-w-md mx-auto">
            Bohužel jsme nenašli certifikát s tímto kódem. Zkontrolujte prosím, zda jste zadali správný kód.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/" className="btn btn-primary">
              Zpět na hlavní stránku
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  )
}
