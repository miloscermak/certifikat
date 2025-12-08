'use client'

import { useState, useEffect, useCallback } from 'react'
import Modal from '@/components/Modal'

interface Event {
  id: string
  name: string
  date: string
  time?: string | null
  location?: string | null
  description?: string | null
  price?: number | null
  capacity?: number | null
  active: boolean
  createdAt: string
  _count?: {
    certificates: number
  }
}

interface PaginationInfo {
  page: number
  limit: number
  total: number
  pages: number
}

interface EventFormData {
  name: string
  date: string
  time?: string
  location?: string
  description?: string
  price?: number
  capacity?: number
  active: boolean
}

export default function AdminEventsPage() {
  const [events, setEvents] = useState<Event[]>([])
  const [pagination, setPagination] = useState<PaginationInfo | null>(null)
  const [loading, setLoading] = useState(true)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editingEvent, setEditingEvent] = useState<Event | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [showInactive, setShowInactive] = useState(false)

  const fetchEvents = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      params.append('page', currentPage.toString())
      if (!showInactive) params.append('active', 'true')

      const res = await fetch(`/api/events?${params}`)
      const data = await res.json()

      if (res.ok) {
        setEvents(data.events)
        setPagination(data.pagination)
      }
    } catch (error) {
      console.error('Error fetching events:', error)
    } finally {
      setLoading(false)
    }
  }, [currentPage, showInactive])

  useEffect(() => {
    fetchEvents()
  }, [fetchEvents])

  const handleCreate = async (data: EventFormData) => {
    setIsSaving(true)
    try {
      const res = await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Nepodařilo se vytvořit akci')
      }

      setIsCreateModalOpen(false)
      fetchEvents()
    } finally {
      setIsSaving(false)
    }
  }

  const handleEdit = async (data: EventFormData) => {
    if (!editingEvent) return

    setIsSaving(true)
    try {
      const res = await fetch(`/api/events/${editingEvent.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Nepodařilo se upravit akci')
      }

      setIsEditModalOpen(false)
      setEditingEvent(null)
      fetchEvents()
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (event: Event) => {
    if (event._count?.certificates && event._count.certificates > 0) {
      alert('Nelze smazat akci, která má přiřazené certifikáty.')
      return
    }

    if (!confirm(`Opravdu chcete smazat akci "${event.name}"?`)) return

    try {
      const res = await fetch(`/api/events/${event.id}`, {
        method: 'DELETE',
      })

      if (res.ok) {
        fetchEvents()
      } else {
        const error = await res.json()
        alert(error.error || 'Nepodařilo se smazat akci')
      }
    } catch (error) {
      console.error('Error deleting:', error)
    }
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('cs-CZ', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('cs-CZ', {
      style: 'currency',
      currency: 'CZK',
      minimumFractionDigits: 0,
    }).format(amount)
  }

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="font-bangers text-4xl">Akce</h1>
          {pagination && (
            <p className="text-gray-600 mt-1">
              Celkem: {pagination.total} akcí
            </p>
          )}
        </div>

        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="btn btn-primary"
        >
          + Nová akce
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white comic-border rounded-xl p-4 mb-6">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={showInactive}
            onChange={(e) => {
              setShowInactive(e.target.checked)
              setCurrentPage(1)
            }}
            className="w-5 h-5"
          />
          <span className="font-comic">Zobrazit i neaktivní akce</span>
        </label>
      </div>

      {/* List */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="spinner" />
        </div>
      ) : events.length === 0 ? (
        <div className="text-center py-12">
          <p className="font-comic text-xl text-gray-500 mb-4">
            Žádné akce k zobrazení
          </p>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="btn btn-primary"
          >
            Vytvořit první akci
          </button>
        </div>
      ) : (
        <>
          <div className="grid gap-4">
            {events.map((event) => (
              <div
                key={event.id}
                className={`bg-white comic-border rounded-xl p-6 ${
                  !event.active ? 'opacity-60' : ''
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-bangers text-2xl">{event.name}</h3>
                      {!event.active && (
                        <span className="badge badge-used">Neaktivní</span>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-3">
                      <span className="flex items-center gap-1">
                        📅 {formatDate(event.date)}
                      </span>
                      {event.time && (
                        <span className="flex items-center gap-1">
                          ⏰ {event.time}
                        </span>
                      )}
                      {event.location && (
                        <span className="flex items-center gap-1">
                          📍 {event.location}
                        </span>
                      )}
                    </div>

                    {event.description && (
                      <p className="text-gray-700 mb-3 line-clamp-2">
                        {event.description}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-4 text-sm">
                      {event.price && (
                        <span className="font-bold">
                          Cena: {formatCurrency(event.price)}
                        </span>
                      )}
                      {event.capacity && (
                        <span>Kapacita: {event.capacity} míst</span>
                      )}
                      {event._count && (
                        <span className="text-gray-500">
                          Certifikátů: {event._count.certificates}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setEditingEvent(event)
                        setIsEditModalOpen(true)
                      }}
                      className="btn btn-ghost py-2 px-4 text-sm"
                    >
                      Upravit
                    </button>
                    <button
                      onClick={() => handleDelete(event)}
                      className="btn btn-ghost py-2 px-4 text-sm text-comic-red"
                    >
                      Smazat
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {pagination && pagination.pages > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="btn btn-ghost py-2 px-4 disabled:opacity-50"
              >
                ←
              </button>
              <span className="flex items-center px-4 font-comic">
                {currentPage} / {pagination.pages}
              </span>
              <button
                onClick={() => setCurrentPage((p) => Math.min(pagination.pages, p + 1))}
                disabled={currentPage === pagination.pages}
                className="btn btn-ghost py-2 px-4 disabled:opacity-50"
              >
                →
              </button>
            </div>
          )}
        </>
      )}

      {/* Create Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Nová akce"
        size="lg"
      >
        <EventForm
          onSubmit={handleCreate}
          onCancel={() => setIsCreateModalOpen(false)}
          isLoading={isSaving}
        />
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false)
          setEditingEvent(null)
        }}
        title="Upravit akci"
        size="lg"
      >
        {editingEvent && (
          <EventForm
            initialData={{
              name: editingEvent.name,
              date: new Date(editingEvent.date).toISOString().split('T')[0],
              time: editingEvent.time || '',
              location: editingEvent.location || '',
              description: editingEvent.description || '',
              price: editingEvent.price || undefined,
              capacity: editingEvent.capacity || undefined,
              active: editingEvent.active,
            }}
            onSubmit={handleEdit}
            onCancel={() => {
              setIsEditModalOpen(false)
              setEditingEvent(null)
            }}
            isLoading={isSaving}
          />
        )}
      </Modal>
    </div>
  )
}

// Event Form Component
interface EventFormProps {
  initialData?: Partial<EventFormData>
  onSubmit: (data: EventFormData) => Promise<void>
  onCancel: () => void
  isLoading: boolean
}

function EventForm({ initialData, onSubmit, onCancel, isLoading }: EventFormProps) {
  const [name, setName] = useState(initialData?.name || '')
  const [date, setDate] = useState(initialData?.date || '')
  const [time, setTime] = useState(initialData?.time || '')
  const [location, setLocation] = useState(initialData?.location || '')
  const [description, setDescription] = useState(initialData?.description || '')
  const [price, setPrice] = useState(initialData?.price?.toString() || '')
  const [capacity, setCapacity] = useState(initialData?.capacity?.toString() || '')
  const [active, setActive] = useState(initialData?.active ?? true)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    try {
      await onSubmit({
        name,
        date,
        time: time || undefined,
        location: location || undefined,
        description: description || undefined,
        price: price ? parseInt(price) : undefined,
        capacity: capacity ? parseInt(capacity) : undefined,
        active,
      })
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

      <div>
        <label htmlFor="name" className="form-label">
          Název akce *
        </label>
        <input
          type="text"
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="form-input"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="date" className="form-label">
            Datum *
          </label>
          <input
            type="date"
            id="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="form-input"
            required
          />
        </div>
        <div>
          <label htmlFor="time" className="form-label">
            Čas
          </label>
          <input
            type="time"
            id="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="form-input"
          />
        </div>
      </div>

      <div>
        <label htmlFor="location" className="form-label">
          Místo konání
        </label>
        <input
          type="text"
          id="location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="form-input"
        />
      </div>

      <div>
        <label htmlFor="description" className="form-label">
          Popis
        </label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="form-input h-24 resize-none"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="price" className="form-label">
            Cena (Kč)
          </label>
          <input
            type="number"
            id="price"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="form-input"
            min="0"
          />
        </div>
        <div>
          <label htmlFor="capacity" className="form-label">
            Kapacita
          </label>
          <input
            type="number"
            id="capacity"
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
            className="form-input"
            min="1"
          />
        </div>
      </div>

      <div>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
            className="w-5 h-5"
          />
          <span className="font-comic">Aktivní (zobrazovat při vytváření certifikátů)</span>
        </label>
      </div>

      <div className="flex gap-4 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="btn btn-ghost flex-1"
          disabled={isLoading}
        >
          Zrušit
        </button>
        <button
          type="submit"
          className="btn btn-primary flex-1"
          disabled={isLoading}
        >
          {isLoading ? (
            <span className="flex items-center gap-2">
              <span className="spinner w-5 h-5" />
              Ukládám...
            </span>
          ) : (
            'Uložit'
          )}
        </button>
      </div>
    </form>
  )
}
