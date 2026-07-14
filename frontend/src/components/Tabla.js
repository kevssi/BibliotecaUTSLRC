import React from 'react';
import '../styles/Tabla.css';

const Tabla = ({ columnas, datos, acciones = [] }) => {
  const filas = Array.isArray(datos) ? datos : [];

  return (
    <div className="tabla-contenedor">
      <table className="tabla">
        <thead>
          <tr>
            {columnas.map((col, idx) => (
              <th key={idx}>{col.label}</th>
            ))}
            {acciones.length > 0 && <th>Acciones</th>}
          </tr>
        </thead>
        <tbody>
          {filas.length === 0 ? (
            <tr>
              <td colSpan={columnas.length + (acciones.length > 0 ? 1 : 0)} className="sin-datos">
                No hay datos para mostrar
              </td>
            </tr>
          ) : (
            filas.map((fila, idx) => {
              const accionesVisibles = acciones.filter((accion) => {
                if (typeof accion.mostrar === 'function') {
                  return Boolean(accion.mostrar(fila));
                }
                return true;
              });

              return (
                <tr key={idx}>
                  {columnas.map((col, cidx) => (
                    <td key={cidx} data-label={col.label}>
                      {col.render ? col.render(fila) : fila[col.key]}
                    </td>
                  ))}
                  {acciones.length > 0 && (
                    <td className="celda-acciones">
                      {accionesVisibles.map((accion, aidx) => (
                        <button
                          key={aidx}
                          className={`btn-accion btn-${accion.tipo}`}
                          onClick={() => accion.onClick(fila)}
                          title={accion.label}
                        >
                          {accion.icono} {accion.label}
                        </button>
                      ))}
                    </td>
                  )}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Tabla;
