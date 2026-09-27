import { Navigate, Route, Routes } from 'react-router-dom'
import { useState } from 'react'
import LoginPage from './dashboard/LoginPage'
import DashboardPage from './dashboard/DashboardPage'
import RegistrationPage from './registrering/RegistrationPage'

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  const handleLogin = () => {
    setIsLoggedIn(true)
  }

  return (
    <Routes>
      <Route
        path="/"
        element={
          isLoggedIn ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <LoginPage onLogin={handleLogin} />
          )
        }
      />
      <Route
        path="/dashboard"
        element={isLoggedIn ? <DashboardPage /> : <Navigate to="/" replace />}
      />
      <Route path="/registrering" element={<RegistrationPage />} />
    </Routes>
  )
}

export default App
