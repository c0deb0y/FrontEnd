import { getSession, setSession } from '../auth/session'
import { API_BASE_URL } from './config'

export async function apiRequest(path: string, options: RequestInit = {}): Promise<Response> {
  const current = getSession()
  const headers = new Headers(options.headers)
  if (current) headers.set('Authorization', `Bearer ${current.accessToken}`)
  const response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers })
  if (response.status === 401 && current && getSession() === current) setSession(null)
  return response
}
