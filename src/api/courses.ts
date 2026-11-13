import { apiRequest } from './client'

export interface Course {
  id: string
  name: string
}

export async function getCourses(signal?: AbortSignal): Promise<Course[]> {
  const response = await apiRequest('/courses', { signal })

  if (!response.ok) {
    throw new Error(`Could not load courses (HTTP ${response.status}). Please try again.`)
  }

  return response.json() as Promise<Course[]>
}
