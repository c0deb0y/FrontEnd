import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from 'primereact/button'
import { Calendar } from 'primereact/calendar'
import { InputText } from 'primereact/inputtext'
import { MultiSelect } from 'primereact/multiselect'
import { getCourses } from '../api/courses'
import type { Course } from '../api/courses'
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
  const [courses, setCourses] = useState<Course[]>([])
  const [courseIds, setCourseIds] = useState<string[]>([])
  const [isLoadingCourses, setIsLoadingCourses] = useState(true)
  const [coursesError, setCoursesError] = useState<string | null>(null)
  const [coursesLoadAttempt, setCoursesLoadAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    getCourses(controller.signal)
      .then((loadedCourses) => {
        if (!controller.signal.aborted) setCourses(loadedCourses)
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setCoursesError(error instanceof Error ? error.message : 'Could not load courses. Please try again.')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingCourses(false)
      })

    return () => controller.abort()
  }, [coursesLoadAttempt])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current || isLoadingCourses || coursesError) return

    submitting.current = true
    setIsSubmitting(true)

    try {
      await createStudent({ firstName, lastName, department, dateOfBirth, courseIds })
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
        <div className="student-field student-field-wide">
          <label htmlFor="courses">Courses</label>
          <MultiSelect
            inputId="courses"
            panelClassName="student-courses-panel"
            name="courseIds"
            value={courseIds}
            options={courses}
            optionLabel="name"
            optionValue="id"
            onChange={(event) => setCourseIds(event.value as string[])}
            placeholder={isLoadingCourses ? 'Loading courses…' : 'Select courses'}
            display="chip"
            filter
            showClear
            loading={isLoadingCourses}
            disabled={isLoadingCourses || isSubmitting || coursesError !== null}
            emptyMessage="No courses available"
            emptyFilterMessage="No matching courses"
            aria-describedby="courses-help"
          />
          {coursesError ? (
            <div className="student-courses-error" role="alert">
              <span id="courses-help">{coursesError}</span>
              <Button
                type="button"
                label="Retry"
                text
                onClick={() => {
                  setIsLoadingCourses(true)
                  setCoursesError(null)
                  setCoursesLoadAttempt((attempt) => attempt + 1)
                }}
              />
            </div>
          ) : (
            <small id="courses-help" aria-live="polite">
              {isLoadingCourses
                ? 'Loading available courses…'
                : courses.length === 0
                  ? 'No courses are available yet. You can add the student without courses.'
                  : 'Select any courses the student wants to subscribe to.'}
            </small>
          )}
        </div>
        <div className="student-form-actions">
          <Button type="button" label="Cancel" outlined onClick={onCancel} />
          <Button type="submit" label="OK" loading={isSubmitting} disabled={isSubmitting || isLoadingCourses || coursesError !== null} />
        </div>
      </form>
    </>
  )
}
