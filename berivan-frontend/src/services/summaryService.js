const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001'

export const isDemoService = false

export async function summarizePaper(request, { signal } = {}) {
  const response = await fetch(`${API_BASE_URL}/api/summarize`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      text: request.text,
    }),
    signal,
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.error || 'Could not generate the summary.')
  }

  return {
    summary: data.summary,
    basedOn: request.basedOn,
    model: null,
    isDemo: false,
  }
}
