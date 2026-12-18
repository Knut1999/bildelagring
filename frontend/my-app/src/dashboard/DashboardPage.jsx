import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import API_URL from '../api'
import './DashboardPage.css'

const isIOS =
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)

async function loadImages() {
  const response = await fetch(`${API_URL}/pics/`, {
    credentials: "include",
  })

  if (!response.ok) {
    throw new Error("Kunne ikke hente bildene.")
  }

  return response.json()
}

function DashboardPage({ onLogout }) {
  const navigate = useNavigate()
  const [images, setImages] = useState([])
  const [error, setError] = useState("")
  const [selectedImage, setSelectedImage] = useState(null)
  const [uploadProgress, setUploadProgress] = useState(null)

  async function handleLogout() {
    const response = await fetch(`${API_URL}/auth/logout`, {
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

  useEffect(() => {
    loadImages()
      .then(setImages)
      .catch(() => setError("Kunne ikke hente bildene."))
  }, [])

  const handleUpload = async (event) => {
    const files = Array.from(event.target.files || [])
    if (files.length === 0) {
      return
    }

    const failedFiles = []
    let uploadedCount = 0
    setUploadProgress({ completed: 0, total: files.length })

    for (const [index, file] of files.entries()) {
      if (!file.type.startsWith("image/")) {
        failedFiles.push(`${file.name}: filen gjenkjennes ikke som et bilde`)
      } else {
        try {
          const formData = new FormData()
          formData.append("file", file)

          const response = await fetch(`${API_URL}/pics/upload`, {
            method: "POST",
            body: formData,
            credentials: "include",
          })

          if (!response.ok) {
            let reason = `HTTP ${response.status}`
            try {
              const body = await response.json()
              if (body.detail === "Unsupported image type") {
                reason = "formatet støttes ikke (bruk JPG, PNG, GIF eller WebP)"
              } else if (body.detail === "Image exceeds the 20 MB limit") {
                reason = "bildet er større enn 20 MB"
              } else if (typeof body.detail === "string") {
                reason = body.detail
              }
            } catch {
              reason = `serverfeil (HTTP ${response.status})`
            }
            failedFiles.push(`${file.name}: ${reason}`)
          } else {
            uploadedCount += 1
          }
        } catch {
          failedFiles.push(`${file.name}: nettverksfeil`)
        }
      }

      setUploadProgress({ completed: index + 1, total: files.length })
    }

    try {
      const savedImages = await loadImages()
      setImages(savedImages)
      setError(
        failedFiles.length
          ? `Lastet opp ${uploadedCount} av ${files.length}. ${failedFiles.join("; ")}`
          : ""
      )
    } catch {
      setError("Opplastingen er ferdig, men kunne ikke oppdatere bildelisten.")
    } finally {
      setUploadProgress(null)
      event.target.value = ""
    }
  }

  async function handleDelete(image) {
    const confirmed = window.confirm("Vil du slette dette bildet?")
    if (!confirmed) {
      return
    }

    try {
      const response = await fetch(`${API_URL}/pics/${image.id}`, {
        method: "DELETE",
        credentials: "include",
      })

      if (!response.ok) {
        throw new Error("Kunne ikke slette bildet.")
      }

      setImages((currentImages) =>
        currentImages.filter((savedImage) => savedImage.id !== image.id)
      )
      setError("")
    } catch (deleteError) {
      setError(deleteError.message || "Kunne ikke slette bildet.")
    }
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
            disabled={uploadProgress !== null}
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
          disabled={uploadProgress !== null}
          onChange={handleUpload}
        />
      </header>

      {uploadProgress && (
        <div className="upload-progress-overlay" role="status" aria-live="polite">
          <section className="upload-progress-card">
            <div className="upload-spinner" aria-hidden="true" />
            <h2>Opplasting pågår</h2>
            <p>
              {uploadProgress.completed < uploadProgress.total
                ? `Behandler bilde ${uploadProgress.completed + 1} av ${uploadProgress.total}...`
                : "Oppdaterer bildegalleriet..."}
            </p>
            <progress
              value={uploadProgress.completed}
              max={uploadProgress.total}
              aria-label="Opplastingsfremdrift"
            />
          </section>
        </div>
      )}

      {error && <p role="alert">{error}</p>}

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
            <article className="gallery-item" key={image.id}>
              <div className="image-actions">
                <button
                  className="image-delete-button"
                  type="button"
                  onClick={() => handleDelete(image)}
                  aria-label={`Slett bilde ${index + 1}`}
                  title="Slett bilde"
                >
                  ×
                </button>
              </div>
              <button
                className="image-preview-button"
                type="button"
                onClick={() => setSelectedImage(image)}
                aria-label={`Vis bilde ${index + 1}`}
              >
                <img
                  src={`${API_URL}/pics/${image.id}/thumbnail`}
                  alt={`Bilde ${index + 1}`}
                  loading="lazy"
                  decoding="async"
                />
              </button>
            </article>
          ))}
        </section>
      )}

      {selectedImage && (
        <div
          className="image-preview-overlay"
          onClick={() => setSelectedImage(null)}
        >
          <section
            className="image-preview"
            role="dialog"
            aria-modal="true"
            aria-label="Forhåndsvisning av bilde"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="image-preview-close"
              type="button"
              onClick={() => setSelectedImage(null)}
              aria-label="Lukk forhåndsvisning"
              title="Lukk"
            >
              ×
            </button>
            <img
              src={`${API_URL}/pics/${selectedImage.id}/file`}
              alt="Valgt bilde"
            />
            <a
              className="image-download-button"
              href={
                isIOS
                  ? `${API_URL}/pics/${selectedImage.id}/file`
                  : `${API_URL}/pics/${selectedImage.id}/file?download=true`
              }
              target={isIOS ? "_blank" : undefined}
              rel={isIOS ? "noreferrer" : undefined}
            >
              {isIOS ? "Åpne for å lagre i Bilder" : "Last ned"}
            </a>
            {isIOS && (
              <p>Trykk Del i Safari og velg «Lagre bilde».</p>
            )}
          </section>
        </div>
      )}
    </main>
  )
}

export default DashboardPage
