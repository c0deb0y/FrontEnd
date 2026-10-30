import { useState } from 'react'
import { Button } from 'primereact/button'
import { Calendar } from 'primereact/calendar'
import { InputText } from 'primereact/inputtext'
import './AddStudentForm.css'

interface AddStudentFormProps {
  onCancel: () => void
}

export default function AddStudentForm({ onCancel }: AddStudentFormProps) {
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [department, setDepartment] = useState('')
  const [dateOfBirth, setDateOfBirth] = useState<Date | null>(null)

  return (
    <form className="student-form" onSubmit={(event) => event.preventDefault()}>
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
        <Button type="button" label="OK" />
      </div>
    </form>
  )
}
