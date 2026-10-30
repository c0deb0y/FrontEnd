import { useState } from 'react'
import { Card } from 'primereact/card'
import { Menu } from 'primereact/menu'
import AddStudentDialog from './components/AddStudentDialog'
import './App.css'

function App() {
  const [showAddStudent, setShowAddStudent] = useState(false)

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <div className="app-brand">
          <i className="pi pi-graduation-cap" aria-hidden="true" />
          <span>Student Services</span>
        </div>
        <nav aria-label="Student menu">
          <Menu
            className="sidebar-menu"
            model={[
              {
                label: 'Add Student',
                icon: 'pi pi-user-plus',
                command: () => setShowAddStudent(true),
              },
            ]}
          />
        </nav>
      </aside>
      <main className="landing-page">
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
      </main>
      {showAddStudent && <AddStudentDialog onClose={() => setShowAddStudent(false)} />}
    </div>
  )
}

export default App
