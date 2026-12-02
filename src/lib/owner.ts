export interface OwnerCredentials {
  businessId: string
  email: string
  password: string
}

export interface OwnerWorkspace {
  businessId: string
  businessName: string
  email: string
  name: string
  plan: string
  billing: string
  mustChangePassword: boolean
}

export async function ownerRequest<T>(endpoint: string, body?: unknown): Promise<T> {
  const response = await fetch('/api/owner/' + endpoint, body === undefined ? undefined : {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (response.status === 204) return undefined as T
  const result = await response.json().catch(() => null)
  if (!response.ok || !result) {
    throw new Error(result?.error ?? 'The workspace service is unavailable.')
  }
  return result
}
