type GiftMail = {
  to: string
  subject: string
  text: string
  attachments?: { filename: string; content: string }[]
}

export async function sendGiftMail(key: string, mail: GiftMail) {
  const apiKey = process.env.RESEND_API_KEY
  const from = process.env.GIFT_FROM_EMAIL
  if (!apiKey || !from) throw new Error('Chybí konfigurace odesílatele.')

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + apiKey,
      'Content-Type': 'application/json',
      'Idempotency-Key': key,
    },
    body: JSON.stringify({ from, ...mail }),
    signal: AbortSignal.timeout(12000),
  })
  if (!response.ok) throw new Error('Resend vrátil ' + response.status)
}
