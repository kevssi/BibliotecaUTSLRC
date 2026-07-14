import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import NavegacionSidebar from '../components/NavegacionSidebar';
import LibroCard from '../components/LibroCard';
import Tabla from '../components/Tabla';
import '../styles/PaginasUsuario.css';

const PaginaUsuario = () => {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(null);
  const [seccionActiva, setSeccionActiva] = useState('inicio');
  const [libros, setLibros] = useState([]);
  const [prestamos, setPrestamos] = useState([]);
  const [multas, setMultas] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [misDatosForm, setMisDatosForm] = useState({
    direccion: '',
    telefono: '',
    correo: '',
    contrasenaActual: ''
  });
  const [misDatosContrasena, setMisDatosContrasena] = useState({
    actual: '',
    nueva: '',
    confirmar: ''
  });
  const [guardandoMisDatos, setGuardandoMisDatos] = useState(false);
  const [mensajeMisDatos, setMensajeMisDatos] = useState('');
  const [errorMisDatos, setErrorMisDatos] = useState('');

  const parsearFechaLocal = (valor) => {
    if (!valor) return null;
    if (valor instanceof Date) return Number.isNaN(valor.getTime()) ? null : valor;
    const texto = String(valor).trim();
    if (!texto) return null;

    const partes = texto.replace('T', ' ').split(' ');
    const fechaPartes = partes[0]?.split('-') || [];
    if (fechaPartes.length !== 3) return null;

    const anio = Number(fechaPartes[0]);
    const mes = Number(fechaPartes[1]);
    const dia = Number(fechaPartes[2]);
    if (!anio || !mes || !dia) return null;

    let hora = 0;
    let minuto = 0;
    let segundo = 0;
    if (partes[1]) {
      const sinZona = partes[1].replace('Z', '').split(/[+-]/)[0];
      const horaPartes = sinZona.split(':');
      hora = Number(horaPartes[0] || 0);
      minuto = Number(horaPartes[1] || 0);
      segundo = Number((horaPartes[2] || '0').split('.')[0] || 0);
    }

    const fecha = new Date(anio, mes - 1, dia, hora, minuto, segundo);
    return Number.isNaN(fecha.getTime()) ? null : fecha;
  };

  const formatearFecha = (valor) => {
    const fecha = parsearFechaLocal(valor);
    if (!fecha) return '—';
    return fecha.toLocaleDateString('es-MX', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const renderEstadoPrestamo = (estado) => {
    const estadoNormalizado = String(estado || '').toLowerCase();
    const clase = estadoNormalizado === 'activo' ? 'estado-chip activo' : 'estado-chip devuelto';
    const etiqueta = estadoNormalizado === 'activo' ? 'Activo' : 'Devuelto';
    return <span className={clase}>{etiqueta}</span>;
  };

  const renderAvisoVencimiento = (row) => {
    const estado = String(row.estado || '').toLowerCase();
    if (estado !== 'activo') return '—';

    const fechaVencimiento = parsearFechaLocal(row.fechaVencimiento || row.fecha_vencimiento);
    if (!fechaVencimiento) return <span className="aviso-chip aviso-neutro">Sin fecha</span>;

    const hoy = new Date();
    const fechaHoy = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
    const fechaLimite = new Date(
      fechaVencimiento.getFullYear(),
      fechaVencimiento.getMonth(),
      fechaVencimiento.getDate()
    );

    const diferenciaDias = Math.ceil((fechaLimite.getTime() - fechaHoy.getTime()) / (1000 * 60 * 60 * 24));

    if (diferenciaDias < 0) {
      return <span className="aviso-chip aviso-vencido">Vencido</span>;
    }

    if (diferenciaDias === 0) {
      return <span className="aviso-chip aviso-hoy">Vence hoy</span>;
    }

    if (diferenciaDias <= 3) {
      return <span className="aviso-chip aviso-proximo">Por vencer ({diferenciaDias} días)</span>;
    }

    return <span className="aviso-chip aviso-ok">En tiempo ({diferenciaDias} días)</span>;
  };

  useEffect(() => {
    const usuarioGuardado = localStorage.getItem('usuario');
    if (!usuarioGuardado) {
      navigate('/');
      return;
    }
    const usuarioLocal = JSON.parse(usuarioGuardado);
    setUsuario(usuarioLocal);
    cargarLibros();
    cargarPrestamos(usuarioLocal.id);
    cargarMultas(usuarioLocal.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate]);

  useEffect(() => {
    if (seccionActiva === 'inicio' && usuario?.id) {
      cargarPrestamos(usuario.id);
      cargarMultas(usuario.id);
    } else if (seccionActiva === 'misprestamos') {
      cargarPrestamos();
    } else if (seccionActiva === 'multas') {
      cargarMultas();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seccionActiva]);

  useEffect(() => {
    if (seccionActiva === 'mis-datos' && usuario?.id) {
      cargarMisDatos(usuario.id);
      setMensajeMisDatos('');
      setErrorMisDatos('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seccionActiva, usuario?.id]);

  const cargarMisDatos = async (idUsuario) => {
    try {
      const response = await fetch(`http://localhost:5000/api/auth/usuarios/${idUsuario}`);
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success || !data.usuario) {
        throw new Error(data.message || 'No se pudieron cargar tus datos');
      }

      setMisDatosForm((prev) => ({
        ...prev,
        direccion: String(data.usuario.direccion || ''),
        telefono: String(data.usuario.telefono || ''),
        correo: String(data.usuario.correo || ''),
        contrasenaActual: ''
      }));
    } catch (error) {
      console.error('Error al cargar mis datos:', error);
      setErrorMisDatos(error.message || 'No se pudieron cargar tus datos');
    }
  };

  const handleChangeMisDatos = (event) => {
    const { name, value } = event.target;
    setMisDatosForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleActualizarMisDatos = async (event) => {
    event.preventDefault();
    if (!usuario?.id) return;

    setGuardandoMisDatos(true);
    setMensajeMisDatos('');
    setErrorMisDatos('');

    try {
      const response = await fetch(`http://localhost:5000/api/auth/mis-datos/${usuario.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idUsuario: Number(usuario.id),
          contrasena: String(misDatosForm.contrasenaActual || '').trim(),
          direccion: String(misDatosForm.direccion || '').trim(),
          telefono: String(misDatosForm.telefono || '').trim(),
          correo: String(misDatosForm.correo || '').trim()
        })
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'No se pudieron actualizar tus datos');
      }

      const usuarioActualizado = {
        ...usuario,
        correo: String(misDatosForm.correo || '').trim()
      };
      setUsuario(usuarioActualizado);
      localStorage.setItem('usuario', JSON.stringify(usuarioActualizado));

      setMisDatosForm((prev) => ({ ...prev, contrasenaActual: '' }));
      setMensajeMisDatos('Tus datos se actualizaron correctamente');
    } catch (error) {
      console.error('Error al actualizar mis datos:', error);
      setErrorMisDatos(error.message || 'No se pudieron actualizar tus datos');
    } finally {
      setGuardandoMisDatos(false);
    }
  };

  const handleCambiarMiContrasena = async (event) => {
    event.preventDefault();
    if (!usuario?.id) return;

    setGuardandoMisDatos(true);
    setMensajeMisDatos('');
    setErrorMisDatos('');

    const contrasenaActual = String(misDatosContrasena.actual || '').trim();
    const contrasenaNueva = String(misDatosContrasena.nueva || '').trim();
    const contrasenaConfirmar = String(misDatosContrasena.confirmar || '').trim();

    if (!contrasenaActual || !contrasenaNueva || !contrasenaConfirmar) {
      setGuardandoMisDatos(false);
      setErrorMisDatos('Completa los 3 campos de contraseña');
      return;
    }

    if (contrasenaNueva !== contrasenaConfirmar) {
      setGuardandoMisDatos(false);
      setErrorMisDatos('Las contraseñas nuevas no coinciden');
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/api/auth/mis-datos/${usuario.id}/contrasena`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idUsuario: Number(usuario.id),
          contrasenaActual,
          contrasenaNueva
        })
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'No se pudo actualizar tu contraseña');
      }

      setMisDatosContrasena({ actual: '', nueva: '', confirmar: '' });
      setMensajeMisDatos('Tu contraseña se actualizó correctamente');
    } catch (error) {
      console.error('Error al cambiar mi contraseña:', error);
      setErrorMisDatos(error.message || 'No se pudo actualizar tu contraseña');
    } finally {
      setGuardandoMisDatos(false);
    }
  };

  const cargarLibros = async () => {
    setCargando(true);
    try {
      const response = await fetch('http://localhost:5000/api/libros');
      const data = await response.json();
      setLibros(data);
    } catch (error) {
      console.error('Error al cargar libros:', error);
    } finally {
      setCargando(false);
    }
  };

  const cargarPrestamos = async (idUsuarioParam) => {
    const idUsuario = idUsuarioParam || usuario?.id;
    if (!idUsuario) return;

    setCargando(true);
    try {
      const response = await fetch(
        `http://localhost:5000/api/prestamos/mis-prestamos/${idUsuario}`
      );
      const data = await response.json();
      setPrestamos(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error al cargar préstamos:', error);
      setPrestamos([]);
    } finally {
      setCargando(false);
    }
  };

  const cargarMultas = async (idUsuarioParam) => {
    const idUsuario = idUsuarioParam || usuario?.id;
    if (!idUsuario) return;

    setCargando(true);
    try {
      const response = await fetch(
        `http://localhost:5000/api/multas/mis-multas/${idUsuario}`
      );
      const data = await response.json();
      setMultas(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error al cargar multas:', error);
      setMultas([]);
    } finally {
      setCargando(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  const prestamosActivos = prestamos.filter((prestamo) => {
    const estadoNormalizado = String(prestamo.estado || '').toLowerCase();
    const fechaDevolucion = parsearFechaLocal(prestamo.fechaDevolucion || prestamo.fecha_devolucion);
    const fechaVencimiento = parsearFechaLocal(prestamo.fechaVencimiento || prestamo.fecha_vencimiento);

    if (fechaDevolucion) return false;
    if (estadoNormalizado && estadoNormalizado !== 'activo') return false;
    if (!fechaVencimiento) return estadoNormalizado === 'activo';

    const hoy = new Date();
    const fechaHoy = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
    const fechaLimite = new Date(
      fechaVencimiento.getFullYear(),
      fechaVencimiento.getMonth(),
      fechaVencimiento.getDate()
    );

    return fechaLimite.getTime() >= fechaHoy.getTime();
  }).length;

  if (!usuario) return <div>Cargando...</div>;

  return (
    <div className="pagina-usuario">
      <Header usuario={usuario} onLogout={handleLogout} />
      <div className="layout-con-sidebar">
        <NavegacionSidebar
          usuario={usuario}
          seccionActiva={seccionActiva}
          onSeleccionar={setSeccionActiva}
        />
        <div className="contenido-principal">
          {/* Sección Inicio */}
          {seccionActiva === 'inicio' && (
            <div className="seccion-inicio">
              <div className="bienvenida">
                <h2 className="titulo-seccion titulo-seccion--hero">Bienvenidos Roosters</h2>
                <p>Accede al catálogo de libros y gestiona tus préstamos</p>
              </div>
              <div className="tarjetas-info">
                <div className="tarjeta-info">
                  <span className="numero">{prestamosActivos}</span>
                  <span className="etiqueta">Préstamos Activos</span>
                </div>
                <div className="tarjeta-info">
                  <span className="numero">{multas.filter(m => String(m.estado || '').toLowerCase() === 'pendiente').length}</span>
                  <span className="etiqueta">Multas Pendientes</span>
                </div>
                <div className="tarjeta-info">
                  <span className="numero">{libros.length}</span>
                  <span className="etiqueta">Libros Disponibles</span>
                </div>
              </div>
            </div>
          )}

          {/* Sección Catálogo */}
          {seccionActiva === 'catalogo' && (
            <div className="seccion-catalogo">
              <h2 className="titulo-seccion">Catalogo de Libros en Biblioteca</h2>
              {cargando ? (
                <p>Cargando libros...</p>
              ) : (
                <div className="libros-grid">
                  {libros.map(libro => (
                    <LibroCard
                      key={libro.idLibro || libro.id_libro}
                      libro={libro}
                      tipoAccion="catalogo"
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Sección Mis Préstamos */}
          {seccionActiva === 'misprestamos' && (
            <div className="seccion-prestamos">
              <h2 className="titulo-seccion">Historial de Prestamos</h2>
              {cargando ? (
                <p>Cargando préstamos...</p>
              ) : (
                <Tabla
                  columnas={[
                    {
                      key: 'idPrestamo',
                      label: 'Folio',
                      render: (row) => row.idPrestamo || row.id_prestamo || '—'
                    },
                    {
                      key: 'nombreLibro',
                      label: 'Libro',
                      render: (row) => row.nombreLibro || row.titulo || '—'
                    },
                    {
                      key: 'fechaPrestamo',
                      label: 'Fecha de Préstamo',
                      render: (row) => formatearFecha(row.fechaPrestamo || row.fecha_prestamo),
                    },
                    {
                      key: 'fechaDevolucion',
                      label: 'Fecha de Devolución',
                      render: (row) => formatearFecha(row.fechaDevolucion || row.fecha_devolucion),
                    },
                    {
                      key: 'fechaVencimiento',
                      label: 'Vencimiento',
                      render: (row) => formatearFecha(row.fechaVencimiento || row.fecha_vencimiento),
                    },
                    {
                      key: 'estado',
                      label: 'Estatus',
                      render: (row) => renderEstadoPrestamo(row.estado),
                    },
                    {
                      key: 'avisoVencimiento',
                      label: 'Aviso',
                      render: (row) => renderAvisoVencimiento(row),
                    },
                  ]}
                  datos={prestamos}
                />
              )}
            </div>
          )}

          {/* Sección Multas */}
          {seccionActiva === 'mis-datos' && (
            <div className="seccion-usuarios">
              <h2 className="titulo-seccion">Mis datos</h2>

              <div className="form-prestamo-admin" style={{ maxWidth: '760px' }}>
                <h3>Datos registrados</h3>

                <div className="campo-prestamo">
                  <label>Dirección</label>
                  <input type="text" value={misDatosForm.direccion || '—'} readOnly disabled />
                </div>

                <div className="campo-prestamo">
                  <label>Teléfono</label>
                  <input type="text" value={misDatosForm.telefono || '—'} readOnly disabled />
                </div>

                <div className="campo-prestamo">
                  <label>Correo</label>
                  <input type="text" value={misDatosForm.correo || '—'} readOnly disabled />
                </div>
              </div>

              {mensajeMisDatos && <p className="mensaje-ok">{mensajeMisDatos}</p>}
              {errorMisDatos && <p className="mensaje-error">{errorMisDatos}</p>}
            </div>
          )}

          {/* Sección Multas */}
          {seccionActiva === 'multas' && (
            <div className="seccion-multas">
              <h2 className="titulo-seccion">Mis Multas</h2>
              {cargando ? (
                <p>Cargando multas...</p>
              ) : (
                <Tabla
                  columnas={[
                    {
                      key: 'nombreLibro',
                      label: 'Libro',
                      render: (row) => row.nombreLibro || '—'
                    },
                    {
                      key: 'monto',
                      label: 'Monto',
                      render: (row) => `$${Number(row.monto || 0).toFixed(2)}`
                    },
                    {
                      key: 'fechaGenerada',
                      label: 'Fecha',
                      render: (row) => formatearFecha(row.fechaGenerada || row.fecha_multa)
                    },
                    {
                      key: 'estado',
                      label: 'Estado',
                      render: (row) => (
                        <span className={`estado-${String(row.estado || '').toLowerCase()}`}>
                          {row.estado || '—'}
                        </span>
                      ),
                    },
                  ]}
                  datos={multas}
                />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PaginaUsuario;
