'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function CertificateSearch() {
  const [code, setCode] = useState('')
  const router = useRouter()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (code.trim()) {
      router.push(`/${code.toUpperCase()}`)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-4">
      <input
        type="text"
        value={code}
        onChange={(e) => setCode(e.target.value.toUpperCase())}
        placeholder="Např. ABC123"
        className="form-input flex-1 text-center font-mono text-xl tracking-wider uppercase"
        maxLength={6}
      />
      <button type="submit" className="btn btn-primary">
        Ověřit
      </button>
    </form>
  )
}
