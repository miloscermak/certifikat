'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'

type AdminAction = 'hide' | 'sendGift' | 'sendBooking'

export function GiftAdminAction({ action, id, children }: {
  action: AdminAction; id: string; children: string
}) {
  const router = useRouter()
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit() {
    if (busy) return
    setBusy(true)
    setNotice('')
    try {
      const response = await fetch('/api/gifts/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, id }),
      })
      if (!response.ok) throw new Error()
      router.refresh()
    } catch {
      setNotice('Změnu se nepodařilo uložit.')
    } finally {
      setBusy(false)
    }
  }

  return <span><button className="btn btn-secondary text-sm" type="button" disabled={busy} onClick={submit}>
    {busy ? 'Chvilku…' : children}
  </button>{notice && <span className="ml-2 text-red-700" role="alert">{notice}</span>}</span>
}

export function AddGiftSlot() {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [kind, setKind] = useState('workshop')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const fields = Object.fromEntries(new FormData(form))
    setBusy(true)
    setMessage('')
    try {
      const response = await fetch('/api/gifts/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...fields, capacity: Number(fields.capacity), duration: Number(fields.duration) }),
      })
      if (!response.ok) {
        const body = await response.json()
        setMessage(body.error || 'Termín se nepodařilo uložit.')
        return
      }
      form.reset()
      setKind('workshop')
      setMessage('Termín je v nabídce.')
      router.refresh()
    } catch {
      setMessage('Připojení se přerušilo. Zkuste to znovu.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="card space-y-3">
      <h2 className="text-xl font-semibold">Přidat termín</h2>
      <label className="form-label">Druh
        <select name="kind" className="form-input" value={kind} onChange={(event) => setKind(event.target.value)}>
          <option value="workshop">Workshop</option><option value="consultation">Online konzultace</option>
        </select>
      </label>
      <label className="form-label">Název<input className="form-input" name="title" key={kind + 'title'} defaultValue={kind === 'workshop' ? 'AI Masterclass' : ''} required maxLength={100} /></label>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="form-label">Začátek (pražský čas)<input className="form-input" type="datetime-local" name="startsAt" required /></label>
        <label className="form-label">Délka v minutách<input key={kind + 'duration'} className="form-input" type="number" name="duration" defaultValue={kind === 'workshop' ? 240 : 45} min={15} max={720} required /></label>
        <label className="form-label">Počet míst<input key={kind + 'capacity'} className="form-input" type="number" name="capacity" defaultValue={kind === 'workshop' ? 10 : 1} min={1} max={100} required /></label>
      </div>
      <label className="form-label">Místo nebo další informace<textarea className="form-input" name="details" key={kind + 'details'} defaultValue={kind === 'workshop' ? 'Inspiruj.se, Václavské náměstí, Praha' : ''} maxLength={300} rows={2} /></label>
      <label className="form-label">Odkaz na online hovor (viditelný po rezervaci)
        <input className="form-input" type="url" name="meetingUrl" placeholder="https://…" maxLength={500} />
      </label>
      {message && <p role="status">{message}</p>}
      <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? 'Ukládáme…' : 'Přidat termín'}</button>
    </form>
  )
}
