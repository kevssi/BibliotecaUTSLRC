import React from 'react';
import { FiHome, FiSearch, FiBookOpen, FiList, FiAlertTriangle, FiGrid, FiUsers, FiEdit3, FiRotateCcw } from 'react-icons/fi';
import '../styles/NavegacionSidebar.css';

const NavegacionSidebar = ({ usuario, seccionActiva, onSeleccionar }) => {
  const opcionesUsuario = [
    { id: 'inicio', label: 'Inicio', icono: FiHome },
    { id: 'catalogo', label: 'Catalogo', icono: FiSearch },
    { id: 'misprestamos', label: 'Historial Préstamos', icono: FiList },
    { id: 'mis-datos', label: 'Mis datos', icono: FiUsers },
    { id: 'multas', label: 'Mis Multas', icono: FiAlertTriangle },
  ];

  const opcionesAdmin = [
    { id: 'dashboard', label: 'Dashboard', icono: FiGrid },
    { id: 'catalogo', label: 'Catalogo', icono: FiSearch },
    { id: 'autores-generos', label: 'Autores y Generos', icono: FiUsers },
    { id: 'editoriales', label: 'Editoriales', icono: FiBookOpen },
    { id: 'prestar', label: 'Prestar Libro', icono: FiEdit3 },
    { id: 'devolver', label: 'Devolver Libro', icono: FiRotateCcw },
    { id: 'libros', label: 'Gestionar Libros', icono: FiBookOpen },
    { id: 'ejemplares', label: 'Gestionar Ejemplares', icono: FiList },
    { id: 'prestamos', label: 'Todos los Préstamos', icono: FiList },
    { id: 'usuarios', label: 'Gestionar Usuarios', icono: FiUsers },
    { id: 'mis-datos-admin', label: 'Contraseñas', icono: FiUsers },
    { id: 'multas', label: 'Multas', icono: FiAlertTriangle },
  ];

  const opciones = usuario?.tipo === 'admin' ? opcionesAdmin : opcionesUsuario;

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2>Menú</h2>
      </div>
      <nav className="sidebar-nav">
        {opciones.map(opcion => (
          <button
            key={opcion.id}
            className={`nav-item ${seccionActiva === opcion.id ? 'activo' : ''}`}
            onClick={() => onSeleccionar(opcion.id)}
          >
            <span className="nav-icono"><opcion.icono /></span>
            <span className="nav-label">{opcion.label}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
};

export default NavegacionSidebar;
