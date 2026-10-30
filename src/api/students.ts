export interface StudentFormData {
  firstName: string
  lastName: string
  department: string
  dateOfBirth: Date | null
}

export async function createStudent(student: StudentFormData): Promise<void> {
  const date = student.dateOfBirth
  const dateOfBirth = date
    ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    : null

  const response = await fetch('http://localhost:3000/api/v1/students', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...student, dateOfBirth }),
  })

  if (!response.ok) {
    throw new Error(`The server returned HTTP ${response.status}. Please try again.`)
  }
}
