import { Card } from 'primereact/card'

export default function LandingPage() {
  return (
    <>
      <header className="page-header">
        <p className="page-eyebrow">Student administration</p>
        <h1>Welcome</h1>
        <p>Manage student information from one place.</p>
      </header>
      <Card className="welcome-card">
        <div className="welcome-icon">
          <i className="pi pi-users" aria-hidden="true" />
        </div>
        <h2>Start with a student</h2>
        <p>Select <strong>Add Student</strong> from the sidebar to enter student details.</p>
      </Card>
    </>
  )
}
