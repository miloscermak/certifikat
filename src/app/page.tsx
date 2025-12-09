'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function HomePage() {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const trimmedCode = code.trim().toUpperCase()

    if (trimmedCode.length !== 5) {
      setError('Kód musí mít 5 znaků')
      return
    }

    setLoading(true)
    setError('')

    try {
      const res = await fetch(`/api/certificates/${trimmedCode}`)

      if (res.ok) {
        router.push(`/certifikat/${trimmedCode}`)
      } else {
        setError('Neplatný kód')
      }
    } catch {
      setError('Něco se pokazilo')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-md text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-12">
          Daruj AI
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <input
              type="text"
              value={code}
              onChange={(e) => {
                setCode(e.target.value.toUpperCase())
                setError('')
              }}
              placeholder="Zadej dárkový kód"
              className="input-code"
              maxLength={5}
              autoFocus
            />
          </div>

          {error && (
            <p className="text-red-500 text-sm">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading || code.length !== 5}
            className="btn btn-primary w-full text-lg"
          >
            {loading ? (
              <span className="spinner" />
            ) : (
              'Zobrazit certifikát'
            )}
          </button>
        </form>
      </div>
    </main>
  )
}
