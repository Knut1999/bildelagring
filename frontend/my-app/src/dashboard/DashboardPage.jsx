import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './DashboardPage.css'

function DashboardPage({ onLogout }) {
  const navigate = useNavigate()

  async function handleLogout() {
    const response = await fetch("http://localhost:8000/auth/logout", {
      method: "POST",
      credentials: "include",
    })

    console.log("logout response:", response.status)

    if (response.ok) {
      onLogout()
      navigate("/")
    }
  }

  const inputRef = useRef(null)
  const [images, setImages] = useState([])

  const handleUpload = async (event) => {
      const files = Array.from(event.target.files || [])

      for (const file of files) {
          if (!file.type.startsWith("image/")) continue

          const formData = new FormData()
          formData.append("file", file)

          await fetch("http://localhost:8000/pics/upload", {
              method: "POST",
              body: formData,
              credentials: "include"
          })
      }

      event.target.value = ""
  }

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <p className="dashboard-kicker">Knuts cloud</p>
          <h1>Mine bilder</h1>
        </div>

        <div className="header-actions">
          <button
            className="upload-button"
            onClick={() => inputRef.current?.click()}
          >
            Last opp bilder
          </button>

          <button className="logout-button" onClick={handleLogout}>
            Logg ut
          </button>
        </div>
        

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={handleUpload}
        />
      </header>

      <section className="summary-bar">
        <div>
          <span>Totalt</span>
          <strong>{images.length}</strong>
        </div>
        <div>
          <span>Album</span>
          <strong>Familie</strong>
        </div>
        <div>
          <span>Status</span>
          <strong>Synkronisert</strong>
        </div>
      </section>

      {images.length === 0 ? (
        <section className="empty-state">
          <p>Ingen bilder lastet opp ennå.</p>
        </section>
      ) : (
        <section className="gallery-grid">
          {images.map((image, index) => (
            <article className="gallery-item" key={`${image}-${index}`}>
              <img src={image} alt={`Bilde ${index + 1}`} />
            </article>
          ))}
        </section>
      )}
    </main>
  )
}

export default DashboardPage
