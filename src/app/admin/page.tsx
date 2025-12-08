'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Layout from '@/components/Layout'

export default function AdminLoginPage() {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [checking, setChecking] = useState(true)
  const router = useRouter()

  useEffect(() => {
    // Check if already logged in
    fetch('/api/auth')
      .then((res) => res.json())
      .then((data) => {
        if (data.authenticated) {
          router.replace('/admin/certificates')
        } else {
          setChecking(false)
        }
      })
      .catch(() => setChecking(false))
  }, [router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })

      const data = await res.json()

      if (res.ok) {
        router.replace('/admin/certificates')
      } else {
        setError(data.error || 'Přihlášení selhalo')
      }
    } catch {
      setError('Nastala chyba při přihlašování')
    } finally {
      setLoading(false)
    }
  }

  if (checking) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="spinner" />
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="min-h-[60vh] flex items-center justify-center py-16">
        <div className="w-full max-w-md px-4">
          <div className="bg-white comic-border rounded-2xl p-8">
            <h1 className="font-bangers text-4xl text-center mb-8">
              Administrace
            </h1>

            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="bg-comic-red text-white p-4 rounded-lg border-2 border-black">
                  {error}
                </div>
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
                  placeholder="Zadejte heslo"
                  required
                  autoFocus
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary w-full"
                disabled={loading}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="spinner w-5 h-5" />
                    Přihlašování...
                  </span>
                ) : (
                  'Přihlásit se'
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  )
}
