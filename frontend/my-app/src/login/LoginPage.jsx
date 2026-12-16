import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './LoginPage.css'

function LoginPage({ onLogin }) {
  const [group_name, setGroupName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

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
        const add = await fetch("http://localhost:8000/auth/login", {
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
          <button
            type="button"
            className="create-group-button"
            onClick={() => navigate('/registrering')}
          >
            Lag ny gruppe
          </button>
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
    </main>
  )
}

export default LoginPage
