'use client'

import { useState, useEffect, useCallback } from 'react'

interface Certificate {
  id: string
  nazev: string
  jmeno: string
  zprava: string | null
  createdAt: string
}

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState(false)
  const [checking, setChecking] = useState(true)
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const [certificates, setCertificates] = useState<Certificate[]>([])
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ nazev: '', jmeno: '', zprava: '' })
  const [saving, setSaving] = useState(false)

  const loadCertificates = useCallback(async () => {
    try {
      const res = await fetch('/api/certificates')
      if (res.ok) {
        const data = await res.json()
        setCertificates(data)
      }
    } catch {
      console.error('Failed to load certificates')
    }
  }, [])

  useEffect(() => {
    fetch('/api/auth')
      .then((res) => res.json())
      .then((data) => {
        if (data.authenticated) {
          setAuthenticated(true)
          loadCertificates()
        }
        setChecking(false)
      })
      .catch(() => setChecking(false))
  }, [loadCertificates])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })

      if (res.ok) {
        setAuthenticated(true)
        loadCertificates()
      } else {
        setError('Nesprávné heslo')
      }
    } catch {
      setError('Chyba při přihlašování')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await fetch('/api/auth', { method: 'DELETE' })
    setAuthenticated(false)
    setPassword('')
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      const res = await fetch('/api/certificates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (res.ok) {
        setFormData({ nazev: '', jmeno: '', zprava: '' })
        setShowForm(false)
        loadCertificates()
      }
    } catch {
      console.error('Failed to create certificate')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Opravdu smazat tento certifikát?')) return

    try {
      await fetch(`/api/certificates/${id}`, { method: 'DELETE' })
      loadCertificates()
    } catch {
      console.error('Failed to delete certificate')
    }
  }

  if (checking) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="spinner" />
      </main>
    )
  }

  if (!authenticated) {
    return (
      <main className="min-h-screen flex items-center justify-center px-4">
        <div className="w-full max-w-sm">
          <h1 className="text-2xl font-bold text-center mb-8">Administrace</h1>

          <form onSubmit={handleLogin} className="card space-y-4">
            {error && (
              <p className="text-red-500 text-sm text-center">{error}</p>
            )}

            <div>
              <label htmlFor="password" className="form-label">
                Heslo
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="form-input"
                required
                autoFocus
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary w-full"
            >
              {loading ? <span className="spinner" /> : 'Přihlásit'}
            </button>
          </form>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold">Certifikáty</h1>
          <button onClick={handleLogout} className="btn btn-secondary text-sm">
            Odhlásit
          </button>
        </div>

        <div className="mb-6 flex flex-wrap gap-3">
          <a href="/admin/vanocni" className="btn btn-secondary">Vánoční termíny a objednávky</a>
          <button
            onClick={() => setShowForm(!showForm)}
            className="btn btn-primary"
          >
            {showForm ? 'Zrušit' : 'Nový certifikát'}
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleCreate} className="card mb-6 space-y-4">
            <div>
              <label className="form-label">Název certifikátu</label>
              <input
                type="text"
                value={formData.nazev}
                onChange={(e) => setFormData({ ...formData, nazev: e.target.value })}
                className="form-input"
                placeholder="např. Workshop AI pro začátečníky"
                required
              />
            </div>

            <div>
              <label className="form-label">Jméno obdarovaného</label>
              <input
                type="text"
                value={formData.jmeno}
                onChange={(e) => setFormData({ ...formData, jmeno: e.target.value })}
                className="form-input"
                placeholder="např. Jan Novák"
                required
              />
            </div>

            <div>
              <label className="form-label">Zpráva (volitelné)</label>
              <textarea
                value={formData.zprava}
                onChange={(e) => setFormData({ ...formData, zprava: e.target.value })}
                className="form-input"
                rows={3}
                placeholder="Osobní vzkaz pro obdarovaného..."
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="btn btn-primary"
            >
              {saving ? <span className="spinner" /> : 'Vytvořit'}
            </button>
          </form>
        )}

        <div className="card">
          {certificates.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              Zatím žádné certifikáty
            </p>
          ) : (
            <table className="table-admin">
              <thead>
                <tr>
                  <th>Kód</th>
                  <th>Název</th>
                  <th>Jméno</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {certificates.map((cert) => (
                  <tr key={cert.id}>
                    <td>
                      <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                        {cert.id}
                      </code>
                    </td>
                    <td>{cert.nazev}</td>
                    <td>{cert.jmeno}</td>
                    <td className="text-right">
                      <button
                        onClick={() => handleDelete(cert.id)}
                        className="text-red-600 hover:text-red-700 text-sm"
                      >
                        Smazat
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </main>
  )
}
