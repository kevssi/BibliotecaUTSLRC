import React from 'react';
import { useNavigate } from 'react-router-dom';

function LandingAdmin() {
  const navigate = useNavigate();

  function logout() {
    localStorage.clear(); // 👈 borra toda la sesión
    navigate('/');        // 👈 regresa al login
  }

  return (
    <div style={{ padding: '50px' }}>
      <h2>Menú de Administradores</h2>
      <ul>
         <li>📚 Prestar/devolucion Libros(prestamo, renovacion, devolucion, devolucion cualquier fecha)</li>
        <br />
        <li>📚 Buscar Libros(buscar ejemplar en acervo., detalle de un ejemplar individual, ver todos los ejemplares, modificar estado de ejemplar manual)</li>
        <br />
        <li>👥 Ver usuarios del Sistema (detalles de un usuario, historial de prestamo de un usuario)</li>
        <br />
        <li>💰 Revisar Multas y Adeudos(mirar multas adeudos, NO pagos eso lo hara tesoreria y no se va a programar ni hacer pagina)</li>
        <br />
        <li>📊 Reportes del Sistema(Historial de todos los prestamos, usuarios mas multas, libros mas prestados)</li>
        <br />
        <li>📚 Agregar/Modificar Libros(agregar nuevo libro, agregar ejemeplar, modificar genero, autor, editorial)</li>
        <br />
        <li>👥 Modificar Usuarios(agregar usuario nuevo,cambiar datos de usuario, restablecer contraseña admin/usuario)</li>
      
      </ul>

      {/* Botón de logout */}
      <button onClick={logout} style={{ marginTop: '20px', padding: '10px' }}>
        Cerrar sesión
      </button>
    </div>
  );
}

export default LandingAdmin;