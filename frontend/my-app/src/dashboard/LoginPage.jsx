import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './LoginPage.css'

function LoginPage({ onLogin }) {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    group_name: '',
    password: '',
  })

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    onLogin?.(formData)
  }

  return (
    <main className="login-page">
      <section className="login-panel">
        <div className="login-heading-row">
          <p className="eyebrow">Gruppealbum</p>
          <button
            type="button"
            className="create-group-button"
            onClick={() => navigate('/registrering')}
          >
            Lag ny gruppe
          </button>
        </div>
        <h1>Et sted å samle og dele bilder med gruppa.</h1>

        <form onSubmit={handleSubmit} className="login-form">
          <label>
            Gruppe
            <input
              type="text"
              name="group_name"
              value={formData.group_name}
              onChange={handleChange}
              placeholder="gruppe"
            />
          </label>

          <label>
            Gruppepassord
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="gruppepassord"
            />
          </label>

          <button type="submit" className="primary-button">
            Logg inn
          </button>
        </form>
      </section>
    </main>
  )
}

export default LoginPage
