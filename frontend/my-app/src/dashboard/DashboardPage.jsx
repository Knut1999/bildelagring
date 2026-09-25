import { useRef, useState } from 'react'
import './DashboardPage.css'

function DashboardPage() {
  const inputRef = useRef(null)
  const [images, setImages] = useState([])

  const handleUpload = (event) => {
    const files = Array.from(event.target.files || [])
    const nextImages = files
      .filter((file) => file.type.startsWith('image/'))
      .map((file) => URL.createObjectURL(file))

    if (nextImages.length > 0) {
      setImages((prev) => [...nextImages, ...prev])
    }

    event.target.value = ''
  }

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <p className="dashboard-kicker">Knuts cloud</p>
          <h1>Mine bilder</h1>
        </div>

        <button className="upload-button" onClick={() => inputRef.current?.click()}>
          Last opp bilder
        </button>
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
