const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

export async function analyzeUrl(url) {
  const response = await fetch(`${API_URL}/analyses`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url }),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || data.error || 'Falha ao analisar o link')
  }

  return data
}
