const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001'

export const isDemoService = false

export async function processPdf({ file }, { signal } = {}) {
  const formData = new FormData()
  formData.append('file', file)

  const response = await fetch(`${API_BASE_URL}/api/upload-pdf`, {
    method: 'POST',
    body: formData,
    signal,
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(data?.error || 'Could not process the PDF.')
  }

  return {
    documentId: data?.docId,
    fileName: data?.name || file.name,
    isDemo: false,
    metadata: {
      pageCount: data?.pages,
    },
  }
}

export async function releasePdf(documentId) {
  await fetch(`${API_BASE_URL}/api/pdf/${encodeURIComponent(documentId)}`, {
    method: 'DELETE',
  })
}