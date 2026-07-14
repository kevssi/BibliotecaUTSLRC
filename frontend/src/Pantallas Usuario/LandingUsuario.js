import React from 'react';
import { useNavigate } from 'react-router-dom';

function LandingUsuario() {
  const navigate = useNavigate();

  function logout() {
    localStorage.clear(); // 👈 borra toda la sesión
    navigate('/');        // 👈 regresa al login
  }

  return (
    <div style={{ padding: '50px' }}>
      <h2>Menú de Usuario</h2>
      <ul>
        <li>📖 Ver mis préstamos(ver prestamos activos, ver historial de prestamos)</li>
        <br/>
        <li>💰 Ver mis multas y adeudos(ver multas activas, ver historial de multas)</li>
        <br/>
        <li>⚙️ Actualizar mis datos(cambiar datos, cambiar contrasena)</li>
      </ul>

      {/* Botón de logout */}
      <button onClick={logout} style={{ marginTop: '20px', padding: '10px' }}>
        Cerrar sesión
      </button>
    </div>
  );
}

export default LandingUsuario;     