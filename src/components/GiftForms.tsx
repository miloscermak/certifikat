'use client'

import { useRef, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { giftExperiences } from '@/lib/gift-experiences'

export function OrderForm({ price }: { price: string }) {
  const previous = useRef<{ input: string; id: string }>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const data = Object.fromEntries(new FormData(event.currentTarget))
    const input = JSON.stringify(data)
    if (previous.current?.input !== input) previous.current = { input, id: crypto.randomUUID() }
    setError('')
    setBusy(true)
    try {
      const response = await fetch('/api/gifts/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, id: previous.current.id }),
      })
      const body = await response.json()
      if (!response.ok || !body.url) {
        if (response.status === 409) previous.current = null
        setError(body.error || 'Platbu se nepodařilo otevřít.')
        return
      }
      window.location.assign(body.url)
    } catch {
      setError('Připojení se přerušilo. Zkuste to znovu.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="gift-form" onSubmit={submit}>
      <label>Váš e-mail<input name="buyerEmail" type="email" autoComplete="email" required maxLength={254} /></label>
      <label>Slevový kód <small>nepovinné</small><input name="promotionCode" autoComplete="off" maxLength={64} /></label>
      <p className="gift-note">Sem vám po potvrzení objednávky pošleme odkaz k vytvoření certifikátu.</p>
      {error && <p role="alert" className="gift-error">{error}</p>}
      <button className="gift-button" type="submit" disabled={busy}>
        {busy ? 'Otevíráme platbu…' : 'Přejít k platbě · ' + price}
      </button>
    </form>
  )
}

export function PersonalizationForm({ token }: { token: string }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const data = Object.fromEntries(new FormData(event.currentTarget))
    setBusy(true)
    setError('')
    try {
      const response = await fetch('/api/gifts/personalize/' + token, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        const body = await response.json()
        setError(body.error || 'Certifikát se nepodařilo vytvořit.')
        return
      }
      router.refresh()
    } catch {
      setError('Připojení se přerušilo. Zkuste to znovu.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="gift-form" onSubmit={submit}>
      <fieldset className="slot-list">
        <legend>Co chcete darovat?</legend>
        {Object.entries(giftExperiences).map(([kind, experience]) => (
          <label className="slot-row" key={kind}>
            <input type="radio" name="experience" value={kind} required />
            <span><strong>{experience.title}</strong><span>{experience.duration}</span></span>
          </label>
        ))}
      </fieldset>
      <label>Jméno obdarovaného<input name="recipient" autoComplete="off" required maxLength={70} /></label>
      <label>Od koho je dárek <small>nepovinné</small><input name="giver" autoComplete="name" maxLength={70} /></label>
      <label>Věnování <small>nepovinné</small><textarea name="dedication" rows={3} maxLength={240} /></label>
      {error && <p role="alert" className="gift-error">{error}</p>}
      <button type="submit" className="gift-button" disabled={busy}>{busy ? 'Vytváříme…' : 'Vytvořit certifikát'}</button>
    </form>
  )
}

type Slot = { id: string; title: string; date: string; kind: string; details: string; duration: number }

export function BookingForm({ token, slots, recipient }: { token: string; slots: Slot[]; recipient: string }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const data = Object.fromEntries(new FormData(event.currentTarget))
    setBusy(true)
    setError('')
    try {
      const response = await fetch('/api/gifts/book/' + token, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        const body = await response.json()
        setError(body.error || 'Rezervaci se nepodařilo dokončit.')
        if (response.status === 409) router.refresh()
        return
      }
      router.refresh()
    } catch {
      setError('Připojení se přerušilo. Zkuste to znovu.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="gift-form" onSubmit={submit}>
      <fieldset className="slot-list">
        <legend>Volné termíny</legend>
        {slots.map((slot) => (
          <label className="slot-row" key={slot.id}>
            <input type="radio" name="slotId" value={slot.id} required />
            <span><small>{slot.kind} · {slot.duration} min</small>
              <strong>{slot.title}</strong><span>{slot.date}</span>
              {slot.details && <span>{slot.details}</span>}
            </span>
          </label>
        ))}
      </fieldset>
      <label>Vaše jméno<input name="name" required defaultValue={recipient} autoComplete="name" maxLength={70} /></label>
      <label>Váš e-mail<input name="email" type="email" required autoComplete="email" maxLength={254} /></label>
      {error && <p role="alert" className="gift-error">{error}</p>}
      <button type="submit" className="gift-button" disabled={busy}>{busy ? 'Rezervujeme…' : 'Rezervovat termín'}</button>
    </form>
  )
}
