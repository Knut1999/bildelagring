import { useState } from 'react'
import './LoginPage.css'

function LoginPage({ onLogin }) {
  const [formData, setFormData] = useState({
    email: '',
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
        <p className="eyebrow">Knuts cloud</p>
        <h1>Her kan du lagre bildene dine i Knuts cloud ;)</h1>

        <form onSubmit={handleSubmit} className="login-form">
          <label>
            Brukernavn
            <input
              type="text"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="brukernavn"
            />
          </label>

          <label>
            Passord
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="passord"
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
