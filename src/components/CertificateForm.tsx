'use client'

import { useState, useEffect } from 'react'

interface Event {
  id: string
  name: string
  date: string
  time?: string | null
  location?: string | null
}

interface CertificateFormProps {
  onSubmit: (data: CertificateFormData) => Promise<void>
  onCancel?: () => void
  initialData?: Partial<CertificateFormData>
  isLoading?: boolean
}

export interface CertificateFormData {
  type: 'event' | 'credit'
  recipientName: string
  giverName?: string
  message?: string
  eventId?: string
  eventName?: string
  eventDate?: string
  eventTime?: string
  eventLocation?: string
  creditAmount?: number
}

export default function CertificateForm({
  onSubmit,
  onCancel,
  initialData,
  isLoading = false,
}: CertificateFormProps) {
  const [type, setType] = useState<'event' | 'credit'>(initialData?.type || 'event')
  const [recipientName, setRecipientName] = useState(initialData?.recipientName || '')
  const [giverName, setGiverName] = useState(initialData?.giverName || '')
  const [message, setMessage] = useState(initialData?.message || '')
  const [eventId, setEventId] = useState(initialData?.eventId || '')
  const [eventName, setEventName] = useState(initialData?.eventName || '')
  const [eventDate, setEventDate] = useState(initialData?.eventDate || '')
  const [eventTime, setEventTime] = useState(initialData?.eventTime || '')
  const [eventLocation, setEventLocation] = useState(initialData?.eventLocation || '')
  const [creditAmount, setCreditAmount] = useState(initialData?.creditAmount || 1000)
  const [useCustomEvent, setUseCustomEvent] = useState(false)
  const [events, setEvents] = useState<Event[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Load active events
    fetch('/api/events/active')
      .then((res) => res.json())
      .then((data) => setEvents(data.events || []))
      .catch(() => setEvents([]))
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    const data: CertificateFormData = {
      type,
      recipientName,
      giverName: giverName || undefined,
      message: message || undefined,
    }

    if (type === 'event') {
      if (useCustomEvent) {
        data.eventName = eventName
        data.eventDate = eventDate
        data.eventTime = eventTime || undefined
        data.eventLocation = eventLocation || undefined
      } else {
        data.eventId = eventId
      }
    } else {
      data.creditAmount = creditAmount
    }

    try {
      await onSubmit(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nastala chyba')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-comic-red text-white p-4 rounded-lg border-2 border-black">
          {error}
        </div>
      )}

      {/* Type selection */}
      <div>
        <label className="form-label">Typ certifikátu</label>
        <div className="flex gap-4">
          <button
            type="button"
            onClick={() => setType('event')}
            className={`flex-1 p-4 rounded-lg border-3 border-black transition-all ${
              type === 'event'
                ? 'bg-comic-blue shadow-[4px_4px_0_#000]'
                : 'bg-white hover:bg-gray-50'
            }`}
          >
            <span className="text-2xl mb-2 block">🎭</span>
            <span className="font-bold">Na akci</span>
          </button>
          <button
            type="button"
            onClick={() => setType('credit')}
            className={`flex-1 p-4 rounded-lg border-3 border-black transition-all ${
              type === 'credit'
                ? 'bg-comic-yellow shadow-[4px_4px_0_#000]'
                : 'bg-white hover:bg-gray-50'
            }`}
          >
            <span className="text-2xl mb-2 block">💰</span>
            <span className="font-bold">Kredit</span>
          </button>
        </div>
      </div>

      {/* Recipient name */}
      <div>
        <label htmlFor="recipientName" className="form-label">
          Jméno obdarovaného *
        </label>
        <input
          type="text"
          id="recipientName"
          value={recipientName}
          onChange={(e) => setRecipientName(e.target.value)}
          className="form-input"
          placeholder="Jan Novák"
          required
        />
      </div>

      {/* Giver name */}
      <div>
        <label htmlFor="giverName" className="form-label">
          Jméno dárce (volitelné)
        </label>
        <input
          type="text"
          id="giverName"
          value={giverName}
          onChange={(e) => setGiverName(e.target.value)}
          className="form-input"
          placeholder="Marie Nováková"
        />
      </div>

      {/* Event type fields */}
      {type === 'event' && (
        <div className="space-y-4">
          <div>
            <label className="form-label">Vybrat akci</label>
            <div className="flex items-center gap-4 mb-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  checked={!useCustomEvent}
                  onChange={() => setUseCustomEvent(false)}
                  className="w-5 h-5"
                />
                <span>Ze seznamu</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  checked={useCustomEvent}
                  onChange={() => setUseCustomEvent(true)}
                  className="w-5 h-5"
                />
                <span>Vlastní</span>
              </label>
            </div>

            {!useCustomEvent ? (
              <select
                value={eventId}
                onChange={(e) => setEventId(e.target.value)}
                className="form-input"
                required={!useCustomEvent}
              >
                <option value="">-- Vyberte akci --</option>
                {events.map((event) => (
                  <option key={event.id} value={event.id}>
                    {event.name} - {new Date(event.date).toLocaleDateString('cs-CZ')}
                  </option>
                ))}
              </select>
            ) : (
              <div className="space-y-4 bg-gray-50 p-4 rounded-lg border-2 border-dashed border-gray-300">
                <div>
                  <label htmlFor="eventName" className="form-label">
                    Název akce *
                  </label>
                  <input
                    type="text"
                    id="eventName"
                    value={eventName}
                    onChange={(e) => setEventName(e.target.value)}
                    className="form-input"
                    placeholder="Workshop kreativního psaní"
                    required={useCustomEvent}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="eventDate" className="form-label">
                      Datum
                    </label>
                    <input
                      type="date"
                      id="eventDate"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="form-input"
                    />
                  </div>
                  <div>
                    <label htmlFor="eventTime" className="form-label">
                      Čas
                    </label>
                    <input
                      type="time"
                      id="eventTime"
                      value={eventTime}
                      onChange={(e) => setEventTime(e.target.value)}
                      className="form-input"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="eventLocation" className="form-label">
                    Místo konání
                  </label>
                  <input
                    type="text"
                    id="eventLocation"
                    value={eventLocation}
                    onChange={(e) => setEventLocation(e.target.value)}
                    className="form-input"
                    placeholder="Praha, Vinohrady"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Credit type fields */}
      {type === 'credit' && (
        <div>
          <label htmlFor="creditAmount" className="form-label">
            Hodnota kreditu (Kč) *
          </label>
          <input
            type="number"
            id="creditAmount"
            value={creditAmount}
            onChange={(e) => setCreditAmount(parseInt(e.target.value) || 0)}
            className="form-input"
            min="100"
            step="100"
            required
          />
          <p className="text-sm text-gray-500 mt-2">
            Příjemce obdrží slevový kód k uplatnění na webu Inspiruj.se
          </p>
        </div>
      )}

      {/* Personal message */}
      <div>
        <label htmlFor="message" className="form-label">
          Osobní vzkaz (volitelné)
        </label>
        <textarea
          id="message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="form-input h-32 resize-none"
          placeholder="Přeji ti skvělý zážitek!"
        />
      </div>

      {/* Actions */}
      <div className="flex gap-4 pt-4">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="btn btn-ghost flex-1"
            disabled={isLoading}
          >
            Zrušit
          </button>
        )}
        <button
          type="submit"
          className="btn btn-primary flex-1"
          disabled={isLoading}
        >
          {isLoading ? (
            <span className="flex items-center gap-2">
              <span className="spinner w-5 h-5" />
              Vytvářím...
            </span>
          ) : (
            'Vytvořit certifikát'
          )}
        </button>
      </div>
    </form>
  )
}
