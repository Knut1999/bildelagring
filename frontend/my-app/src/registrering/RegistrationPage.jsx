import '../dashboard/DashboardPage.css'
import './RegistrationPage.css'

function RegistrationPage() {
  return (
    <main className="dashboard-page registration-page">
      <header className="dashboard-header">
        <div>
          <p className="dashboard-kicker">Gruppealbum</p>
          <h1>Opprett ny gruppe</h1>
        </div>
      </header>

      <form className="registration-form">
        <label>
          Gruppenavn
          <input type="text" name="group_name" placeholder="Gruppenavn" required />
        </label>

        <label>
          Gruppepassord
          <input type="password" name="password" placeholder="Gruppepassord" required />
        </label>

        <button className="upload-button" type="button">
          Opprett gruppe
        </button>
      </form>
    </main>
  )
}

export default RegistrationPage
