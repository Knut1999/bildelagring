import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API_URL from '../api'
import '../dashboard/DashboardPage.css'
import './RegistrationPage.css'

function RegistrationPage() {
    const [group_name, setGroupName] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState("");

    //send to dashboard if registratin accepted
    const navigate = useNavigate();
    
    function handleGroupNameChange(e){
        setGroupName(e.target.value);
    };

    function handlePasswordChange(e){
        setPassword(e.target.value);
    };

    async function handleSubmit(e){
        e.preventDefault();
        // alert("User added")
        const userData = {
            group_name: group_name,
            password: password,
        }

        try{
        const add = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
        });
        console.log(add)

        if (add.ok) {
            navigate("/");
        } else {
            const errorData = await add.json();
            setError(errorData.detail);
        }

        }catch(err){
            console.error(err)
        }
    };

  return (
    <main className="dashboard-page registration-page">
        <header className="dashboard-header">
        <div>
            <p className="dashboard-kicker">Gruppealbum</p>
            <h1>Opprett ny gruppe</h1>
        </div>
        </header>

      <form className="registration-form" onSubmit={handleSubmit}>
        <label>
          Gruppenavn
          <input type="text" name="group_name" placeholder="Gruppenavn"  required onChange={handleGroupNameChange}/>
        </label>

        <label>
          Gruppepassord
          <input type="password" name="password" placeholder="Gruppepassord" required onChange={handlePasswordChange}/>
        </label>

        <button className="upload-button" type="submit">
          Opprett gruppe
        </button>
        {error && <p className="error-message">{error}</p>}
      </form>
    </main>
  )
}

export default RegistrationPage
