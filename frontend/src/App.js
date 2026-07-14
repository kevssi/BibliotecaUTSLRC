import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './Login';
import PaginaUsuario from './pages/PaginaUsuario';
import PaginaAdmin from './pages/PaginaAdmin';
import ProtectedRoute from './ProtectedRoute';
import './styles/Global.css';

function App() {
  return (
    <Router>
      <Routes>
        {/* Ruta pública: Login */}
        <Route path="/" element={<Login />} />

        {/* Ruta protegida para Admin */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute tipoPermitido="admin">
              <PaginaAdmin />
            </ProtectedRoute>
          }
        />

        {/* Ruta protegida para Usuario */}
        <Route
          path="/usuario"
          element={
            <ProtectedRoute tipoPermitido="usuario">
              <PaginaUsuario />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
