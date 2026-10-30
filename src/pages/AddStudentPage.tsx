import { Card } from 'primereact/card'
import { useNavigate } from 'react-router-dom'
import AddStudentForm from '../components/AddStudentForm'

export default function AddStudentPage() {
  const navigate = useNavigate()

  return (
    <>
      <header className="page-header">
        <p className="page-eyebrow">Student administration</p>
        <h1>Add Student</h1>
        <p>Enter the student’s details below.</p>
      </header>
      <Card className="student-card">
        <AddStudentForm onCancel={() => navigate('/')} />
      </Card>
    </>
  )
}
