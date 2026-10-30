import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from 'primereact/button'
import { Calendar } from 'primereact/calendar'
import { InputText } from 'primereact/inputtext'
import { Toast } from 'primereact/toast'
import { createStudent } from '../api/students'
import './AddStudentForm.css'

interface AddStudentFormProps {
  onCancel: () => void
}

export default function AddStudentForm({ onCancel }: AddStudentFormProps) {
  const toast = useRef<Toast>(null)
  const submitting = useRef(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [department, setDepartment] = useState('')
  const [dateOfBirth, setDateOfBirth] = useState<Date | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return

    submitting.current = true
    setIsSubmitting(true)

    try {
      await createStudent({ firstName, lastName, department, dateOfBirth })
    } catch (error) {
      toast.current?.show({
        severity: 'error',
        summary: 'Failed to add student',
        detail: error instanceof Error ? error.message : 'Please try again.',
        life: 6000,
      })
    } finally {
      await new Promise<void>((resolve) => window.setTimeout(resolve, 5000))
      submitting.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <Toast ref={toast} />
      <form className="student-form" onSubmit={handleSubmit}>
        <div className="student-field">
          <label htmlFor="first-name">First name</label>
          <InputText
            id="first-name"
            name="firstName"
            autoComplete="given-name"
            autoFocus
            value={firstName}
            onChange={(event) => setFirstName(event.target.value)}
          />
        </div>
        <div className="student-field">
          <label htmlFor="last-name">Last name</label>
          <InputText
            id="last-name"
            name="lastName"
            autoComplete="family-name"
            value={lastName}
            onChange={(event) => setLastName(event.target.value)}
          />
        </div>
        <div className="student-field student-field-wide">
          <label htmlFor="department">Department</label>
          <InputText
            id="department"
            name="department"
            value={department}
            onChange={(event) => setDepartment(event.target.value)}
          />
        </div>
        <div className="student-field student-field-wide">
          <label htmlFor="date-of-birth">Date of birth</label>
          <Calendar
            inputId="date-of-birth"
            name="dateOfBirth"
            value={dateOfBirth}
            onChange={(event) => setDateOfBirth(event.value ?? null)}
            dateFormat="dd/mm/yy"
            placeholder="DD/MM/YYYY"
            showIcon
            monthNavigator
            yearNavigator
            yearRange="1900:2100"
          />
        </div>
        <div className="student-form-actions">
          <Button type="button" label="Cancel" outlined onClick={onCancel} />
          <Button type="submit" label="OK" loading={isSubmitting} disabled={isSubmitting} />
        </div>
      </form>
    </>
  )
}
