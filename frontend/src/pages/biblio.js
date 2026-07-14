import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import NavegacionSidebar from '../components/NavegacionSidebar';
import Tabla from '../components/Tabla';
import '../styles/PaginasAdmin.css';

const PaginaAdmin = () => {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(null);
  const [seccionActiva, setSeccionActiva] = useState('dashboard');
  const [prestamos, setPrestamos] = useState([]);
  const [multas, setMultas] = useState([]);
  const [usuariosAdeudos, setUsuariosAdeudos] = useState([]);
  const [usuariosPrestamo, setUsuariosPrestamo] = useState([]);
  const [acervosDisponibles, setAcervosDisponibles] = useState([]);
  const [tiposPrestamo, setTiposPrestamo] = useState([]);
  const [prestamoForm, setPrestamoForm] = useState({
    idUsuario: '',
    idAcervo: '',
    idTipoPrestamo: ''
  });
  const [busquedaUsuario, setBusquedaUsuario] = useState('');
  const [busquedaAcervo, setBusquedaAcervo] = useState('');
  const [mensajePrestamo, setMensajePrestamo] = useState('');
  const [errorPrestamo, setErrorPrestamo] = useState('');
  const [guardandoPrestamo, setGuardandoPrestamo] = useState(false);
  const [codigoDevolucion, setCodigoDevolucion] = useState('');
  const [devolviendoLibro, setDevolviendoLibro] = useState(false);
  const [mensajeDevolucion, setMensajeDevolucion] = useState('');
  const [errorDevolucion, setErrorDevolucion] = useState('');
  const [editoriales, setEditoriales] = useState([]);
  const [libroForm, setLibroForm] = useState({
    nombreLibro: '',
    idEditorial: '',
    fechaLanzamiento: '',
    isbn: '',
    autores: '',
    generos: ''
  });
  const [guardandoLibro, setGuardandoLibro] = useState(false);
  const [mensajeLibro, setMensajeLibro] = useState('');
  const [errorLibro, setErrorLibro] = useState('');
  const [cargando, setCargando] = useState(false);
  const [estadisticas, setEstadisticas] = useState({
    totalPrestamos: 0,
    prestamosActivos: 0,
    multasPendientes: 0,
    usuariosConAdeudo: 0,
  });
  const [paginaPrestamosActual, setPaginaPrestamosActual] = useState(1);
  const prestamosPorPagina = 10;

  const totalPaginasPrestamos = Math.max(1, Math.ceil(prestamos.length / prestamosPorPagina));
  const indiceInicialPrestamos = (paginaPrestamosActual - 1) * prestamosPorPagina;
  const prestamosPaginados = prestamos.slice(
    indiceInicialPrestamos,
    indiceInicialPrestamos + prestamosPorPagina
  );

  useEffect(() => {
    if (paginaPrestamosActual > totalPaginasPrestamos) {
      setPaginaPrestamosActual(totalPaginasPrestamos);
    }
  }, [paginaPrestamosActual, totalPaginasPrestamos]);

  useEffect(() => {
    if (seccionActiva === 'prestamos') {
      setPaginaPrestamosActual(1);
    }
  }, [seccionActiva]);

  useEffect(() => {
    if (seccionActiva === 'prestar') {
      cargarOpcionesPrestamo();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seccionActiva]);

  useEffect(() => {
    if (seccionActiva === 'prestamos') {
      cargarDashboard();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seccionActiva]);

  useEffect(() => {
    if (seccionActiva === 'libros') {
      cargarEditoriales();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seccionActiva]);

  const cargarOpcionesPrestamo = async () => {
    setCargando(true);
    setMensajePrestamo('');
    setErrorPrestamo('');

    try {
      const response = await fetch('http://localhost:5000/api/prestamos/opciones-prestamo');
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'No se pudo cargar la información de préstamos');
      }
      const data = await response.json();

      const usuarios = Array.isArray(data.usuarios) ? data.usuarios : [];
      const acervos = Array.isArray(data.acervosDisponibles) ? data.acervosDisponibles : [];
      const tipos = Array.isArray(data.tiposPrestamo) ? data.tiposPrestamo : [];

      setUsuariosPrestamo(usuarios);
      setAcervosDisponibles(acervos);
      setTiposPrestamo(tipos);

      setPrestamoForm((prev) => ({
        ...prev,
        idTipoPrestamo: prev.idTipoPrestamo || (tipos[0]?.id ? String(tipos[0].id) : '')
      }));
    } catch (error) {
      console.error('Error al cargar opciones de préstamo:', error);
      setUsuariosPrestamo([]);
      setAcervosDisponibles([]);
      setTiposPrestamo([]);
      setErrorPrestamo(error.message || 'No se pudieron cargar usuarios/libros para préstamo');
    } finally {
      setCargando(false);
    }
  };

  const normalizarTexto = (texto) => (
    String(texto || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()
  );

  const handleChangePrestamo = (event) => {
    const { name, value } = event.target;
    if (name === 'idTipoPrestamo') {
      setBusquedaAcervo('');
      setPrestamoForm((prev) => ({ ...prev, idTipoPrestamo: value, idAcervo: '' }));
      return;
    }
    setPrestamoForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleBusquedaUsuario = (event) => {
    const valor = event.target.value;
    setBusquedaUsuario(valor);

    const termino = normalizarTexto(valor);
    if (!termino) {
      setPrestamoForm((prev) => ({ ...prev, idUsuario: '' }));
      return;
    }

    const coincidenciasExactas = usuariosPrestamo.filter(
      (item) => {
        const idTexto = normalizarTexto(item.id);
        const matriculaTexto = normalizarTexto(item.matricula);
        return idTexto === termino || matriculaTexto === termino;
      }
    );

    const coincidenciasParciales = usuariosPrestamo.filter((item) => {
      const idTexto = normalizarTexto(item.id);
      const matriculaTexto = normalizarTexto(item.matricula);
      return idTexto.includes(termino) || matriculaTexto.includes(termino);
    });

    if (coincidenciasExactas.length === 1) {
      setPrestamoForm((prev) => ({ ...prev, idUsuario: String(coincidenciasExactas[0].id) }));
      return;
    }

    if (coincidenciasParciales.length === 1) {
      setPrestamoForm((prev) => ({ ...prev, idUsuario: String(coincidenciasParciales[0].id) }));
      return;
    }

    setPrestamoForm((prev) => ({ ...prev, idUsuario: '' }));
  };

  const usuariosFiltrados = usuariosPrestamo.filter((item) => {
    if (!busquedaUsuario.trim()) return true;
    const termino = normalizarTexto(busquedaUsuario);
    const idTexto = normalizarTexto(item.id);
    const matriculaTexto = normalizarTexto(item.matricula);
    return (
      idTexto.includes(termino)
      || matriculaTexto.includes(termino)
    );
  });

  const acervosFiltradosPorTipo = prestamoForm.idTipoPrestamo
    ? acervosDisponibles.filter(
      (item) => String(item.idTipoPrestamo) === String(prestamoForm.idTipoPrestamo)
    )
    : acervosDisponibles;

  const handleBusquedaAcervo = (event) => {
    const valor = String(event.target.value || '').replace(/[\r\n\t]+/g, '').trim();
    setBusquedaAcervo(valor);

    const termino = normalizarTexto(valor);
    if (!termino) {
      setPrestamoForm((prev) => ({ ...prev, idAcervo: '' }));
      return;
    }

    const coincidenciasExactas = acervosFiltradosPorTipo.filter((item) => (
      normalizarTexto(item.codigoAcervo) === termino
    ));

    const coincidenciasParciales = acervosFiltradosPorTipo.filter((item) => (
      normalizarTexto(item.codigoAcervo).includes(termino)
    ));

    if (coincidenciasExactas.length === 1) {
      setPrestamoForm((prev) => ({ ...prev, idAcervo: String(coincidenciasExactas[0].codigoAcervo) }));
      return;
    }

    if (coincidenciasParciales.length === 1) {
      setPrestamoForm((prev) => ({ ...prev, idAcervo: String(coincidenciasParciales[0].codigoAcervo) }));
      return;
    }

    setPrestamoForm((prev) => ({ ...prev, idAcervo: '' }));
  };

  const acervosFiltradosPorCodigo = acervosFiltradosPorTipo.filter((item) => {
    if (!busquedaAcervo.trim()) return true;
    const termino = normalizarTexto(busquedaAcervo);
    const codigoTexto = normalizarTexto(item.codigoAcervo);
    return codigoTexto.includes(termino);
  });

  const handleCrearPrestamo = async (event) => {
    event.preventDefault();
    setMensajePrestamo('');
    setErrorPrestamo('');

    if (!prestamoForm.idUsuario || !prestamoForm.idAcervo || !prestamoForm.idTipoPrestamo) {
      setErrorPrestamo('Selecciona usuario, ejemplar y tipo de préstamo');
      return;
    }

    setGuardandoPrestamo(true);
    try {
      const response = await fetch('http://localhost:5000/api/prestamos/crear-prestamo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idUsuario: Number(prestamoForm.idUsuario),
          codigoAcervo: prestamoForm.idAcervo,
          idAdmin: usuario?.id
        })
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'No fue posible registrar el préstamo');
      }

      setMensajePrestamo('Préstamo registrado correctamente');
      setPrestamoForm({ idUsuario: '', idAcervo: '', idTipoPrestamo: prestamoForm.idTipoPrestamo });
      setBusquedaUsuario('');
      setBusquedaAcervo('');
      await Promise.all([cargarOpcionesPrestamo(), cargarDashboard()]);
    } catch (error) {
      console.error('Error al crear préstamo:', error);
      setErrorPrestamo(error.message || 'Error al registrar préstamo');
    } finally {
      setGuardandoPrestamo(false);
    }
  };

  const cargarEditoriales = async () => {
    setMensajeLibro('');
    setErrorLibro('');

    try {
      const response = await fetch('http://localhost:5000/api/editoriales');
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'No se pudieron cargar las editoriales');
      }

      const data = await response.json();
      const listaEditoriales = Array.isArray(data) ? data : [];
      setEditoriales(listaEditoriales);

      setLibroForm((prev) => ({
        ...prev,
        idEditorial: prev.idEditorial || (listaEditoriales[0]?.idEditorial ? String(listaEditoriales[0].idEditorial) : '')
      }));
    } catch (error) {
      console.error('Error al cargar editoriales:', error);
      setEditoriales([]);
      setErrorLibro(error.message || 'No se pudieron cargar las editoriales');
    }
  };

  const handleChangeLibro = (event) => {
    const { name, value } = event.target;
    setLibroForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCrearLibro = async (event) => {
    event.preventDefault();
    setMensajeLibro('');
    setErrorLibro('');

    if (!libroForm.nombreLibro || !libroForm.idEditorial || !libroForm.fechaLanzamiento || !libroForm.isbn || !libroForm.autores || !libroForm.generos) {
      setErrorLibro('Completa todos los campos para registrar el libro');
      return;
    }

    setGuardandoLibro(true);
    try {
      const response = await fetch('http://localhost:5000/api/libros', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombreLibro: libroForm.nombreLibro.trim(),
          idEditorial: Number(libroForm.idEditorial),
          fechaLanzamiento: libroForm.fechaLanzamiento,
          isbn: libroForm.isbn.trim(),
          autores: libroForm.autores.trim(),
          generos: libroForm.generos.trim()
        })
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'No fue posible registrar el libro');
      }

      setMensajeLibro('Libro registrado correctamente');
      setLibroForm((prev) => ({
        ...prev,
        nombreLibro: '',
        fechaLanzamiento: '',
        isbn: '',
        autores: '',
        generos: ''
      }));
      await Promise.all([cargarEditoriales(), cargarDashboard()]);
    } catch (error) {
      console.error('Error al crear libro:', error);
      setErrorLibro(error.message || 'Error al registrar libro');
    } finally {
      setGuardandoLibro(false);
    }
  };

  const handleChangeCodigoDevolucion = (event) => {
    const valor = String(event.target.value || '').replace(/[\r\n\t]+/g, '').trim();
    setCodigoDevolucion(valor);
  };

  const handleDevolverLibro = async (event) => {
    event.preventDefault();
    setMensajeDevolucion('');
    setErrorDevolucion('');

    if (!codigoDevolucion) {
      setErrorDevolucion('Captura o escanea el código de acervo');
      return;
    }

    setDevolviendoLibro(true);
    try {
      const response = await fetch('http://localhost:5000/api/prestamos/devolver-libro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          codigoAcervo: codigoDevolucion
        })
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'No fue posible devolver el libro');
      }

      setMensajeDevolucion('Libro devuelto correctamente');
      setCodigoDevolucion('');
      await cargarDashboard();
    } catch (error) {
      console.error('Error al devolver libro:', error);
      setErrorDevolucion(error.message || 'Error al devolver libro');
    } finally {
      setDevolviendoLibro(false);
    }
  };

  useEffect(() => {
    const usuarioGuardado = localStorage.getItem('usuario');
    if (!usuarioGuardado) {
      navigate('/');
      return;
    }
    const userData = JSON.parse(usuarioGuardado);
    if (userData.tipo !== 'admin') {
      navigate('/usuario');
      return;
    }
    setUsuario(userData);
    cargarDashboard();
  }, [navigate]);

  const cargarDashboard = async () => {
    setCargando(true);
    try {
      const [prestamosRes, multasRes, adeudosRes] = await Promise.allSettled([
        fetch('http://localhost:5000/api/prestamos/todos-prestamos'),
        fetch('http://localhost:5000/api/multas/todas-multas'),
        fetch('http://localhost:5000/api/multas/usuarios-adeudos'),
      ]);

      const prestamosData = prestamosRes.status === 'fulfilled' && prestamosRes.value.ok
        ? await prestamosRes.value.json()
        : [];
      const multasData = multasRes.status === 'fulfilled' && multasRes.value.ok
        ? await multasRes.value.json()
        : [];
      const adeudosData = adeudosRes.status === 'fulfilled' && adeudosRes.value.ok
        ? await adeudosRes.value.json()
        : [];

      const listaPrestamos = Array.isArray(prestamosData) ? prestamosData : [];
      const listaMultas = Array.isArray(multasData) ? multasData : [];
      const listaAdeudos = Array.isArray(adeudosData) ? adeudosData : [];

      setPrestamos(listaPrestamos);
      setMultas(listaMultas);
      setUsuariosAdeudos(listaAdeudos);

      setEstadisticas({
        totalPrestamos: listaPrestamos.length,
        prestamosActivos: listaPrestamos.filter((p) => (
          String(p.estadoPrestamo || p.estado || '').toLowerCase() === 'activo'
        )).length,
        multasPendientes: listaMultas.filter(m => m.estado === 'pendiente').length,
        usuariosConAdeudo: listaAdeudos.length,
      });
    } catch (error) {
      console.error('Error al cargar dashboard:', error);
    } finally {
      setCargando(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  if (!usuario) return <div>Cargando...</div>;

  return (
    <div className="pagina-admin">
      <Header usuario={usuario} onLogout={handleLogout} />
      <div className="layout-con-sidebar">
        <NavegacionSidebar
          usuario={usuario}
          seccionActiva={seccionActiva}
          onSeleccionar={setSeccionActiva}
        />
        <div className="contenido-principal">
          {/* Dashboard */}
          {seccionActiva === 'dashboard' && (
            <div className="seccion-dashboard">
              <h2> Dashboard Administrativo</h2>
              {cargando ? (
                <p>Cargando datos...</p>
              ) : (
                <>
                  <div className="tarjetas-estadisticas">
                    <div className="tarjeta-estadistica">
                      <div className="icono">📚</div>
                      <div className="info">
                        <span className="numero">{estadisticas.totalPrestamos}</span>
                        <span className="etiqueta">Préstamos Total</span>
                      </div>
                    </div>
                    <div className="tarjeta-estadistica activa">
                      <div className="icono">📖</div>
                      <div className="info">
                        <span className="numero">{estadisticas.prestamosActivos}</span>
                        <span className="etiqueta">Préstamos Activos</span>
                      </div>
                    </div>
                    <div className="tarjeta-estadistica multa">
                      <div className="icono">⚠️</div>
                      <div className="info">
                        <span className="numero">{estadisticas.multasPendientes}</span>
                        <span className="etiqueta">Multas Pendientes</span>
                      </div>
                    </div>
                    <div className="tarjeta-estadistica alerta">
                      <div className="icono">👥</div>
                      <div className="info">
                        <span className="numero">{estadisticas.usuariosConAdeudo}</span>
                        <span className="etiqueta">Usuarios con Adeudo</span>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Prestar Libro */}
          {seccionActiva === 'prestar' && (
            <div className="seccion-prestar-libro">
              <h2>Prestar libro a usuario</h2>

              <form className="form-prestamo-admin" onSubmit={handleCrearPrestamo}>
                <div className="form-grid-prestamo">
                  <div className="campo-prestamo">
                    <label htmlFor="busquedaUsuario">Buscar usuario por ID o matrícula</label>
                    <input
                      id="busquedaUsuario"
                      list="usuarios-prestamo-sugerencias"
                      type="text"
                      placeholder="Escribe ID o matrícula"
                      value={busquedaUsuario}
                      onChange={handleBusquedaUsuario}
                      disabled={guardandoPrestamo}
                    />
                    <datalist id="usuarios-prestamo-sugerencias">
                      {usuariosFiltrados.slice(0, 30).map((item) => (
                        <option key={item.id} value={String(item.matricula || item.id)}>
                          {`ID ${item.id} - ${item.nombre}`}
                        </option>
                      ))}
                    </datalist>
                    {prestamoForm.idUsuario ? (
                      <small className="ayuda-prestamo">
                        Usuario seleccionado: {`ID ${usuariosPrestamo.find((u) => String(u.id) === prestamoForm.idUsuario)?.id} - ${usuariosPrestamo.find((u) => String(u.id) === prestamoForm.idUsuario)?.nombre}`}
                      </small>
                    ) : (
                      <small className="ayuda-prestamo">Escribe ID o matrícula exacta para seleccionar automáticamente</small>
                    )}
                    {busquedaUsuario && usuariosFiltrados.length > 0 && !prestamoForm.idUsuario && (
                      <small className="ayuda-prestamo">Hay {usuariosFiltrados.length} coincidencias, escribe ID/matrícula completa</small>
                    )}
                    {busquedaUsuario && usuariosFiltrados.length === 0 && (
                      <small className="ayuda-prestamo">No se encontraron usuarios con ese ID o matrícula</small>
                    )}
                  </div>

                  <div className="campo-prestamo">
                    <label htmlFor="busquedaAcervo">Buscar ejemplar por código de acervo</label>
                    <input
                      id="busquedaAcervo"
                      list="acervos-prestamo-sugerencias"
                      type="text"
                      placeholder="Escribe código de acervo (ej. LIB-0001)"
                      value={busquedaAcervo}
                      onChange={handleBusquedaAcervo}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') {
                          event.preventDefault();
                        }
                      }}
                      disabled={guardandoPrestamo}
                      required
                      autoComplete="off"
                    />
                    <datalist id="acervos-prestamo-sugerencias">
                      {acervosFiltradosPorCodigo.slice(0, 30).map((item) => (
                        <option key={item.idAcervo} value={String(item.codigoAcervo)}>
                          {item.tituloLibro}
                        </option>
                      ))}
                    </datalist>
                    {prestamoForm.idAcervo ? (
                      <small className="ayuda-prestamo">
                        Ejemplar seleccionado: {`${prestamoForm.idAcervo} - ${acervosFiltradosPorTipo.find((a) => String(a.codigoAcervo) === prestamoForm.idAcervo)?.tituloLibro || 'Sin título'}`}
                      </small>
                    ) : (
                      <small className="ayuda-prestamo"></small>
                    )}
                    {busquedaAcervo && acervosFiltradosPorCodigo.length > 0 && !prestamoForm.idAcervo && (
                      <small className="ayuda-prestamo">Hay {acervosFiltradosPorCodigo.length} coincidencias, escribe el código completo</small>
                    )}
                    {busquedaAcervo && acervosFiltradosPorCodigo.length === 0 && (
                      <small className="ayuda-prestamo">No se encontró un ejemplar con ese código</small>
                    )}
                    <small className="ayuda-prestamo">Scanee el código de barras del ejemplar</small>
                    {prestamoForm.idTipoPrestamo && acervosFiltradosPorTipo.length === 0 && (
                      <small className="ayuda-prestamo">No hay ejemplares disponibles para ese tipo de préstamo</small>
                    )}
                  </div>

                  <div className="campo-prestamo">
                    <label htmlFor="idTipoPrestamo">Tipo de préstamo</label>
                    <select
                      id="idTipoPrestamo"
                      name="idTipoPrestamo"
                      value={prestamoForm.idTipoPrestamo}
                      onChange={handleChangePrestamo}
                      required
                      disabled={guardandoPrestamo}
                    >
                      <option value="">Selecciona tipo</option>
                      {tiposPrestamo.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.nombre} ({item.dias} días)
                        </option>
                      ))}
                    </select>
                    {tiposPrestamo.length === 0 && (
                      <small className="ayuda-prestamo">No hay tipos de préstamo disponibles</small>
                    )}
                  </div>
                </div>

                <button className="btn btn-primary" type="submit" disabled={guardandoPrestamo}>
                  {guardandoPrestamo ? 'Registrando...' : 'Registrar préstamo'}
                </button>

                {mensajePrestamo && <p className="mensaje-ok">{mensajePrestamo}</p>}
                {errorPrestamo && <p className="mensaje-error">{errorPrestamo}</p>}
              </form>
            </div>
          )}

          {/* Devolver Libro */}
          {seccionActiva === 'devolver' && (
            <div className="seccion-devolver-libro">
              <h2>Devolver libro</h2>

              <form className="form-prestamo-admin" onSubmit={handleDevolverLibro}>
                <div className="form-grid-prestamo">
                  <div className="campo-prestamo">
                    <label htmlFor="codigoDevolucion">Código de acervo</label>
                    <input
                      id="codigoDevolucion"
                      type="text"
                      placeholder="Escanea o escribe el código (ej. LIB-0001)"
                      value={codigoDevolucion}
                      onChange={handleChangeCodigoDevolucion}
                      disabled={devolviendoLibro}
                      required
                      autoComplete="off"
                    />
                    <small className="ayuda-prestamo">Compatible con escáner y captura manual</small>
                  </div>
                </div>

                <button className="btn btn-primary" type="submit" disabled={devolviendoLibro}>
                  {devolviendoLibro ? 'Devolviendo...' : 'Registrar devolución'}
                </button>

                {mensajeDevolucion && <p className="mensaje-ok">{mensajeDevolucion}</p>}
                {errorDevolucion && <p className="mensaje-error">{errorDevolucion}</p>}
              </form>
            </div>
          )}

          {/* Gestionar Préstamos */}
          {seccionActiva === 'prestamos' && (
            <div className="seccion-prestamos">
              <h2>Todos los Préstamos</h2>
              {cargando ? (
                <p>Cargando...</p>
              ) : (
                <Tabla
                  columnas={[
                    {
                      key: 'usuario',
                      label: 'Usuario',
                      render: (row) => row.usuario || row.nombre_usuario || '—'
                    },
                    {
                      key: 'libro',
                      label: 'Libro',
                      render: (row) => row.libro || row.titulo || '—'
                    },
                    {
                      key: 'ejemplar',
                      label: 'Ejemplar',
                      render: (row) => row.ejemplar || row.codigoAcervo || '—'
                    },
                    {
                      key: 'fechaPrestamo',
                      label: 'Fecha Préstamo',
                      render: (row) => row.fechaPrestamo || row.fecha_prestamo || '—'
                    },
                    {
                      key: 'fechaVencimiento',
                      label: 'Vencimiento',
                      render: (row) => row.fechaVencimiento || row.fecha_vencimiento || row.fecha_devolucion || '—'
                    },
                    {
                      key: 'estadoPrestamo',
                      label: 'Estado',
                      render: (row) => row.estadoPrestamo || row.estado || '—'
                    },
                  ]}
                  datos={prestamosPaginados}
                />
              )}
              {!cargando && prestamos.length > prestamosPorPagina && (
                <div className="paginacion-prestamos">
                  {Array.from({ length: totalPaginasPrestamos }, (_, index) => index + 1).map((pagina) => (
                    <button
                      key={pagina}
                      type="button"
                      className={`btn-paginacion ${pagina === paginaPrestamosActual ? 'activo' : ''}`}
                      onClick={() => setPaginaPrestamosActual(pagina)}
                    >
                      {pagina}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Gestionar Multas */}
          {seccionActiva === 'multas' && (
            <div className="seccion-multas">
              <h2>⚠️ Gestión de Multas</h2>
              {cargando ? (
                <p>Cargando...</p>
              ) : (
                <Tabla
                  columnas={[
                    { key: 'nombre_usuario', label: 'Usuario' },
                    { key: 'descripcion', label: 'Descripción' },
                    { key: 'monto', label: 'Monto' },
                    { key: 'fecha_multa', label: 'Fecha' },
                    {
                      key: 'estado',
                      label: 'Estado',
                      render: (row) => (
                        <span className={`estado-${row.estado}`}>
                          {row.estado}
                        </span>
                      ),
                    },
                  ]}
                  datos={multas}
                />
              )}
            </div>
          )}

          {/* Usuarios con Adeudos */}
          {seccionActiva === 'usuarios' && (
            <div className="seccion-usuarios">
              <h2>👥 Usuarios con Adeudos</h2>
              {cargando ? (
                <p>Cargando...</p>
              ) : (
                <Tabla
                  columnas={[
                    { key: 'nombre', label: 'Nombre' },
                    { key: 'correo', label: 'Correo' },
                    { key: 'monto_total_adeudo', label: 'Monto Adeudado' },
                  ]}
                  datos={usuariosAdeudos}
                />
              )}
            </div>
          )}

          {/* Gestionar Libros */}
          {seccionActiva === 'libros' && (
            <div className="seccion-libros">
              <h2>📖 Agregar Nuevo Libro</h2>

              <form className="form-prestamo-admin" onSubmit={handleCrearLibro}>
                <div className="form-grid-prestamo">
                  <div className="campo-prestamo">
                    <label htmlFor="nombreLibro">Nombre del libro</label>
                    <input
                      id="nombreLibro"
                      name="nombreLibro"
                      type="text"
                      value={libroForm.nombreLibro}
                      onChange={handleChangeLibro}
                      maxLength={200}
                      required
                      disabled={guardandoLibro}
                    />
                  </div>

                  <div className="campo-prestamo">
                    <label htmlFor="idEditorial">Editorial</label>
                    <select
                      id="idEditorial"
                      name="idEditorial"
                      value={libroForm.idEditorial}
                      onChange={handleChangeLibro}
                      required
                      disabled={guardandoLibro}
                    >
                      <option value="">Selecciona editorial</option>
                      {editoriales.map((item) => (
                        <option key={item.idEditorial} value={item.idEditorial}>
                          {item.nombreEditorial}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="campo-prestamo">
                    <label htmlFor="fechaLanzamiento">Fecha de lanzamiento</label>
                    <input
                      id="fechaLanzamiento"
                      name="fechaLanzamiento"
                      type="date"
                      value={libroForm.fechaLanzamiento}
                      onChange={handleChangeLibro}
                      required
                      disabled={guardandoLibro}
                    />
                  </div>

                  <div className="campo-prestamo">
                    <label htmlFor="isbn">ISBN</label>
                    <input
                      id="isbn"
                      name="isbn"
                      type="text"
                      value={libroForm.isbn}
                      onChange={handleChangeLibro}
                      maxLength={20}
                      required
                      disabled={guardandoLibro}
                    />
                  </div>

                  <div className="campo-prestamo">
                    <label htmlFor="autores">Autores</label>
                    <input
                      id="autores"
                      name="autores"
                      type="text"
                      placeholder="Separados por coma"
                      value={libroForm.autores}
                      onChange={handleChangeLibro}
                      required
                      disabled={guardandoLibro}
                    />
                  </div>

                  <div className="campo-prestamo">
                    <label htmlFor="generos">Géneros</label>
                    <input
                      id="generos"
                      name="generos"
                      type="text"
                      placeholder="Separados por coma"
                      value={libroForm.generos}
                      onChange={handleChangeLibro}
                      required
                      disabled={guardandoLibro}
                    />
                  </div>
                </div>

                <button className="btn btn-primary" type="submit" disabled={guardandoLibro}>
                  {guardandoLibro ? 'Registrando...' : 'Registrar libro'}
                </button>

                {mensajeLibro && <p className="mensaje-ok">{mensajeLibro}</p>}
                {errorLibro && <p className="mensaje-error">{errorLibro}</p>}
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PaginaAdmin;
