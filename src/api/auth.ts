import { setSession, type Session } from '../auth/session'
import { apiRequest } from './client'

export async function login(username: string, password: string): Promise<void> {
  const response = await apiRequest('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })
  if (!response.ok) {
    throw new Error(response.status === 401
      ? 'Invalid username or password.'
      : `Sign in failed (HTTP ${response.status}). Please try again.`)
  }
  setSession(await response.json() as Session)
}
