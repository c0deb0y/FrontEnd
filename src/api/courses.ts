import { API_BASE_URL } from './config'

export interface Course {
  id: string
  name: string
}

export async function getCourses(signal?: AbortSignal): Promise<Course[]> {
  const response = await fetch(`${API_BASE_URL}/courses`, { signal })

  if (!response.ok) {
    throw new Error(`Could not load courses (HTTP ${response.status}). Please try again.`)
  }

  return response.json() as Promise<Course[]>
}
