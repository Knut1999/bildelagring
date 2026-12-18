import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import API_URL from '../api'
import './LoginPage.css'

function LoginPage({ onLogin }) {
  const [group_name, setGroupName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showAbout, setShowAbout] = useState(false);

  //send to dashboard if registratin accepted
  const navigate = useNavigate();
  
  function handleGroupNameChange(e){
      setGroupName(e.target.value);
  };

  function handlePasswordChange(e){
      setPassword(e.target.value);
  };

    async function handleLogin(e){
        e.preventDefault();
        setError('');

        const userData = {
            group_name: group_name,
            password: password,
        }

        try{
        const add = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(userData),
        });
        console.log(add)

        if (add.ok) {
            onLogin?.();
            navigate("/dashboard/Dashboard");
        } else {
            const errorData = await add.json();
            setError(errorData.detail || errorData.error);
            console.error(errorData);
        }

        }catch(err){
            setError('Noe gikk galt. Prøv igjen senere.');
            console.error(err)
        }
    };


  return (
    <main className="login-page">
      <section className="login-panel">
        <div className="login-heading-row">
          <p className="eyebrow">Gruppealbum</p>
          <div className="login-heading-actions">
            <button
              type="button"
              className="about-button"
              onClick={() => setShowAbout(true)}
            >
              Om
            </button>
            <button
              type="button"
              className="create-group-button"
              onClick={() => navigate('/registrering')}
            >
              Lag ny gruppe
            </button>
          </div>
        </div>
        <h1>Et sted å samle og dele bilder</h1>

        <form className="login-form" onSubmit={handleLogin}>
          <label>
            Gruppe
            <input
              type="text"
              name="group_name"
              value={group_name}
              onChange={handleGroupNameChange}
              placeholder="gruppe"
            />
          </label>

          <label>
            Gruppepassord
            <input
              type="password"
              name="password"
              value={password}
              onChange={handlePasswordChange}
              placeholder="gruppepassord"
            />
          </label>

          {error && <p className="login-error">{error}</p>}

          <button type="submit" className="primary-button">
            Logg inn
          </button>
        </form>
      </section>

      {showAbout && (
        <div className="about-overlay" onClick={() => setShowAbout(false)}>
          <section
            className="about-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="about-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="about-close-button"
              onClick={() => setShowAbout(false)}
              aria-label="Lukk informasjon"
            >
              ×
            </button>
            <h2 id="about-title">Om appen</h2>
            <p>
              Her kan du lage grupper og samle bilder på ett sted. Det er plass til omtrent 300 000–600 000 bilder, 
              så ikke vær redd for å laste opp mange bilder. Du kan også slette bilder du ikke ønsker å ha i galleriet lenger.
            </p>
            <p>
              Bildene lagres på Knuts Raspberry Pi. Ikke last opp bilder du
              ønsker å holde private eller anonyme.
            </p>
            <p>Kos deg med appen! {'<3'}</p>
          </section>
        </div>
      )}
    </main>
  )
}

export default LoginPage
