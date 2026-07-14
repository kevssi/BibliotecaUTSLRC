import React from 'react';
import '../styles/Header.css';

const Header = ({ usuario, onLogout }) => {
  return (
    <header className="header">
      <div className="header-container">
        <div className="header-left">
          <img src="/logo-utslrc.png" alt="Logo UTSLRC" className="header-logo-img" />
          <h1 className="logo">Biblioteca UTSLRC</h1>
        </div>
        <div className="header-right">
          <div className="user-info">
            <span className="user-name">{usuario?.nombre}</span>
            <span className="user-type">
              {usuario?.tipo === 'admin' ? 'Admin' : 'Usuario'}
            </span>
          </div>
          <button className="logout-btn" onClick={onLogout}>
            Cerrar Sesión
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
