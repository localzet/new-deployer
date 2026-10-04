import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { api } from './api/client'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import ContainerPage from './pages/ContainerPage'
import ProjectPage from './pages/ProjectPage'
import CreateProjectPage from './pages/CreateProjectPage'
import CreateContainerPage from './pages/CreateContainerPage'
import SetupPage from './pages/SetupPage'
import TeamPage from './pages/TeamPage'

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()

  if (loading) {
    return <div>Loading...</div>
  }

  return user ? <>{children}</> : <Navigate to="/login" />
}

function AppRoutes() {
  const { user } = useAuth()
  const [setupChecked, setSetupChecked] = useState(false)

  useEffect(() => {
    // Check if setup is required
    api.get('/setup/status')
      .then((res) => {
        if (res.data.setupRequired && !user) {
          window.location.href = '/setup'
        }
      })
      .catch(() => {
        // If API is not available, assume setup is done
      })
      .finally(() => setSetupChecked(true))
  }, [user])

  if (!setupChecked) {
    return <div>Loading...</div>
  }

  return (
    <Routes>
      <Route path="/setup" element={<SetupPage />} />
      <Route path="/login" element={!user ? <LoginPage /> : <Navigate to="/" />} />
      <Route path="/register" element={!user ? <RegisterPage /> : <Navigate to="/" />} />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <DashboardPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/projects/new"
        element={
          <PrivateRoute>
            <CreateProjectPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/projects/:id"
        element={
          <PrivateRoute>
            <ProjectPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/containers/new/:projectId"
        element={
          <PrivateRoute>
            <CreateContainerPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/containers/:id"
        element={
          <PrivateRoute>
            <ContainerPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/teams/:id"
        element={
          <PrivateRoute>
            <TeamPage />
          </PrivateRoute>
        }
      />
    </Routes>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App

