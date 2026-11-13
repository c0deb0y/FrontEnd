import { Button } from 'primereact/button'
import { setSession, useSession } from './auth/session'
import LoginPage from './pages/LoginPage'
import { Menu } from 'primereact/menu'
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import AddStudentPage from './pages/AddStudentPage'
import LandingPage from './pages/LandingPage'
import './App.css'

function AppLayout() {
  const navigate = useNavigate()
  const session = useSession()
  if (!session) return <LoginPage />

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
                command: () => navigate('/students/new'),
              },
            ]}
          />
        </nav>
        <div className="session-details">
          <p>{session.username} <span>({session.role})</span></p>
          <Button label="Sign out" icon="pi pi-sign-out" text onClick={() => {
            setSession(null)
            navigate('/', { replace: true })
          }} />
        </div>
      </aside>
      <main className="app-content">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/students/new" element={<AddStudentPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  )
}
