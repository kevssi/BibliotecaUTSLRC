import React from 'react';
import '../styles/LibroCard.css';

const LibroCard = ({ libro, onAccion, tipoAccion = 'prestamo', acciones = [] }) => {
  const titulo = libro.nombreLibro || libro.titulo || 'Sin título';
  const anio = libro.fechaLanzamiento
    ? new Date(libro.fechaLanzamiento).getFullYear()
    : (libro.año_publicacion || '—');

  return (
    <div className="libro-card">
      <div className="libro-header">
        <h3 className="libro-titulo">{titulo}</h3>
        <span className="libro-año">{anio}</span>
      </div>
      
      <div className="libro-info">
        <p className="libro-autores">
          <strong>Autores:</strong> {libro.autores || 'No especificado'}
        </p>
        <p className="libro-generos">
          <strong>Géneros:</strong> {libro.generos || 'No especificado'}
        </p>
        <p className="libro-editorial">
          <strong>Editorial:</strong> {libro.editorial || 'No especificado'}
        </p>
        <p className="libro-isbn">
          <strong>ISBN:</strong> {libro.isbn}
        </p>
        <p className="libro-descripcion">
          <strong>Disponibles:</strong> {libro.ejemplaresDisponibles ?? 0}
        </p>
      </div>

      {onAccion && tipoAccion !== 'catalogo' && (
        <div className="libro-acciones">
          <button
            className={`btn btn-${tipoAccion}`}
            onClick={() => onAccion(libro)}
          >
            {tipoAccion === 'prestamo' ? '📖 Solicitar Préstamo' : '✓ Devolver'}
          </button>
        </div>
      )}
      {acciones.length > 0 && (
        <div className="libro-acciones libro-acciones-extra">
          {acciones.map((accion, index) => (
            <button
              key={`${accion.label}-${index}`}
              className={`btn btn-${accion.tipo || 'primary'}`}
              onClick={accion.onClick}
              type="button"
            >
              {accion.icono ? `${accion.icono} ` : ''}{accion.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default LibroCard;
