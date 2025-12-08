'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import CertificateForm, { CertificateFormData } from '@/components/CertificateForm'
import Modal from '@/components/Modal'

interface Certificate {
  id: string
  type: 'event' | 'credit'
  recipientName: string
  giverName?: string | null
  message?: string | null
  eventName?: string | null
  eventDate?: string | null
  creditAmount?: number | null
  discountCode?: string | null
  used: boolean
  usedAt?: string | null
  createdAt: string
}

interface PaginationInfo {
  page: number
  limit: number
  total: number
  pages: number
}

export default function AdminCertificatesPage() {
  const [certificates, setCertificates] = useState<Certificate[]>([])
  const [pagination, setPagination] = useState<PaginationInfo | null>(null)
  const [loading, setLoading] = useState(true)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [typeFilter, setTypeFilter] = useState<string>('')
  const [usedFilter, setUsedFilter] = useState<string>('')
  const [currentPage, setCurrentPage] = useState(1)

  const fetchCertificates = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      params.append('page', currentPage.toString())
      if (typeFilter) params.append('type', typeFilter)
      if (usedFilter) params.append('used', usedFilter)

      const res = await fetch(`/api/certificates?${params}`)
      const data = await res.json()

      if (res.ok) {
        setCertificates(data.certificates)
        setPagination(data.pagination)
      }
    } catch (error) {
      console.error('Error fetching certificates:', error)
    } finally {
      setLoading(false)
    }
  }, [currentPage, typeFilter, usedFilter])

  useEffect(() => {
    fetchCertificates()
  }, [fetchCertificates])

  const handleCreate = async (data: CertificateFormData) => {
    setIsCreating(true)
    try {
      const res = await fetch('/api/certificates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Nepodařilo se vytvořit certifikát')
      }

      setIsCreateModalOpen(false)
      fetchCertificates()
    } finally {
      setIsCreating(false)
    }
  }

  const handleToggleUsed = async (cert: Certificate) => {
    try {
      const res = await fetch(`/api/certificates/${cert.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ used: !cert.used }),
      })

      if (res.ok) {
        fetchCertificates()
      }
    } catch (error) {
      console.error('Error toggling used:', error)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Opravdu chcete smazat tento certifikát?')) return

    try {
      const res = await fetch(`/api/certificates/${id}`, {
        method: 'DELETE',
      })

      if (res.ok) {
        fetchCertificates()
      }
    } catch (error) {
      console.error('Error deleting:', error)
    }
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('cs-CZ', {
      day: 'numeric',
      month: 'short',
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
          <h1 className="font-bangers text-4xl">Certifikáty</h1>
          {pagination && (
            <p className="text-gray-600 mt-1">
              Celkem: {pagination.total} certifikátů
            </p>
          )}
        </div>

        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="btn btn-primary"
        >
          + Nový certifikát
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white comic-border rounded-xl p-4 mb-6">
        <div className="flex flex-wrap gap-4">
          <div>
            <label className="form-label text-sm">Typ</label>
            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value)
                setCurrentPage(1)
              }}
              className="form-input py-2 text-sm"
            >
              <option value="">Vše</option>
              <option value="event">Na akci</option>
              <option value="credit">Kredit</option>
            </select>
          </div>

          <div>
            <label className="form-label text-sm">Stav</label>
            <select
              value={usedFilter}
              onChange={(e) => {
                setUsedFilter(e.target.value)
                setCurrentPage(1)
              }}
              className="form-input py-2 text-sm"
            >
              <option value="">Vše</option>
              <option value="false">Neuplatněno</option>
              <option value="true">Uplatněno</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="spinner" />
        </div>
      ) : certificates.length === 0 ? (
        <div className="text-center py-12">
          <p className="font-comic text-xl text-gray-500 mb-4">
            Žádné certifikáty k zobrazení
          </p>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="btn btn-primary"
          >
            Vytvořit první certifikát
          </button>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="table-comic">
              <thead>
                <tr>
                  <th>Kód</th>
                  <th>Typ</th>
                  <th>Příjemce</th>
                  <th>Detail</th>
                  <th>Stav</th>
                  <th>Vytvořeno</th>
                  <th>Akce</th>
                </tr>
              </thead>
              <tbody>
                {certificates.map((cert) => (
                  <tr key={cert.id}>
                    <td>
                      <Link
                        href={`/${cert.id}`}
                        target="_blank"
                        className="font-mono font-bold text-comic-purple hover:underline"
                      >
                        {cert.id}
                      </Link>
                    </td>
                    <td>
                      <span className={`badge ${cert.type === 'event' ? 'badge-event' : 'badge-credit'}`}>
                        {cert.type === 'event' ? 'Akce' : 'Kredit'}
                      </span>
                    </td>
                    <td className="font-bold">{cert.recipientName}</td>
                    <td>
                      {cert.type === 'event' ? (
                        <span>{cert.eventName}</span>
                      ) : (
                        <span>
                          {cert.creditAmount && formatCurrency(cert.creditAmount)}
                          {cert.discountCode && (
                            <span className="ml-2 font-mono text-sm text-gray-500">
                              ({cert.discountCode})
                            </span>
                          )}
                        </span>
                      )}
                    </td>
                    <td>
                      <button
                        onClick={() => handleToggleUsed(cert)}
                        className={`badge cursor-pointer hover:opacity-80 ${
                          cert.used ? 'badge-used' : 'badge-active'
                        }`}
                      >
                        {cert.used ? 'Uplatněno' : 'Aktivní'}
                      </button>
                    </td>
                    <td className="text-sm text-gray-600">
                      {formatDate(cert.createdAt)}
                    </td>
                    <td>
                      <div className="flex gap-2">
                        <Link
                          href={`/${cert.id}`}
                          target="_blank"
                          className="text-comic-blue hover:underline text-sm"
                        >
                          Zobrazit
                        </Link>
                        <button
                          onClick={() => handleDelete(cert.id)}
                          className="text-comic-red hover:underline text-sm"
                        >
                          Smazat
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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
        title="Nový certifikát"
        size="lg"
      >
        <CertificateForm
          onSubmit={handleCreate}
          onCancel={() => setIsCreateModalOpen(false)}
          isLoading={isCreating}
        />
      </Modal>
    </div>
  )
}
