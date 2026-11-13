import { useSyncExternalStore } from 'react'

export interface Session {
  accessToken: string
  expiresAt: string
  username: string
  role: string
}

let session: Session | null = null
let expiration: ReturnType<typeof setTimeout> | undefined
const listeners = new Set<() => void>()

export function setSession(value: Session | null) {
  clearTimeout(expiration)
  session = value
  if (value) {
    expiration = setTimeout(() => setSession(null), Math.max(0, Date.parse(value.expiresAt) - Date.now()))
  }
  listeners.forEach(listener => listener())
}

export function getSession() {
  return session
}

export function useSession() {
  return useSyncExternalStore(listener => {
    listeners.add(listener)
    return () => { listeners.delete(listener) }
  }, getSession)
}
