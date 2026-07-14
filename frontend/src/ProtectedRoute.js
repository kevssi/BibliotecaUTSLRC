import React from 'react';
import { Navigate } from 'react-router-dom';

function ProtectedRoute({ children, tipoPermitido }) {
  const usuarioGuardado = localStorage.getItem('usuario');
  
  if (!usuarioGuardado) {
    return <Navigate to="/" replace />;
  }

  try {
    const usuario = JSON.parse(usuarioGuardado);
    
    if (usuario.tipo !== tipoPermitido) {
      return <Navigate to="/" replace />;
    }

    return children;
  } catch (error) {
    return <Navigate to="/" replace />;
  }
}

export default ProtectedRoute;
