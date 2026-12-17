import type { ReactNode } from 'react'
import Link from 'next/link'
import './gift.css'

export function GiftLayout({ children, orderLink = false }: { children: ReactNode; orderLink?: boolean }) {
  return (
    <div className="gift-site">
      <header className="gift-header gift-frame">
        <Link className="gift-wordmark" href="/">Inspiruj<span>.</span>se</Link>
        {orderLink && <a href="#objednat">Objednat certifikát <span aria-hidden="true">↗</span></a>}
      </header>
      {children}
      <footer className="gift-frame gift-footer">
        <a href="https://inspiruj.se/">Inspiruj.se</a>
        <Link href="/overit">Mám starší dárkový kód</Link>
      </footer>
    </div>
  )
}

export function PaperCertificate({ recipient, dedication, giver }: {
  recipient?: string; dedication?: string; giver?: string
}) {
  return (
    <div className="gift-paper">
      <span className="paper-edge" aria-hidden="true" />
      <span className="paper-spark" aria-hidden="true">✷</span>
      <span className="paper-caption">Dárkový certifikát</span>
      <span className="paper-title">Darujte AI</span>
      <span className="paper-name">{recipient ? 'Pro ' + recipient : 'Od Inspiruj.se'}</span>
      {giver && <span className="paper-giver">Daruje {giver}</span>}
      {dedication && <p className="paper-dedication">{dedication}</p>}
    </div>
  )
}
