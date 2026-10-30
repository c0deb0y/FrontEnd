import { Menu } from 'primereact/menu'
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import AddStudentPage from './pages/AddStudentPage'
import LandingPage from './pages/LandingPage'
import './App.css'

function AppLayout() {
  const navigate = useNavigate()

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
