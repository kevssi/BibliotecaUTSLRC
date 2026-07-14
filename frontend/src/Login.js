import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './styles/Login.css';

function Login() {
  const [tipoLogin, setTipoLogin] = useState('alumno');
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const navigate = useNavigate();

  const handleLoginIntento = async (e) => {
    e.preventDefault();
    setCargando(true);
    setError('');

    let endpoint = '';
    let tipo = '';
    let mensajeError = '';

    if (tipoLogin === 'alumno') {
      endpoint = 'http://localhost:5000/api/auth/login-usuario';
      tipo = 'usuario';
      mensajeError = 'Credenciales de usuario incorrectas';
    } else {
      endpoint = 'http://localhost:5000/api/auth/login-admin';
      tipo = 'admin';
      mensajeError = 'Credenciales de administrador incorrectas';
    }

    try {
      const correoLimpio = String(correo || '').trim();
      const contrasenaLimpia = String(contrasena || '').trim();

      if (!correoLimpio || !contrasenaLimpia) {
        setError('Correo y contraseña son obligatorios');
        return;
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ correo: correoLimpio, contrasena: contrasenaLimpia })
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok && data.success) {
        localStorage.setItem('tipoSesion', tipo);
        localStorage.setItem('usuario', JSON.stringify(data.usuario));
        localStorage.setItem('token', data.token);
        navigate(tipo === 'admin' ? '/admin' : '/usuario');
      } else {
        setError(data.message || mensajeError);
      }
    } catch (err) {
      setError(`Error de conexión: ${err.message}`);
    } finally {
      setCargando(false);
    }
  };

  const fondoLogin = tipoLogin === 'admin' ? '/olav.png' : '/kev.png';

  return (
    <div className="login-bg" style={{ backgroundImage: `url(${fondoLogin})` }}>
      <div className="bg-overlay"></div>
      <div className="login-card">
        <img src="/logo-utslrc.png" alt="Logo UTSLRC" className="logo-utslrc" />
        <h2 className="login-title">Ingresar a su cuenta</h2>

        <div className="login-selector">
          <button
            className={tipoLogin === 'alumno' ? 'selector-btn active' : 'selector-btn'}
            onClick={() => setTipoLogin('alumno')}
            type="button"
          >
            Alumno
          </button>
          <button
            className={tipoLogin === 'admin' ? 'selector-btn active' : 'selector-btn'}
            onClick={() => setTipoLogin('admin')}
            type="button"
          >
            Administrador
          </button>
        </div>

        <form className="login-form" onSubmit={handleLoginIntento}>
          <input
            className="login-input"
            type="email"
            placeholder="Correo electrónico"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            required
            disabled={cargando}
          />

          <input
            className="login-input"
            type="password"
            placeholder="Contraseña"
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
            required
            disabled={cargando}
          />

         
          {error && <div className="alerta alerta-danger">{error}</div>}

          <button className="login-btn" type="submit" disabled={cargando}>
            {cargando
              ? 'Ingresando...'
              : tipoLogin === 'admin'
                ? 'Ingresar como Administrador'
                : 'Ingresar como Alumno'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;

