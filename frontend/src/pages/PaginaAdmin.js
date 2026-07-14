import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import NavegacionSidebar from '../components/NavegacionSidebar';
import Tabla from '../components/Tabla';
import LibroCard from '../components/LibroCard';
import '../styles/PaginasAdmin.css';

const SECCIONES_ADMIN_VALIDAS = new Set([
  'dashboard',
  'prestar',
  'devolver',
  'prestamos',
  'multas',
  'usuarios',
  'mis-datos-admin',
  'libros',
  'ejemplares',
  'autores-generos',
  'catalogo',
  'editoriales'
]);

const CLAVE_SECCION_ADMIN = 'adminSeccionActiva';

const PaginaAdmin = () => {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(null);
  const [seccionActiva, setSeccionActiva] = useState(() => {
    const guardada = String(localStorage.getItem(CLAVE_SECCION_ADMIN) || '').trim();
    return SECCIONES_ADMIN_VALIDAS.has(guardada) ? guardada : 'dashboard';
  });
  const [prestamos, setPrestamos] = useState([]);
  const [multas, setMultas] = useState([]);
  const [usuariosAdeudos, setUsuariosAdeudos] = useState([]);
  const [usuariosPrestamo, setUsuariosPrestamo] = useState([]);
  const [acervosDisponibles, setAcervosDisponibles] = useState([]);
  const [prestamoForm, setPrestamoForm] = useState({
    idUsuario: '',
    idAcervo: ''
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
  const [autoresCatalogo, setAutoresCatalogo] = useState([]);
  const [generosCatalogo, setGenerosCatalogo] = useState([]);
  const [nuevoAutor, setNuevoAutor] = useState('');
  const [nuevoGenero, setNuevoGenero] = useState('');
  const [nuevaEditorial, setNuevaEditorial] = useState('');
  const [autorSeleccionadoId, setAutorSeleccionadoId] = useState('');
  const [generoSeleccionadoId, setGeneroSeleccionadoId] = useState('');
  const [editorialSeleccionadaId, setEditorialSeleccionadaId] = useState('');
  const [nuevoNombreAutor, setNuevoNombreAutor] = useState('');
  const [nuevoNombreGenero, setNuevoNombreGenero] = useState('');
  const [nuevoNombreEditorial, setNuevoNombreEditorial] = useState('');
  const [guardandoAutorGenero, setGuardandoAutorGenero] = useState(false);
  const [mensajeAutorGenero, setMensajeAutorGenero] = useState('');
  const [errorAutorGenero, setErrorAutorGenero] = useState('');
  const [panelMensajeActivo, setPanelMensajeActivo] = useState('');
  const [catalogoLibros, setCatalogoLibros] = useState([]);
  const [cargandoCatalogo, setCargandoCatalogo] = useState(false);
  const [busquedaCatalogo, setBusquedaCatalogo] = useState('');
  const [libroForm, setLibroForm] = useState({
    nombreLibro: '',
    idEditorial: '',
    fechaLanzamiento: '',
    isbn: '',
    autores: '',
    generos: ''
  });
  const [ejemplarForm, setEjemplarForm] = useState({
    libroBusqueda: '',
    idLibro: '',
    estado: 'Disponible',
    comentarios: ''
  });
  const [libroEjemplarSeleccionado, setLibroEjemplarSeleccionado] = useState(null);
  const [guardandoLibro, setGuardandoLibro] = useState(false);
  const [mensajeLibro, setMensajeLibro] = useState('');
  const [errorLibro, setErrorLibro] = useState('');
  const [guardandoEjemplar, setGuardandoEjemplar] = useState(false);
  const [mensajeEjemplar, setMensajeEjemplar] = useState('');
  const [errorEjemplar, setErrorEjemplar] = useState('');
  const [ejemplaresFisicos, setEjemplaresFisicos] = useState([]);
  const [cargandoEjemplaresFisicos, setCargandoEjemplaresFisicos] = useState(false);
  const [busquedaEjemplarAcervo, setBusquedaEjemplarAcervo] = useState('');
  const [cargandoDetalleEjemplar, setCargandoDetalleEjemplar] = useState(false);
  const [guardandoEdicionEjemplar, setGuardandoEdicionEjemplar] = useState(false);
  const [mensajeGestionEjemplar, setMensajeGestionEjemplar] = useState('');
  const [errorGestionEjemplar, setErrorGestionEjemplar] = useState('');
  const [codigoEjemplarOriginal, setCodigoEjemplarOriginal] = useState('');
  const [ejemplarEditarForm, setEjemplarEditarForm] = useState({
    codigoAcervo: '',
    idLibro: '',
    nombreLibro: '',
    estado: 'Disponible',
    comentarios: '',
    idTipoPrestamo: '1'
  });
  const [usuariosSistema, setUsuariosSistema] = useState([]);
  const [adminsSistema, setAdminsSistema] = useState([]);
  const [cargandoUsuariosSistema, setCargandoUsuariosSistema] = useState(false);
  const [tipoGestionBusqueda] = useState('usuario');
  const [usuarioGestionBusqueda, setUsuarioGestionBusqueda] = useState('');
  const [usuarioGestionSeleccionadoId, setUsuarioGestionSeleccionadoId] = useState('');
  const [usuarioGestionSeleccionadoTipo, setUsuarioGestionSeleccionadoTipo] = useState('usuario');
  const [usuarioGestionForm, setUsuarioGestionForm] = useState({
    nombreUsuario: '',
    direccion: '',
    telefono: '',
    correo: '',
    comentarios: ''
  });
  const [contrasenaNuevaUsuarioGestion, setContrasenaNuevaUsuarioGestion] = useState('');
  const [contrasenaConfirmarUsuarioGestion, setContrasenaConfirmarUsuarioGestion] = useState('');
  const [guardandoUsuarioGestion, setGuardandoUsuarioGestion] = useState(false);
  const [mensajeUsuarioGestion, setMensajeUsuarioGestion] = useState('');
  const [errorUsuarioGestion, setErrorUsuarioGestion] = useState('');
  const [adminRecuperacionId, setAdminRecuperacionId] = useState('');
  const [adminRecuperacionNombre, setAdminRecuperacionNombre] = useState('');
  const [adminRecuperacionContrasenaNueva, setAdminRecuperacionContrasenaNueva] = useState('');
  const [adminRecuperacionContrasenaConfirmar, setAdminRecuperacionContrasenaConfirmar] = useState('');
  const [guardandoRecuperacionAdmin, setGuardandoRecuperacionAdmin] = useState(false);
  const [mensajeRecuperacionAdmin, setMensajeRecuperacionAdmin] = useState('');
  const [errorRecuperacionAdmin, setErrorRecuperacionAdmin] = useState('');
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
    localStorage.setItem(CLAVE_SECCION_ADMIN, seccionActiva);
  }, [seccionActiva]);

  useEffect(() => {
    if (seccionActiva === 'prestar') {
      cargarOpcionesPrestamo();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seccionActiva]);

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

  useEffect(() => {
    if (seccionActiva === 'prestamos') {
      cargarDashboard();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seccionActiva]);

  useEffect(() => {
    if (seccionActiva === 'libros') {
      cargarEditoriales();
      cargarAutoresGeneros();
      cargarCatalogoLibros();
    }
    if (seccionActiva === 'autores-generos') {
      cargarAutoresGeneros();
      setMensajeAutorGenero('');
      setErrorAutorGenero('');
      setPanelMensajeActivo('');
    }
    if (seccionActiva === 'catalogo') {
      Promise.all([cargarCatalogoLibros(), cargarEditoriales({ limpiarMensajes: false }), cargarAutoresGeneros()]);
    }
    if (seccionActiva === 'editoriales') {
      cargarEditoriales({ limpiarMensajes: false });
      setMensajeAutorGenero('');
      setErrorAutorGenero('');
      setPanelMensajeActivo('');
    }
    if (seccionActiva === 'ejemplares') {
      Promise.all([cargarCatalogoLibros(), cargarEjemplaresFisicos()]);
      setMensajeGestionEjemplar('');
      setErrorGestionEjemplar('');
    }
    if (seccionActiva === 'usuarios') {
      cargarUsuariosGestion();
      setMensajeUsuarioGestion('');
      setErrorUsuarioGestion('');
    }
    if (seccionActiva === 'mis-datos-admin') {
      setMensajeRecuperacionAdmin('');
      setErrorRecuperacionAdmin('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seccionActiva]);

  const cargarUsuariosGestion = async () => {
    setCargandoUsuariosSistema(true);
    try {
      const [usuariosResponse, adminsResponse] = await Promise.all([
        fetch('http://localhost:5000/api/auth/usuarios'),
        fetch('http://localhost:5000/api/auth/admins')
      ]);

      const usuariosData = await usuariosResponse.json().catch(() => ({}));
      const adminsData = await adminsResponse.json().catch(() => ({}));

      if (!usuariosResponse.ok || !usuariosData.success) {
        throw new Error(usuariosData.message || 'No se pudo cargar la lista de usuarios');
      }

      if (!adminsResponse.ok || !adminsData.success) {
        throw new Error(adminsData.message || 'No se pudo cargar la lista de administradores');
      }

      const listaUsuarios = Array.isArray(usuariosData.usuarios) ? usuariosData.usuarios : [];
      const listaAdmins = Array.isArray(adminsData.admins) ? adminsData.admins : [];

      setUsuariosSistema(listaUsuarios);
      setAdminsSistema(listaAdmins);
    } catch (error) {
      console.error('Error al cargar usuarios/admins para gestión:', error);
      setUsuariosSistema([]);
      setAdminsSistema([]);
      setErrorUsuarioGestion(error.message || 'No se pudo cargar la lista de usuarios o administradores');
    } finally {
      setCargandoUsuariosSistema(false);
    }
  };

  const seleccionarUsuarioGestion = async (idUsuario, tipo = 'usuario') => {
    const id = Number(idUsuario);
    if (Number.isNaN(id) || id <= 0) return;
    const tipoNormalizado = tipo === 'admin' ? 'admin' : 'usuario';

    setMensajeUsuarioGestion('');
    setErrorUsuarioGestion('');

    try {
      const endpoint = tipoNormalizado === 'admin'
        ? `http://localhost:5000/api/auth/admins/${id}`
        : `http://localhost:5000/api/auth/usuarios/${id}`;

      const response = await fetch(endpoint);
      const data = await response.json().catch(() => ({}));

      const entidad = tipoNormalizado === 'admin' ? data.admin : data.usuario;
      if (!response.ok || !data.success || !entidad) {
        throw new Error(data.message || `No se pudo cargar el ${tipoNormalizado}`);
      }

      setUsuarioGestionSeleccionadoId(String(tipoNormalizado === 'admin' ? entidad.idAdmin : entidad.idUsuario));
      setUsuarioGestionSeleccionadoTipo(tipoNormalizado);
      setUsuarioGestionForm({
        nombreUsuario: String(entidad.nombreUsuario || entidad.nombreAdmin || ''),
        direccion: String(entidad.direccion || ''),
        telefono: String(entidad.telefono || ''),
        correo: String(entidad.correo || ''),
        comentarios: String(entidad.comentarios || '')
      });
      setContrasenaNuevaUsuarioGestion('');
      setContrasenaConfirmarUsuarioGestion('');
    } catch (error) {
      console.error('Error al seleccionar registro para gestión:', error);
      setErrorUsuarioGestion(error.message || 'No se pudo cargar el registro seleccionado');
    }
  };

  const handleBuscarUsuarioGestion = async (event) => {
    event.preventDefault();

    const terminoCrudo = String(usuarioGestionBusqueda || '').trim();
    if (!terminoCrudo) {
      setErrorUsuarioGestion('Captura un ID para buscar');
      return;
    }

    setMensajeUsuarioGestion('');
    setErrorUsuarioGestion('');

    const idBuscado = Number(terminoCrudo);
    if (Number.isNaN(idBuscado) || idBuscado <= 0) {
      setErrorUsuarioGestion('Captura un ID válido');
      return;
    }

    await seleccionarUsuarioGestion(idBuscado, 'usuario');
  };

  const handleChangeUsuarioGestion = (event) => {
    const { name, value } = event.target;
    setUsuarioGestionForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleGuardarDatosUsuarioGestion = async (event) => {
    event.preventDefault();

    const idUsuario = Number(usuarioGestionSeleccionadoId);
    if (Number.isNaN(idUsuario) || idUsuario <= 0) {
      setErrorUsuarioGestion('Selecciona un usuario');
      return;
    }

    if (usuarioGestionSeleccionadoTipo === 'admin') {
      setErrorUsuarioGestion('La actualización de datos para administradores no está habilitada en este formulario');
      return;
    }

    setGuardandoUsuarioGestion(true);
    setMensajeUsuarioGestion('');
    setErrorUsuarioGestion('');

    try {
      const response = await fetch(`http://localhost:5000/api/auth/usuarios/${idUsuario}/datos`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombreUsuario: String(usuarioGestionForm.nombreUsuario || '').trim(),
          direccion: String(usuarioGestionForm.direccion || '').trim(),
          telefono: String(usuarioGestionForm.telefono || '').trim(),
          correo: String(usuarioGestionForm.correo || '').trim(),
          comentarios: String(usuarioGestionForm.comentarios || '').trim()
        })
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'No se pudieron actualizar los datos del usuario');
      }

      setMensajeUsuarioGestion('Datos del usuario actualizados correctamente');
      await cargarUsuariosGestion();
    } catch (error) {
      console.error('Error al guardar datos del usuario:', error);
      setErrorUsuarioGestion(error.message || 'No se pudieron actualizar los datos del usuario');
    } finally {
      setGuardandoUsuarioGestion(false);
    }
  };

  const handleCambiarContrasenaUsuarioGestion = async (event) => {
    event.preventDefault();

    const idUsuario = Number(usuarioGestionSeleccionadoId);
    const contrasenaNueva = String(contrasenaNuevaUsuarioGestion || '').trim();
    const contrasenaConfirmar = String(contrasenaConfirmarUsuarioGestion || '').trim();

    if (Number.isNaN(idUsuario) || idUsuario <= 0) {
      setErrorUsuarioGestion('Selecciona un usuario');
      return;
    }

    if (!contrasenaNueva) {
      setErrorUsuarioGestion('Captura una contraseña nueva');
      return;
    }

    if (!contrasenaConfirmar) {
      setErrorUsuarioGestion('Confirma la contraseña nueva');
      return;
    }

    if (contrasenaNueva !== contrasenaConfirmar) {
      setErrorUsuarioGestion('Las contraseñas no coinciden');
      return;
    }

    setGuardandoUsuarioGestion(true);
    setMensajeUsuarioGestion('');
    setErrorUsuarioGestion('');

    try {
      const endpoint = `http://localhost:5000/api/auth/usuarios/${idUsuario}/contrasena`;

      const response = await fetch(endpoint, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contrasenaNueva })
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'No se pudo cambiar la contraseña del usuario');
      }

      setContrasenaNuevaUsuarioGestion('');
      setContrasenaConfirmarUsuarioGestion('');
      setMensajeUsuarioGestion('Contraseña del usuario actualizada correctamente');
    } catch (error) {
      console.error('Error al cambiar contraseña en gestión:', error);
      setErrorUsuarioGestion(error.message || 'No se pudo cambiar la contraseña');
    } finally {
      setGuardandoUsuarioGestion(false);
    }
  };

  const handleBuscarAdminRecuperacion = async (event) => {
    event.preventDefault();

    const idAdmin = Number(String(adminRecuperacionId || '').trim());
    if (Number.isNaN(idAdmin) || idAdmin <= 0) {
      setErrorRecuperacionAdmin('Captura un ID de administrador válido');
      return;
    }

    setMensajeRecuperacionAdmin('');
    setErrorRecuperacionAdmin('');

    try {
      const response = await fetch(`http://localhost:5000/api/auth/admins/${idAdmin}`);
      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.success || !data.admin) {
        throw new Error(data.message || 'Administrador no encontrado');
      }

      setAdminRecuperacionId(String(data.admin.idAdmin));
      setAdminRecuperacionNombre(String(data.admin.nombreAdmin || ''));
      setAdminRecuperacionContrasenaNueva('');
      setAdminRecuperacionContrasenaConfirmar('');
      setMensajeRecuperacionAdmin('Administrador encontrado. Ya puedes restablecer su contraseña.');
    } catch (error) {
      console.error('Error al buscar admin por ID para recuperación:', error);
      setAdminRecuperacionNombre('');
      setErrorRecuperacionAdmin(error.message || 'No se pudo buscar al administrador');
    }
  };

  const handleCambiarContrasenaAdminRecuperacion = async (event) => {
    event.preventDefault();

    const idAdmin = Number(String(adminRecuperacionId || '').trim());
    const contrasenaNueva = String(adminRecuperacionContrasenaNueva || '').trim();
    const contrasenaConfirmar = String(adminRecuperacionContrasenaConfirmar || '').trim();

    if (Number.isNaN(idAdmin) || idAdmin <= 0) {
      setErrorRecuperacionAdmin('Primero busca un administrador por ID');
      return;
    }

    if (!contrasenaNueva || !contrasenaConfirmar) {
      setErrorRecuperacionAdmin('Captura y confirma la nueva contraseña');
      return;
    }

    if (contrasenaNueva !== contrasenaConfirmar) {
      setErrorRecuperacionAdmin('Las contraseñas no coinciden');
      return;
    }

    setGuardandoRecuperacionAdmin(true);
    setMensajeRecuperacionAdmin('');
    setErrorRecuperacionAdmin('');

    try {
      const response = await fetch(`http://localhost:5000/api/auth/admins/${idAdmin}/contrasena`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contrasenaNueva })
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'No se pudo cambiar la contraseña del administrador');
      }

      setAdminRecuperacionContrasenaNueva('');
      setAdminRecuperacionContrasenaConfirmar('');
      setMensajeRecuperacionAdmin('Contraseña del administrador actualizada correctamente');
    } catch (error) {
      console.error('Error al cambiar contraseña de admin por recuperación:', error);
      setErrorRecuperacionAdmin(error.message || 'No se pudo cambiar la contraseña del administrador');
    } finally {
      setGuardandoRecuperacionAdmin(false);
    }
  };

  const cargarCatalogoLibros = async () => {
    setCargandoCatalogo(true);
    try {
      const response = await fetch('http://localhost:5000/api/libros');
      const data = await response.json();
      setCatalogoLibros(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error al cargar catalogo:', error);
      setCatalogoLibros([]);
    } finally {
      setCargandoCatalogo(false);
    }
  };

  const cargarOpcionesPrestamo = async (opciones = {}) => {
    const { limpiarMensajes = true } = opciones;
    setCargando(true);
    if (limpiarMensajes) {
      setMensajePrestamo('');
      setErrorPrestamo('');
    }

    try {
      const response = await fetch('http://localhost:5000/api/prestamos/opciones-prestamo');
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'No se pudo cargar la información de préstamos');
      }
      const data = await response.json();

      const usuarios = Array.isArray(data.usuarios) ? data.usuarios : [];
      const acervos = Array.isArray(data.acervosDisponibles) ? data.acervosDisponibles : [];
      setUsuariosPrestamo(usuarios);
      setAcervosDisponibles(acervos);
    } catch (error) {
      console.error('Error al cargar opciones de préstamo:', error);
      setUsuariosPrestamo([]);
      setAcervosDisponibles([]);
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

  const registrosGestion = [
    ...usuariosSistema.map((item) => ({
      id: item.idUsuario,
      tipo: 'usuario',
      nombre: item.nombreUsuario || '',
      correo: item.correo || ''
    })),
    ...adminsSistema.map((item) => ({
      id: item.idAdmin,
      tipo: 'admin',
      nombre: item.nombreAdmin || '',
      correo: item.correo || ''
    }))
  ];

  const terminoGestion = normalizarTexto(usuarioGestionBusqueda);
  const registrosGestionFiltrados = registrosGestion.filter((item) => {
    if (tipoGestionBusqueda && item.tipo !== tipoGestionBusqueda) return false;
    if (!terminoGestion) return true;
    return (
      normalizarTexto(item.id).includes(terminoGestion)
      || normalizarTexto(item.nombre).includes(terminoGestion)
      || normalizarTexto(item.correo).includes(terminoGestion)
    );
  });

  const ordenarCatalogo = (lista, termino) => {
    if (!termino) return lista;

    return lista
      .map((libro, index) => {
        const titulo = normalizarTexto(libro.nombreLibro || '');
        const autores = normalizarTexto(libro.autores || '');
        const generos = normalizarTexto(libro.generos || '');
        const editorial = normalizarTexto(libro.editorial || '');
        const isbn = normalizarTexto(libro.isbn || '');

        let score = 0;
        if (titulo === termino) score += 5;
        if (titulo.startsWith(termino)) score += 3;
        if (titulo.includes(termino)) score += 2;
        if (autores.includes(termino)) score += 1;
        if (generos.includes(termino)) score += 1;
        if (editorial.includes(termino)) score += 1;
        if (isbn.includes(termino)) score += 1;

        return { libro, score, index };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => (
        b.score - a.score
        || a.index - b.index
      ))
      .map((item) => item.libro);
  };

  const librosCoincidentesEjemplar = (() => {
    const termino = normalizarTexto(ejemplarForm.libroBusqueda || '');
    if (!termino) return [];

    const idsPorCodigo = new Set(
      ejemplaresFisicos
        .filter((ejemplar) => normalizarTexto(ejemplar.codigoAcervo || '').includes(termino))
        .map((ejemplar) => String(ejemplar.idLibro || '').trim())
        .filter(Boolean)
    );

    return catalogoLibros
      .filter((libro) => {
        const idLibroTexto = normalizarTexto(libro.idLibro);
        const nombreLibro = normalizarTexto(libro.nombreLibro || '');
        const isbn = normalizarTexto(libro.isbn || '');
        return (
          idLibroTexto.includes(termino)
          || nombreLibro.includes(termino)
          || isbn.includes(termino)
          || idsPorCodigo.has(String(libro.idLibro || '').trim())
        );
      })
      .slice(0, 12);
  })();

  const normalizarEjemplarFisico = (item = {}) => {
    const codigo = String(
      item.codigoAcervo
      ?? item.idAcervo
      ?? item.CodigoAcervo
      ?? item.IDAcervo
      ?? ''
    ).trim();

    return {
      codigoAcervo: codigo,
      idLibro: String(item.idLibro ?? item.IDLibro ?? '').trim(),
      nombreLibro: String(item.nombreLibro ?? item.tituloLibro ?? item.NombreLibro ?? item.TituloLibro ?? '').trim(),
      estado: String(item.estado ?? item.Estado ?? 'Disponible').trim() || 'Disponible',
      comentarios: String(item.comentarios ?? item.Comentarios ?? '').trim(),
      idTipoPrestamo: String(item.idTipoPrestamo ?? item.IDTipoPrestamo ?? 1).trim() || '1',
      tipoPrestamo: String(item.tipoPrestamo ?? item.nombrePrestamo ?? item.TipoPrestamo ?? '').trim(),
      diasDuracion: String(item.diasDuracion ?? item.DiasDuracion ?? '').trim()
    };
  };

  const obtenerEtiquetaTipoPrestamo = (item = {}) => {
    const dias = Number(item.diasDuracion);
    if (!Number.isNaN(dias) && dias > 0) {
      return `${dias} días`;
    }

    const tipo = String(item.tipoPrestamo || '').trim();
    if (tipo) {
      return tipo;
    }

    const id = String(item.idTipoPrestamo || '').trim();
    if (id === '1') return '3 días';
    if (id === '2') return '7 días';
    if (id === '3') return '14 días';
    return id || '—';
  };

  const cargarEjemplarEnFormulario = (ejemplar) => {
    const item = normalizarEjemplarFisico(ejemplar);
    if (!item.codigoAcervo) {
      setErrorGestionEjemplar('No se encontró un código válido para ese ejemplar');
      return;
    }

    setCodigoEjemplarOriginal(item.codigoAcervo);
    setBusquedaEjemplarAcervo(item.codigoAcervo);
    setEjemplarEditarForm({
      codigoAcervo: item.codigoAcervo,
      idLibro: item.idLibro,
      nombreLibro: item.nombreLibro,
      estado: item.estado,
      comentarios: item.comentarios,
      idTipoPrestamo: item.idTipoPrestamo
    });
    setMensajeGestionEjemplar('');
    setErrorGestionEjemplar('');
  };

  const buscarEjemplarFisico = async (codigo) => {
    const codigoLimpio = String(codigo || '').trim();
    if (!codigoLimpio) {
      throw new Error('Captura un idAcervo para buscar');
    }

    const response = await fetch(`http://localhost:5000/api/ejemplares/${encodeURIComponent(codigoLimpio)}`);
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.success || !data.ejemplar) {
      throw new Error(data.message || 'No se encontró el ejemplar');
    }

    return normalizarEjemplarFisico(data.ejemplar);
  };

  const cargarDetalleEjemplarPorCodigo = async (codigo) => {
    setCargandoDetalleEjemplar(true);
    setMensajeGestionEjemplar('');
    setErrorGestionEjemplar('');
    try {
      const ejemplar = await buscarEjemplarFisico(codigo);
      cargarEjemplarEnFormulario(ejemplar);
    } catch (error) {
      console.error('Error al consultar ejemplar:', error);
      setErrorGestionEjemplar(error.message || 'No se pudo cargar el ejemplar');
    } finally {
      setCargandoDetalleEjemplar(false);
    }
  };

  const handleBuscarEjemplarGestion = async (event) => {
    if (event?.preventDefault) {
      event.preventDefault();
    }
    await cargarDetalleEjemplarPorCodigo(busquedaEjemplarAcervo);
  };

  const cargarEjemplaresFisicos = async () => {
    setCargandoEjemplaresFisicos(true);
    try {
      const response = await fetch('http://localhost:5000/api/ejemplares');
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'No se pudo cargar la lista de ejemplares');
      }

      const lista = Array.isArray(data.ejemplares)
        ? data.ejemplares.map((item) => normalizarEjemplarFisico(item)).filter((item) => item.codigoAcervo)
        : [];

      setEjemplaresFisicos(lista);
      return lista;
    } catch (error) {
      console.error('Error al listar ejemplares:', error);
      setEjemplaresFisicos([]);
      setErrorGestionEjemplar(error.message || 'No se pudo listar ejemplares');
      return [];
    } finally {
      setCargandoEjemplaresFisicos(false);
    }
  };

  const handleChangeEjemplarEditar = (event) => {
    const { name, value } = event.target;
    setEjemplarEditarForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleModificarEjemplarFisico = async (event) => {
    event.preventDefault();
    setMensajeGestionEjemplar('');
    setErrorGestionEjemplar('');

    const codigoObjetivo = String(codigoEjemplarOriginal || ejemplarEditarForm.codigoAcervo || '').trim();
    const codigoNuevo = String(ejemplarEditarForm.codigoAcervo || '').trim();
    const estado = String(ejemplarEditarForm.estado || '').trim();
    const comentarios = String(ejemplarEditarForm.comentarios || '').trim();
    const idTipoPrestamo = String(ejemplarEditarForm.idTipoPrestamo || '').trim();

    if (!codigoObjetivo || !codigoNuevo || !estado || !idTipoPrestamo) {
      setErrorGestionEjemplar('Completa todos los campos antes de guardar');
      return;
    }

    setGuardandoEdicionEjemplar(true);
    try {
      const response = await fetch(`http://localhost:5000/api/ejemplares/${encodeURIComponent(codigoObjetivo)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          codigoAcervo: codigoNuevo,
          estado,
          comentarios,
          idTipoPrestamo: Number(idTipoPrestamo)
        })
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'No se pudo actualizar el ejemplar');
      }

      await cargarEjemplaresFisicos();
      await cargarDetalleEjemplarPorCodigo(codigoNuevo);
      setMensajeGestionEjemplar('Ejemplar actualizado correctamente');
    } catch (error) {
      console.error('Error al modificar ejemplar físico:', error);
      setErrorGestionEjemplar(error.message || 'No se pudo actualizar el ejemplar');
    } finally {
      setGuardandoEdicionEjemplar(false);
    }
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

  const acervosFiltradosPorTipo = acervosDisponibles;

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
      const acervo = coincidenciasExactas[0];
      setPrestamoForm((prev) => ({
        ...prev,
        idAcervo: String(acervo.codigoAcervo)
      }));
      return;
    }

    if (coincidenciasParciales.length === 1) {
      const acervo = coincidenciasParciales[0];
      setPrestamoForm((prev) => ({
        ...prev,
        idAcervo: String(acervo.codigoAcervo)
      }));
      return;
    }

    setPrestamoForm((prev) => ({ ...prev, idAcervo: '' }));
  };

  const ejemplaresFiltradosGestion = ejemplaresFisicos.filter((item) => {
    const termino = normalizarTexto(busquedaEjemplarAcervo || '');
    if (!termino) return true;

    return (
      normalizarTexto(item.codigoAcervo).includes(termino)
      || normalizarTexto(item.nombreLibro).includes(termino)
      || normalizarTexto(item.estado).includes(termino)
      || normalizarTexto(item.comentarios).includes(termino)
    );
  });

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

    if (!prestamoForm.idUsuario || !prestamoForm.idAcervo) {
      setErrorPrestamo('Faltan datos: selecciona usuario y ejemplar antes de registrar.');
      return;
    }

    setGuardandoPrestamo(true);
    try {
      const usuarioSeleccionado = usuariosPrestamo.find(
        (item) => String(item.id) === String(prestamoForm.idUsuario)
      );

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

      const nombreUsuario = usuarioSeleccionado?.nombre || `ID ${prestamoForm.idUsuario}`;
      const codigoRegistrado = prestamoForm.idAcervo;

      setMensajePrestamo(
        `Préstamo registrado correctamente para ${nombreUsuario} con ejemplar ${codigoRegistrado}. Se limpiaron los campos para capturar el siguiente préstamo.`
      );
      setPrestamoForm({ idUsuario: '', idAcervo: '' });
      setBusquedaUsuario('');
      setBusquedaAcervo('');
      await Promise.all([cargarOpcionesPrestamo({ limpiarMensajes: false }), cargarDashboard()]);
    } catch (error) {
      console.error('Error al crear préstamo:', error);
      setErrorPrestamo(`${error.message || 'Error al registrar préstamo'}. No se borraron los datos capturados.`);
    } finally {
      setGuardandoPrestamo(false);
    }
  };

  const cargarEditoriales = async (opciones = {}) => {
    const { limpiarMensajes = true } = opciones;
    if (limpiarMensajes) {
      setMensajeLibro('');
      setErrorLibro('');
    }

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

  const cargarAutoresGeneros = async () => {
    try {
      const [responseAutores, responseGeneros] = await Promise.all([
        fetch('http://localhost:5000/api/autores'),
        fetch('http://localhost:5000/api/generos')
      ]);

      if (!responseAutores.ok || !responseGeneros.ok) {
        throw new Error('No se pudieron cargar autores y géneros');
      }

      const [dataAutores, dataGeneros] = await Promise.all([
        responseAutores.json(),
        responseGeneros.json()
      ]);

      setAutoresCatalogo(Array.isArray(dataAutores) ? dataAutores : []);
      setGenerosCatalogo(Array.isArray(dataGeneros) ? dataGeneros : []);
    } catch (error) {
      console.error('Error al cargar autores/generos:', error);
      setAutoresCatalogo([]);
      setGenerosCatalogo([]);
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
      await Promise.all([cargarEditoriales({ limpiarMensajes: false }), cargarDashboard()]);
    } catch (error) {
      console.error('Error al crear libro:', error);
      setErrorLibro(error.message || 'Error al registrar libro');
    } finally {
      setGuardandoLibro(false);
    }
  };

  const handleChangeEjemplar = (event) => {
    const { name, value } = event.target;

    if (name === 'libroBusqueda') {
      const texto = String(value || '');
      const termino = normalizarTexto(texto);

      const idDesdeCodigo = (() => {
        const matchEjemplar = ejemplaresFisicos.find(
          (ejemplar) => normalizarTexto(ejemplar.codigoAcervo || '') === termino
        );
        if (!matchEjemplar?.idLibro) return null;
        const libro = catalogoLibros.find(
          (item) => String(item.idLibro) === String(matchEjemplar.idLibro)
        );
        return libro || null;
      })();

      const matchExacto = catalogoLibros.find((libro) => (
        normalizarTexto(libro.idLibro) === termino
        || normalizarTexto(libro.nombreLibro || '') === termino
      )) || idDesdeCodigo;

      setLibroEjemplarSeleccionado(matchExacto || null);
      setEjemplarForm((prev) => ({
        ...prev,
        libroBusqueda: texto,
        idLibro: matchExacto ? String(matchExacto.idLibro) : ''
      }));
      return;
    }

    setEjemplarForm((prev) => ({ ...prev, [name]: value }));
  };

  const seleccionarLibroEjemplar = (libro) => {
    setLibroEjemplarSeleccionado(libro);
    setEjemplarForm((prev) => ({
      ...prev,
      idLibro: String(libro.idLibro),
      libroBusqueda: `${libro.idLibro} - ${libro.nombreLibro || 'Sin título'}`
    }));
    setErrorEjemplar('');
  };

  const resolverIdLibroEjemplar = () => {
    if (libroEjemplarSeleccionado?.idLibro) {
      return Number(libroEjemplarSeleccionado.idLibro);
    }

    const idCapturado = Number(ejemplarForm.idLibro);
    if (!Number.isNaN(idCapturado) && idCapturado > 0) {
      return idCapturado;
    }

    const termino = normalizarTexto(ejemplarForm.libroBusqueda || '');
    if (!termino) return null;

    const matchCodigo = ejemplaresFisicos.find(
      (ejemplar) => normalizarTexto(ejemplar.codigoAcervo || '') === termino
    );
    if (matchCodigo?.idLibro) {
      return Number(matchCodigo.idLibro);
    }

    const exactos = catalogoLibros.filter((libro) => (
      normalizarTexto(libro.idLibro) === termino
      || normalizarTexto(libro.nombreLibro || '') === termino
    ));
    if (exactos.length === 1) {
      return Number(exactos[0].idLibro);
    }

    const parciales = catalogoLibros.filter((libro) => (
      normalizarTexto(libro.idLibro).includes(termino)
      || normalizarTexto(libro.nombreLibro || '').includes(termino)
    ));
    if (parciales.length === 1) {
      return Number(parciales[0].idLibro);
    }

    return null;
  };

  const handleAgregarEjemplarGestion = async (event) => {
    event.preventDefault();
    setMensajeEjemplar('');
    setErrorEjemplar('');

    const idLibro = resolverIdLibroEjemplar();

    if (!idLibro || Number.isNaN(idLibro) || idLibro <= 0) {
      setErrorEjemplar('Busca por nombre o ID y selecciona un libro válido de la lista');
      return;
    }

    setGuardandoEjemplar(true);
    try {
      const response = await fetch(`http://localhost:5000/api/libros/${idLibro}/ejemplares`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          estado: String(ejemplarForm.estado || 'Disponible'),
          comentarios: String(ejemplarForm.comentarios || '').trim()
        })
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'No fue posible agregar ejemplar');
      }

      setMensajeEjemplar('Ejemplar agregado correctamente');
      setLibroEjemplarSeleccionado(null);
      setEjemplarForm((prev) => ({
        ...prev,
        libroBusqueda: '',
        idLibro: '',
        estado: 'Disponible',
        comentarios: ''
      }));
      await Promise.all([cargarCatalogoLibros(), cargarDashboard()]);
    } catch (error) {
      console.error('Error al agregar ejemplar desde gestión:', error);
      setErrorEjemplar(error.message || 'Error al agregar ejemplar');
    } finally {
      setGuardandoEjemplar(false);
    }
  };

  const solicitarValor = (mensaje) => {
    const valor = window.prompt(mensaje);
    if (!valor) return null;
    return String(valor).trim();
  };

  const construirListado = (lista, idKey, nombreKey) => {
    const items = Array.isArray(lista) ? lista : [];
    if (!items.length) return 'Sin registros.';
    return items
      .map((item) => `${item[idKey]} - ${item[nombreKey]}`)
      .join('\n');
  };

  const handleCambiarEditorialLibro = async (libro) => {
    const valor = solicitarValor(
      `Editoriales existentes:\n${construirListado(editoriales, 'idEditorial', 'nombreEditorial')}\n\nCaptura id de editorial existente o nombre para crear una nueva:`
    );
    if (!valor) return;

    try {
      const response = await fetch(`http://localhost:5000/api/libros/${libro.idLibro}/editorial`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ editorial: valor })
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'No fue posible actualizar la editorial');
      }

      await Promise.all([cargarCatalogoLibros(), cargarEditoriales({ limpiarMensajes: false })]);
    } catch (error) {
      console.error('Error al actualizar editorial:', error);
      alert(error.message || 'Error al actualizar editorial');
    }
  };

  const handleAgregarAutoresLibro = async (libro) => {
    const valor = solicitarValor(
      `Autores existentes:\n${construirListado(autoresCatalogo, 'idAutor', 'nombreAutor')}\n\nCaptura ids o nombres separados por coma (si el nombre no existe se crea):`
    );
    if (!valor) return;

    try {
      const response = await fetch(`http://localhost:5000/api/libros/${libro.idLibro}/autores`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ autores: valor })
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'No fue posible agregar autores');
      }

      await Promise.all([cargarCatalogoLibros(), cargarAutoresGeneros()]);
    } catch (error) {
      console.error('Error al agregar autores:', error);
      alert(error.message || 'Error al agregar autores');
    }
  };

  const handleAgregarGenerosLibro = async (libro) => {
    const valor = solicitarValor(
      `Generos existentes:\n${construirListado(generosCatalogo, 'idGenero', 'nombreGenero')}\n\nCaptura ids o nombres separados por coma (si el nombre no existe se crea):`
    );
    if (!valor) return;

    try {
      const response = await fetch(`http://localhost:5000/api/libros/${libro.idLibro}/generos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ generos: valor })
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'No fue posible agregar generos');
      }

      await Promise.all([cargarCatalogoLibros(), cargarAutoresGeneros()]);
    } catch (error) {
      console.error('Error al agregar generos:', error);
      alert(error.message || 'Error al agregar generos');
    }
  };

  const handleQuitarAutorLibro = async (libro) => {
    const valor = solicitarValor(
      `Autores del sistema:\n${construirListado(autoresCatalogo, 'idAutor', 'nombreAutor')}\n\nAutor a quitar del libro (id o nombre):`
    );
    if (!valor) return;

    try {
      const response = await fetch(`http://localhost:5000/api/libros/${libro.idLibro}/quitar-autor`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ autor: valor })
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'No fue posible quitar autor');
      }

      await cargarCatalogoLibros();
    } catch (error) {
      console.error('Error al quitar autor:', error);
      alert(error.message || 'Error al quitar autor');
    }
  };

  const handleQuitarGeneroLibro = async (libro) => {
    const valor = solicitarValor(
      `Generos del sistema:\n${construirListado(generosCatalogo, 'idGenero', 'nombreGenero')}\n\nGenero a quitar del libro (id o nombre):`
    );
    if (!valor) return;

    try {
      const response = await fetch(`http://localhost:5000/api/libros/${libro.idLibro}/quitar-genero`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ genero: valor })
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'No fue posible quitar genero');
      }

      await cargarCatalogoLibros();
    } catch (error) {
      console.error('Error al quitar genero:', error);
      alert(error.message || 'Error al quitar genero');
    }
  };

  const handleAgregarEjemplarLibro = async (libro) => {
    try {
      const response = await fetch(`http://localhost:5000/api/libros/${libro.idLibro}/ejemplares`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'No fue posible agregar ejemplar');
      }

      await cargarCatalogoLibros();
    } catch (error) {
      console.error('Error al agregar ejemplar:', error);
      alert(error.message || 'Error al agregar ejemplar');
    }
  };

  const handleRenombrarLibro = async (libro) => {
    const valor = solicitarValor(`Nuevo nombre para el libro "${libro.nombreLibro}"`);
    if (!valor) return;

    try {
      const response = await fetch(`http://localhost:5000/api/libros/${libro.idLibro}/nombre`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombreLibro: valor })
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'No fue posible renombrar libro');
      }

      await cargarCatalogoLibros();
    } catch (error) {
      console.error('Error al renombrar libro:', error);
      alert(error.message || 'Error al renombrar libro');
    }
  };

  const handleRenombrarAutor = async () => {
    if (!autorSeleccionadoId || !String(nuevoNombreAutor || '').trim()) {
      setPanelMensajeActivo('admin-autor');
      setErrorAutorGenero('Selecciona un autor y captura su nuevo nombre');
      return;
    }

    setGuardandoAutorGenero(true);
    setMensajeAutorGenero('');
    setErrorAutorGenero('');

    try {
      const response = await fetch(`http://127.0.0.1:5000/api/autores/${Number(autorSeleccionadoId)}/nombre`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombreAutor: String(nuevoNombreAutor).trim() })
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'No fue posible renombrar autor');
      }

      setNuevoNombreAutor('');
      setPanelMensajeActivo('admin-autor');
      setMensajeAutorGenero('Autor renombrado correctamente');
      await Promise.all([cargarCatalogoLibros(), cargarAutoresGeneros()]);
    } catch (error) {
      console.error('Error al renombrar autor:', error);
      setPanelMensajeActivo('admin-autor');
      setErrorAutorGenero(error.message || 'Error al renombrar autor');
    } finally {
      setGuardandoAutorGenero(false);
    }
  };

  const handleRenombrarGenero = async () => {
    if (!generoSeleccionadoId || !String(nuevoNombreGenero || '').trim()) {
      setPanelMensajeActivo('admin-genero');
      setErrorAutorGenero('Selecciona un género y captura su nuevo nombre');
      return;
    }

    setGuardandoAutorGenero(true);
    setMensajeAutorGenero('');
    setErrorAutorGenero('');

    try {
      const response = await fetch(`http://127.0.0.1:5000/api/generos/${Number(generoSeleccionadoId)}/nombre`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombreGenero: String(nuevoNombreGenero).trim() })
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'No fue posible renombrar género');
      }

      setNuevoNombreGenero('');
      setPanelMensajeActivo('admin-genero');
      setMensajeAutorGenero('Género renombrado correctamente');
      await Promise.all([cargarCatalogoLibros(), cargarAutoresGeneros()]);
    } catch (error) {
      console.error('Error al renombrar género:', error);
      setPanelMensajeActivo('admin-genero');
      setErrorAutorGenero(error.message || 'Error al renombrar género');
    } finally {
      setGuardandoAutorGenero(false);
    }
  };

  const handleEliminarAutorTabla = async () => {
    if (!autorSeleccionadoId) {
      setPanelMensajeActivo('admin-autor');
      setErrorAutorGenero('Selecciona un autor para eliminar');
      return;
    }

    setGuardandoAutorGenero(true);
    setMensajeAutorGenero('');
    setErrorAutorGenero('');

    try {
      let response = await fetch(`http://127.0.0.1:5000/api/autores/${Number(autorSeleccionadoId)}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' }
      });

      let data = await response.json();
      if (!response.ok && data?.requiereConfirmacion) {
        const confirmar = window.confirm('El autor está ligado a uno o más libros. ¿Deseas borrar aun así?');
        if (confirmar) {
          response = await fetch(`http://127.0.0.1:5000/api/autores/${Number(autorSeleccionadoId)}?forzar=true`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' }
          });
          data = await response.json();
        }
      }

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'No fue posible eliminar autor');
      }

      setAutorSeleccionadoId('');
      setNuevoNombreAutor('');
      setPanelMensajeActivo('admin-autor');
      setMensajeAutorGenero('Autor eliminado correctamente');
      await Promise.all([cargarCatalogoLibros(), cargarAutoresGeneros()]);
    } catch (error) {
      console.error('Error al eliminar autor:', error);
      setPanelMensajeActivo('admin-autor');
      setErrorAutorGenero(error.message || 'Error al eliminar autor');
    } finally {
      setGuardandoAutorGenero(false);
    }
  };

  const handleEliminarGeneroTabla = async () => {
    if (!generoSeleccionadoId) {
      setPanelMensajeActivo('admin-genero');
      setErrorAutorGenero('Selecciona un género para eliminar');
      return;
    }

    setGuardandoAutorGenero(true);
    setMensajeAutorGenero('');
    setErrorAutorGenero('');

    try {
      let response = await fetch(`http://127.0.0.1:5000/api/generos/${Number(generoSeleccionadoId)}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' }
      });

      let data = await response.json();
      if (!response.ok && data?.requiereConfirmacion) {
        const confirmar = window.confirm('El género está ligado a uno o más libros. ¿Deseas borrar aun así?');
        if (confirmar) {
          response = await fetch(`http://127.0.0.1:5000/api/generos/${Number(generoSeleccionadoId)}?forzar=true`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' }
          });
          data = await response.json();
        }
      }

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'No fue posible eliminar género');
      }

      setGeneroSeleccionadoId('');
      setNuevoNombreGenero('');
      setPanelMensajeActivo('admin-genero');
      setMensajeAutorGenero('Género eliminado correctamente');
      await Promise.all([cargarCatalogoLibros(), cargarAutoresGeneros()]);
    } catch (error) {
      console.error('Error al eliminar género:', error);
      setPanelMensajeActivo('admin-genero');
      setErrorAutorGenero(error.message || 'Error al eliminar género');
    } finally {
      setGuardandoAutorGenero(false);
    }
  };

  const handleAgregarEditorialTabla = async (event) => {
    event.preventDefault();
    const nombreEditorial = String(nuevaEditorial || '').trim();
    if (!nombreEditorial) {
      setPanelMensajeActivo('agregar-editorial');
      setErrorAutorGenero('Captura un nombre de editorial válido');
      return;
    }

    setGuardandoAutorGenero(true);
    setMensajeAutorGenero('');
    setErrorAutorGenero('');

    try {
      const response = await fetch('http://localhost:5000/api/editoriales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombreEditorial })
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'No fue posible agregar editorial');
      }

      setNuevaEditorial('');
      setPanelMensajeActivo('agregar-editorial');
      setMensajeAutorGenero('Editorial agregada correctamente');
      await cargarEditoriales({ limpiarMensajes: false });
    } catch (error) {
      console.error('Error al agregar editorial:', error);
      setPanelMensajeActivo('agregar-editorial');
      setErrorAutorGenero(error.message || 'Error al agregar editorial');
    } finally {
      setGuardandoAutorGenero(false);
    }
  };

  const handleRenombrarEditorial = async () => {
    if (!editorialSeleccionadaId || !String(nuevoNombreEditorial || '').trim()) {
      setPanelMensajeActivo('admin-editorial');
      setErrorAutorGenero('Selecciona una editorial y captura su nuevo nombre');
      return;
    }

    setGuardandoAutorGenero(true);
    setMensajeAutorGenero('');
    setErrorAutorGenero('');

    try {
      const response = await fetch(`http://localhost:5000/api/editoriales/${Number(editorialSeleccionadaId)}/nombre`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombreEditorial: String(nuevoNombreEditorial).trim() })
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'No fue posible renombrar editorial');
      }

      setNuevoNombreEditorial('');
      setPanelMensajeActivo('admin-editorial');
      setMensajeAutorGenero('Editorial renombrada correctamente');
      await Promise.all([cargarCatalogoLibros(), cargarEditoriales({ limpiarMensajes: false })]);
    } catch (error) {
      console.error('Error al renombrar editorial:', error);
      setPanelMensajeActivo('admin-editorial');
      setErrorAutorGenero(error.message || 'Error al renombrar editorial');
    } finally {
      setGuardandoAutorGenero(false);
    }
  };

  const handleEliminarLibro = async (libro) => {
    const confirmacion = window.confirm(
      `ADVERTENCIA: Este libro será ELIMINADO PERMANENTEMENTE.\n\nNombre: ${libro.nombreLibro}\n\n¿Estás seguro de que deseas continuar? Esta acción NO se puede deshacer.`
    );
    if (!confirmacion) return;

    try {
      let response = await fetch(`http://localhost:5000/api/libros/${libro.idLibro}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' }
      });

      let data = await response.json();
      if (!response.ok && data?.requiereConfirmacion) {
        const confirmarForzado = window.confirm('Este libro tiene ejemplares ligados en acervo. ¿Deseas borrar aun así?');
        if (confirmarForzado) {
          response = await fetch(`http://localhost:5000/api/libros/${libro.idLibro}?forzar=true`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' }
          });
          data = await response.json();
        }
      }

      if (!response.ok) {
        throw new Error(data.message || 'No fue posible eliminar el libro');
      }

      alert('Libro eliminado permanentemente');
      await cargarCatalogoLibros();
    } catch (error) {
      console.error('Error al eliminar libro:', error);
      alert(error.message || 'Error al eliminar libro');
    }
  };

  const activarPanelMensajes = (panel) => {
    if (panelMensajeActivo !== panel || mensajeAutorGenero || errorAutorGenero) {
      setPanelMensajeActivo(panel);
      setMensajeAutorGenero('');
      setErrorAutorGenero('');
    }
  };

  const handleAgregarAutorTabla = async (event) => {
    event.preventDefault();
    const nombreAutor = String(nuevoAutor || '').trim();
    if (!nombreAutor) {
      setPanelMensajeActivo('agregar-autor');
      setErrorAutorGenero('Captura un nombre de autor válido');
      return;
    }

    setGuardandoAutorGenero(true);
    setMensajeAutorGenero('');
    setErrorAutorGenero('');

    try {
      const response = await fetch('http://localhost:5000/api/autores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombreAutor })
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'No fue posible agregar autor');
      }

      setNuevoAutor('');
      setPanelMensajeActivo('agregar-autor');
      setMensajeAutorGenero('Autor agregado correctamente');
      await cargarAutoresGeneros();
    } catch (error) {
      console.error('Error al agregar autor:', error);
      setPanelMensajeActivo('agregar-autor');
      setErrorAutorGenero(error.message || 'Error al agregar autor');
    } finally {
      setGuardandoAutorGenero(false);
    }
  };

  const handleAgregarGeneroTabla = async (event) => {
    event.preventDefault();
    const nombreGenero = String(nuevoGenero || '').trim();
    if (!nombreGenero) {
      setPanelMensajeActivo('agregar-genero');
      setErrorAutorGenero('Captura un nombre de genero válido');
      return;
    }

    setGuardandoAutorGenero(true);
    setMensajeAutorGenero('');
    setErrorAutorGenero('');

    try {
      const response = await fetch('http://localhost:5000/api/generos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombreGenero })
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'No fue posible agregar genero');
      }

      setNuevoGenero('');
      setPanelMensajeActivo('agregar-genero');
      setMensajeAutorGenero('Genero agregado correctamente');
      await cargarAutoresGeneros();
    } catch (error) {
      console.error('Error al agregar genero:', error);
      setPanelMensajeActivo('agregar-genero');
      setErrorAutorGenero(error.message || 'Error al agregar genero');
    } finally {
      setGuardandoAutorGenero(false);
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
      setErrorDevolucion('Falta el código de acervo: captura o escanea el ejemplar para continuar.');
      return;
    }

    setDevolviendoLibro(true);
    try {
      const codigoProcesado = codigoDevolucion;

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

      setMensajeDevolucion(
        `Devolución registrada correctamente para el ejemplar ${codigoProcesado}. El campo se limpió para la siguiente devolución.`
      );
      setCodigoDevolucion('');
      await cargarDashboard();
    } catch (error) {
      console.error('Error al devolver libro:', error);
      setErrorDevolucion(`${error.message || 'Error al devolver libro'}. El código capturado se conserva para que puedas corregir o reintentar.`);
    } finally {
      setDevolviendoLibro(false);
    }
  };

  const handleCancelarMulta = async (multa) => {
    const idMulta = multa.idMulta;
    if (!idMulta) return;

    const confirmado = window.confirm('¿Deseas cancelar esta multa?');
    if (!confirmado) return;

    try {
      const response = await fetch('http://localhost:5000/api/multas/cancelar-multa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idMulta, idAdmin: usuario?.id })
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'No fue posible cancelar la multa');
      }

      await cargarDashboard();
    } catch (error) {
      console.error('Error al cancelar multa:', error);
      alert(error.message || 'Error al cancelar multa');
    }
  };

  const handlePagarMulta = async (multa) => {
    const idMulta = multa.idMulta;
    if (!idMulta) return;

    const confirmado = window.confirm('¿Deseas registrar el pago de esta multa?');
    if (!confirmado) return;

    try {
      const response = await fetch('http://localhost:5000/api/multas/pagar-multa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idMulta, idAdmin: usuario?.id })
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'No fue posible pagar la multa');
      }

      await cargarDashboard();
    } catch (error) {
      console.error('Error al pagar multa:', error);
      alert(error.message || 'Error al pagar multa');
    }
  };

  const esMultaPendiente = (multa) => {
    const estado = String(multa?.estado || multa?.estadoMulta || '').trim().toLowerCase();
    return estado === 'pendiente';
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
        multasPendientes: listaMultas.filter((m) => (
          String(m.estado || m.estadoMulta || '').toLowerCase() === 'pendiente'
        )).length,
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
              <h2 className="titulo-seccion">Dashboard Administrativo</h2>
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
              <h2 className="titulo-seccion">Prestar libro a usuario</h2>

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
                      <>
                        <div className="campo-prestamo">
                          <label>Tipo de préstamo</label>
                          <small className="ayuda-prestamo">Se asigna automáticamente según el ejemplar seleccionado.</small>
                        </div>
                        <small className="ayuda-prestamo">
                          Ejemplar seleccionado: {`${prestamoForm.idAcervo} - ${acervosFiltradosPorTipo.find((a) => String(a.codigoAcervo) === prestamoForm.idAcervo)?.tituloLibro || 'Sin título'}`}
                        </small>
                      </>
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
              <h2 className="titulo-seccion">Devolver libro</h2>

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
              <h2 className="titulo-seccion">Todos los Prestamos</h2>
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
                      render: (row) => formatearFecha(row.fechaPrestamo || row.fecha_prestamo)
                    },
                    {
                      key: 'fechaVencimiento',
                      label: 'Vencimiento',
                      render: (row) => formatearFecha(row.fechaVencimiento || row.fecha_vencimiento)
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
              <h2 className="titulo-seccion">Gestion de Multas</h2>
              {cargando ? (
                <p>Cargando...</p>
              ) : (
                <Tabla
                  columnas={[
                    {
                      key: 'nombreUsuario',
                      label: 'Usuario',
                      render: (row) => row.nombreUsuario || row.usuario || '—'
                    },
                    {
                      key: 'nombreLibro',
                      label: 'Libro',
                      render: (row) => row.nombreLibro || '—'
                    },
                    {
                      key: 'costoMulta',
                      label: 'Monto',
                      render: (row) => `$${Number(row.costoMulta || row.monto || 0).toFixed(2)}`
                    },
                    {
                      key: 'fechaGenerada',
                      label: 'Fecha',
                      render: (row) => formatearFecha(row.fechaGenerada)
                    },
                    {
                      key: 'estado',
                      label: 'Estado',
                      render: (row) => (
                        <span className={`estado-${String(row.estado || row.estadoMulta || '').toLowerCase()}`}>
                          {row.estado || row.estadoMulta || '—'}
                        </span>
                      ),
                    },
                  ]}
                  datos={multas}
                  acciones={[
                    {
                      label: 'Pagar multa',
                      tipo: 'ver',
                      icono: '💳',
                      onClick: handlePagarMulta,
                      mostrar: esMultaPendiente
                    },
                    {
                      label: 'Cancelar multa',
                      tipo: 'warning',
                      icono: '✖️',
                      onClick: handleCancelarMulta,
                      mostrar: esMultaPendiente
                    }
                  ]}
                />
              )}
            </div>
          )}

          {/* Gestionar Usuarios */}
          {seccionActiva === 'usuarios' && (
            <div className="seccion-usuarios">
              <h2 className="titulo-seccion">Gestionar usuarios</h2>

              <div className="form-prestamo-admin" style={{ marginBottom: '18px' }}>
                <h3>Buscar usuario</h3>
                <form onSubmit={handleBuscarUsuarioGestion}>
                  <div className="campo-prestamo" style={{ marginTop: '12px' }}>
                    <label htmlFor="buscarUsuarioGestion">ID de usuario</label>
                    <input
                      id="buscarUsuarioGestion"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      placeholder="Ej. 1"
                      value={usuarioGestionBusqueda}
                      onChange={(event) => setUsuarioGestionBusqueda(event.target.value.replace(/\D/g, ''))}
                      disabled={guardandoUsuarioGestion || cargandoUsuariosSistema}
                    />
                  </div>
                  <button className="btn btn-primary" type="submit" disabled={guardandoUsuarioGestion || cargandoUsuariosSistema}>
                    {cargandoUsuariosSistema ? 'Cargando...' : 'Buscar usuario'}
                  </button>
                </form>
              </div>

              <div className="grid-autores-generos" style={{ alignItems: 'start' }}>
                <form className="form-prestamo-admin" onSubmit={handleGuardarDatosUsuarioGestion}>
                  <h3>Actualizar datos de usuario</h3>
                  <div className="campo-prestamo">
                    <label htmlFor="usuarioGestionId">Usuario seleccionado</label>
                    <input
                      id="usuarioGestionId"
                      type="text"
                      value={usuarioGestionSeleccionadoId}
                      readOnly
                      placeholder="Selecciona un usuario de la tabla"
                    />
                  </div>
                  <div className="campo-prestamo">
                    <label htmlFor="usuarioGestionNombre">Nombre</label>
                    <input
                      id="usuarioGestionNombre"
                      name="nombreUsuario"
                      type="text"
                      value={usuarioGestionForm.nombreUsuario}
                      onChange={handleChangeUsuarioGestion}
                      required
                      disabled={guardandoUsuarioGestion}
                    />
                  </div>
                  <div className="campo-prestamo">
                    <label htmlFor="usuarioGestionDireccion">Dirección</label>
                    <input
                      id="usuarioGestionDireccion"
                      name="direccion"
                      type="text"
                      value={usuarioGestionForm.direccion}
                      onChange={handleChangeUsuarioGestion}
                      required
                      disabled={guardandoUsuarioGestion}
                    />
                  </div>
                  <div className="campo-prestamo">
                    <label htmlFor="usuarioGestionTelefono">Teléfono</label>
                    <input
                      id="usuarioGestionTelefono"
                      name="telefono"
                      type="text"
                      value={usuarioGestionForm.telefono}
                      onChange={handleChangeUsuarioGestion}
                      disabled={guardandoUsuarioGestion}
                    />
                  </div>
                  <div className="campo-prestamo">
                    <label htmlFor="usuarioGestionCorreo">Correo</label>
                    <input
                      id="usuarioGestionCorreo"
                      name="correo"
                      type="email"
                      value={usuarioGestionForm.correo}
                      onChange={handleChangeUsuarioGestion}
                      required
                      disabled={guardandoUsuarioGestion}
                    />
                  </div>
                  <div className="campo-prestamo">
                    <label htmlFor="usuarioGestionComentarios">Comentarios</label>
                    <input
                      id="usuarioGestionComentarios"
                      name="comentarios"
                      type="text"
                      value={usuarioGestionForm.comentarios}
                      onChange={handleChangeUsuarioGestion}
                      disabled={guardandoUsuarioGestion}
                    />
                  </div>
                  <button className="btn btn-primary" type="submit" disabled={guardandoUsuarioGestion || !usuarioGestionSeleccionadoId}>
                    {guardandoUsuarioGestion ? 'Guardando...' : 'Guardar datos'}
                  </button>
                </form>

                <form className="form-prestamo-admin" onSubmit={handleCambiarContrasenaUsuarioGestion}>
                  <h3>Cambiar contraseña de usuario</h3>
                  <div className="campo-prestamo">
                    <label htmlFor="usuarioGestionContrasena">Nueva contraseña</label>
                    <input
                      id="usuarioGestionContrasena"
                      type="password"
                      value={contrasenaNuevaUsuarioGestion}
                      onChange={(event) => setContrasenaNuevaUsuarioGestion(event.target.value)}
                      required
                      disabled={guardandoUsuarioGestion}
                    />
                  </div>
                  <div className="campo-prestamo">
                    <label htmlFor="usuarioGestionContrasenaConfirmar">Confirmar nueva contraseña</label>
                    <input
                      id="usuarioGestionContrasenaConfirmar"
                      type="password"
                      value={contrasenaConfirmarUsuarioGestion}
                      onChange={(event) => setContrasenaConfirmarUsuarioGestion(event.target.value)}
                      required
                      disabled={guardandoUsuarioGestion}
                    />
                  </div>
                  <button className="btn btn-primary" type="submit" disabled={guardandoUsuarioGestion || !usuarioGestionSeleccionadoId}>
                    {guardandoUsuarioGestion ? 'Guardando...' : 'Cambiar contraseña'}
                  </button>
                </form>
              </div>

              {mensajeUsuarioGestion && <p className="mensaje-ok">{mensajeUsuarioGestion}</p>}
              {errorUsuarioGestion && <p className="mensaje-error">{errorUsuarioGestion}</p>}
            </div>
          )}

          {seccionActiva === 'mis-datos-admin' && (
            <div className="seccion-usuarios">
              <h2 className="titulo-seccion">Contraseñas</h2>

              <div className="form-prestamo-admin" style={{ marginTop: '18px' }}>
                <h3>Restablecer contraseña de otro administrador</h3>

                <form onSubmit={handleBuscarAdminRecuperacion}>
                  <div className="campo-prestamo" style={{ marginTop: '12px' }}>
                    <label htmlFor="adminRecuperacionId">ID del administrador</label>
                    <input
                      id="adminRecuperacionId"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      placeholder="Ej. 2"
                      value={adminRecuperacionId}
                      onChange={(event) => setAdminRecuperacionId(event.target.value.replace(/\D/g, ''))}
                      disabled={guardandoRecuperacionAdmin}
                    />
                  </div>
                  <button className="btn btn-primary" type="submit" disabled={guardandoRecuperacionAdmin}>
                    Buscar administrador
                  </button>
                </form>

                <form className="form-prestamo-admin" onSubmit={handleCambiarContrasenaAdminRecuperacion}>
                  <div className="campo-prestamo">
                    <label htmlFor="adminRecuperacionNombre">Administrador encontrado</label>
                    <input
                      id="adminRecuperacionNombre"
                      type="text"
                      value={adminRecuperacionNombre}
                      readOnly
                      placeholder="Busca primero por ID"
                    />
                  </div>
                  <div className="campo-prestamo">
                    <label htmlFor="adminRecuperacionContrasenaNueva">Nueva contraseña</label>
                    <input
                      id="adminRecuperacionContrasenaNueva"
                      type="password"
                      value={adminRecuperacionContrasenaNueva}
                      onChange={(event) => setAdminRecuperacionContrasenaNueva(event.target.value)}
                      required
                      disabled={guardandoRecuperacionAdmin}
                    />
                  </div>
                  <div className="campo-prestamo">
                    <label htmlFor="adminRecuperacionContrasenaConfirmar">Confirmar nueva contraseña</label>
                    <input
                      id="adminRecuperacionContrasenaConfirmar"
                      type="password"
                      value={adminRecuperacionContrasenaConfirmar}
                      onChange={(event) => setAdminRecuperacionContrasenaConfirmar(event.target.value)}
                      required
                      disabled={guardandoRecuperacionAdmin}
                    />
                  </div>
                  <button
                    className="btn btn-primary"
                    type="submit"
                    disabled={guardandoRecuperacionAdmin || !adminRecuperacionNombre}
                  >
                    {guardandoRecuperacionAdmin ? 'Guardando...' : 'Restablecer contraseña'}
                  </button>
                </form>

                {mensajeRecuperacionAdmin && <p className="mensaje-ok">{mensajeRecuperacionAdmin}</p>}
                {errorRecuperacionAdmin && <p className="mensaje-error">{errorRecuperacionAdmin}</p>}
              </div>
            </div>
          )}

          {/* Gestionar Libros */}
          {seccionActiva === 'libros' && (
            <div className="seccion-libros">
              <h2 className="titulo-seccion">Agregar Nuevo Libro</h2>

              <form className="form-prestamo-admin" onSubmit={handleCrearLibro}>
                <div className="form-grid-prestamo form-lista">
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

          {seccionActiva === 'ejemplares' && (
            <div className="seccion-libros">
              <h2 className="titulo-seccion">Agregar Nuevo Ejemplar</h2>

              <form className="form-prestamo-admin" onSubmit={handleAgregarEjemplarGestion}>
                <div className="form-grid-prestamo form-lista">
                  <div className="campo-prestamo">
                    <label htmlFor="idLibroEjemplar">Libro (buscar por nombre o ID)</label>
                    <input
                      id="idLibroEjemplar"
                      name="libroBusqueda"
                      type="text"
                      placeholder="Ej. Don Quijote o 1"
                      value={ejemplarForm.libroBusqueda}
                      onChange={handleChangeEjemplar}
                      required
                      disabled={guardandoEjemplar}
                    />
                    {libroEjemplarSeleccionado?.idLibro && (
                      <small className="ayuda-prestamo">Seleccionado: {`${libroEjemplarSeleccionado.idLibro} - ${libroEjemplarSeleccionado.nombreLibro || 'Sin título'}`}</small>
                    )}
                    {!!librosCoincidentesEjemplar.length && (
                      <div className="lista-catalogo-admin" style={{ marginTop: '10px' }}>
                        <h3>Coincidencias</h3>
                        <ul>
                          {librosCoincidentesEjemplar.map((libro) => (
                            <li key={`ejemplar-libro-${libro.idLibro}`}>
                              <button
                                type="button"
                                className="btn btn-primary"
                                style={{ marginRight: '8px', padding: '6px 10px' }}
                                onClick={() => seleccionarLibroEjemplar(libro)}
                                disabled={guardandoEjemplar}
                              >
                                {String(libroEjemplarSeleccionado?.idLibro) === String(libro.idLibro) ? 'Seleccionado' : 'Seleccionar'}
                              </button>
                              {`${libro.idLibro} - ${libro.nombreLibro || 'Sin título'}`}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  <div className="campo-prestamo">
                    <label htmlFor="estadoEjemplar">Disponibilidd</label>
                    <select
                      id="estadoEjemplar"
                      name="estado"
                      value={ejemplarForm.estado}
                      onChange={handleChangeEjemplar}
                      required
                      disabled={guardandoEjemplar}
                    >
                      <option value="Disponible">Disponible</option>
                      <option value="Mantenimiento">Mantenimiento</option>
                      <option value="Guardado">Guardado</option>
                    </select>
                  </div>

                  <div className="campo-prestamo">
                    <label htmlFor="comentariosEjemplar">Comentarios</label>
                    <input
                      id="comentariosEjemplar"
                      name="comentarios"
                      type="text"
                      maxLength={255}
                      placeholder="Ej. Portada rayada"
                      value={ejemplarForm.comentarios}
                      onChange={handleChangeEjemplar}
                      disabled={guardandoEjemplar}
                    />
                  </div>
                </div>

                <button className="btn btn-primary" type="submit" disabled={guardandoEjemplar}>
                  {guardandoEjemplar ? 'Agregando...' : 'Agregar ejemplar'}
                </button>

                {mensajeEjemplar && <p className="mensaje-ok">{mensajeEjemplar}</p>}
                {errorEjemplar && <p className="mensaje-error">{errorEjemplar}</p>}
              </form>

              <h2 className="titulo-seccion" style={{ marginTop: '24px' }}>Modificar Ejemplar</h2>
              <div className="form-grid-prestamo form-lista" style={{ alignItems: 'start', gap: '24px' }}>
                <form className="form-prestamo-admin" onSubmit={handleModificarEjemplarFisico}>
                  <h3 style={{ marginBottom: '12px' }}>MODIFICAR EJEMPLAR</h3>

                  <div className="campo-prestamo">
                    <label htmlFor="buscarEjemplarAcervo">Buscar ejemplar (Código acervo)</label>
                    <input
                      id="buscarEjemplarAcervo"
                      type="text"
                      placeholder="CodigoAcervo"
                      value={busquedaEjemplarAcervo}
                      onChange={(event) => setBusquedaEjemplarAcervo(event.target.value)}
                      required
                      disabled={cargandoDetalleEjemplar || guardandoEdicionEjemplar}
                    />
                  </div>

                  <button
                    className="btn btn-primary"
                    type="button"
                    onClick={handleBuscarEjemplarGestion}
                    disabled={cargandoDetalleEjemplar || guardandoEdicionEjemplar}
                    style={{ marginBottom: '12px' }}
                  >
                    {cargandoDetalleEjemplar ? 'Buscando...' : 'Cargar ejemplar'}
                  </button>

                  <div className="campo-prestamo">
                    <label htmlFor="codigoAcervoEditar">Código acervo</label>
                    <input
                      id="codigoAcervoEditar"
                      name="codigoAcervo"
                      type="text"
                      placeholder="NUEVO CodigoAcervo"
                      value={ejemplarEditarForm.codigoAcervo}
                      onChange={handleChangeEjemplarEditar}
                      required
                      disabled={guardandoEdicionEjemplar}
                    />
                  </div>

                  <div className="campo-prestamo">
                    <label htmlFor="estadoEditarEjemplar">Disponibilidd</label>
                    <select
                      id="estadoEditarEjemplar"
                      name="estado"
                      value={ejemplarEditarForm.estado}
                      onChange={handleChangeEjemplarEditar}
                      required
                      disabled={guardandoEdicionEjemplar}
                    >
                      {!['Disponible', 'Mantenimiento', 'Guardado'].includes(ejemplarEditarForm.estado) && (
                        <option value={ejemplarEditarForm.estado}>{ejemplarEditarForm.estado}</option>
                      )}
                      <option value="Disponible">Disponible</option>
                      <option value="Mantenimiento">Mantenimiento</option>
                      <option value="Guardado">Guardado</option>
                    </select>
                  </div>

                  <div className="campo-prestamo">
                    <label htmlFor="comentariosEditarEjemplar">Comentarios</label>
                    <input
                      id="comentariosEditarEjemplar"
                      name="comentarios"
                      type="text"
                      maxLength={255}
                      placeholder="Comentarios"
                      value={ejemplarEditarForm.comentarios}
                      onChange={handleChangeEjemplarEditar}
                      disabled={guardandoEdicionEjemplar}
                    />
                  </div>

                  <div className="campo-prestamo">
                    <label htmlFor="tipoPrestamoEditarEjemplar">Tipo de préstamo</label>
                    <select
                      id="tipoPrestamoEditarEjemplar"
                      name="idTipoPrestamo"
                      value={ejemplarEditarForm.idTipoPrestamo}
                      onChange={handleChangeEjemplarEditar}
                      required
                      disabled={guardandoEdicionEjemplar}
                    >
                      <option value="1">3 días</option>
                      <option value="2">7 días</option>
                      <option value="3">14 días</option>
                    </select>
                  </div>

                  <button
                    className="btn btn-primary"
                    type="submit"
                    disabled={guardandoEdicionEjemplar || !ejemplarEditarForm.codigoAcervo}
                  >
                    {guardandoEdicionEjemplar ? 'Guardando...' : 'Guardar cambios'}
                  </button>
                </form>
              </div>

              <div className="form-prestamo-admin" style={{ marginTop: '18px' }}>
                <h3 style={{ marginBottom: '12px' }}>Listado de ejemplares</h3>
                {cargandoEjemplaresFisicos ? (
                  <p>Cargando ejemplares...</p>
                ) : (
                  <Tabla
                    columnas={[
                      {
                        key: 'codigoAcervo',
                        label: 'CodigoAcervo',
                        render: (row) => row.codigoAcervo || '—'
                      },
                      {
                        key: 'nombreLibro',
                        label: 'Libro',
                        render: (row) => row.nombreLibro || '—'
                      },
                      {
                        key: 'estado',
                        label: 'Disponible',
                        render: (row) => row.estado || '—'
                      },
                      {
                        key: 'comentarios',
                        label: 'Comentarios',
                        render: (row) => row.comentarios || '—'
                      },
                      {
                        key: 'idTipoPrestamo',
                        label: 'Tipo prestamo',
                        render: (row) => obtenerEtiquetaTipoPrestamo(row)
                      }
                    ]}
                    datos={ejemplaresFiltradosGestion}
                  />
                )}
              </div>

              {mensajeGestionEjemplar && <p className="mensaje-ok">{mensajeGestionEjemplar}</p>}
              {errorGestionEjemplar && <p className="mensaje-error">{errorGestionEjemplar}</p>}

            </div>
          )}

          {seccionActiva === 'autores-generos' && (
            <div className="seccion-autores-generos">
              <h2 className="titulo-seccion">Agregar autores y géneros</h2>

              <div className="grid-autores-generos">
                <form className="form-prestamo-admin" onSubmit={handleAgregarAutorTabla}>
                  {panelMensajeActivo === 'agregar-autor' && mensajeAutorGenero && <p className="mensaje-ok mensaje-catalogo">✅ {mensajeAutorGenero}</p>}
                  {panelMensajeActivo === 'agregar-autor' && errorAutorGenero && <p className="mensaje-error mensaje-catalogo">⚠️ {errorAutorGenero}</p>}

                  <div className="campo-prestamo">
                    <label htmlFor="nuevoAutor">Nuevo autor</label>
                    <input
                      id="nuevoAutor"
                      type="text"
                      placeholder="Nombre del autor"
                      value={nuevoAutor}
                      onFocus={() => activarPanelMensajes('agregar-autor')}
                      onChange={(event) => {
                        activarPanelMensajes('agregar-autor');
                        setNuevoAutor(event.target.value);
                      }}
                      disabled={guardandoAutorGenero}
                      maxLength={200}
                    />
                  </div>
                  <button className="btn btn-primary" type="submit" disabled={guardandoAutorGenero}>
                    Agregar autor
                  </button>

                  <div className="lista-catalogo-admin">
                    <h3>Autores existentes</h3>
                    <ul>
                      {autoresCatalogo.map((autor) => (
                        <li key={autor.idAutor}>{`${autor.idAutor} - ${autor.nombreAutor}`}</li>
                      ))}
                    </ul>
                  </div>
                </form>

                <form className="form-prestamo-admin" onSubmit={handleAgregarGeneroTabla}>
                  {panelMensajeActivo === 'agregar-genero' && mensajeAutorGenero && <p className="mensaje-ok mensaje-catalogo">✅ {mensajeAutorGenero}</p>}
                  {panelMensajeActivo === 'agregar-genero' && errorAutorGenero && <p className="mensaje-error mensaje-catalogo">⚠️ {errorAutorGenero}</p>}

                  <div className="campo-prestamo">
                    <label htmlFor="nuevoGenero">Nuevo género</label>
                    <input
                      id="nuevoGenero"
                      type="text"
                      placeholder="Nombre del género"
                      value={nuevoGenero}
                      onFocus={() => activarPanelMensajes('agregar-genero')}
                      onChange={(event) => {
                        activarPanelMensajes('agregar-genero');
                        setNuevoGenero(event.target.value);
                      }}
                      disabled={guardandoAutorGenero}
                      maxLength={100}
                    />
                  </div>
                  <button className="btn btn-primary" type="submit" disabled={guardandoAutorGenero}>
                    Agregar género
                  </button>

                  <div className="lista-catalogo-admin">
                    <h3>Géneros existentes</h3>
                    <ul>
                      {generosCatalogo.map((genero) => (
                        <li key={genero.idGenero}>{`${genero.idGenero} - ${genero.nombreGenero}`}</li>
                      ))}
                    </ul>
                  </div>
                </form>

              </div>

              <div className="grid-autores-generos grid-autores-generos-admin">
                <div className="form-prestamo-admin">
                  {panelMensajeActivo === 'admin-autor' && mensajeAutorGenero && <p className="mensaje-ok mensaje-catalogo">✅ {mensajeAutorGenero}</p>}
                  {panelMensajeActivo === 'admin-autor' && errorAutorGenero && <p className="mensaje-error mensaje-catalogo">⚠️ {errorAutorGenero}</p>}

                  <h3 className="subtitulo-catalogo">Administrar autores</h3>
                  <div className="campo-prestamo">
                    <label htmlFor="autorSeleccionado">Autor existente</label>
                    <select
                      id="autorSeleccionado"
                      value={autorSeleccionadoId}
                      onFocus={() => activarPanelMensajes('admin-autor')}
                      onChange={(event) => {
                        activarPanelMensajes('admin-autor');
                        setAutorSeleccionadoId(event.target.value);
                      }}
                      disabled={guardandoAutorGenero}
                    >
                      <option value="">Selecciona autor</option>
                      {autoresCatalogo.map((autor) => (
                        <option key={autor.idAutor} value={autor.idAutor}>{`${autor.idAutor} - ${autor.nombreAutor}`}</option>
                      ))}
                    </select>
                  </div>

                  <div className="campo-prestamo">
                    <label htmlFor="nuevoNombreAutor">Nuevo nombre</label>
                    <input
                      id="nuevoNombreAutor"
                      type="text"
                      value={nuevoNombreAutor}
                      onFocus={() => activarPanelMensajes('admin-autor')}
                      onChange={(event) => {
                        activarPanelMensajes('admin-autor');
                        setNuevoNombreAutor(event.target.value);
                      }}
                      placeholder="Escribe el nuevo nombre"
                      disabled={guardandoAutorGenero}
                    />
                  </div>

                  <div className="acciones-admin-catalogo">
                    <button className="btn btn-primary" type="button" onClick={handleRenombrarAutor} disabled={guardandoAutorGenero}>
                      Renombrar autor
                    </button>
                    <button className="btn btn-danger" type="button" onClick={handleEliminarAutorTabla} disabled={guardandoAutorGenero}>
                      Eliminar autor
                    </button>
                  </div>
                </div>

                <div className="form-prestamo-admin">
                  {panelMensajeActivo === 'admin-genero' && mensajeAutorGenero && <p className="mensaje-ok mensaje-catalogo">✅ {mensajeAutorGenero}</p>}
                  {panelMensajeActivo === 'admin-genero' && errorAutorGenero && <p className="mensaje-error mensaje-catalogo">⚠️ {errorAutorGenero}</p>}

                  <h3 className="subtitulo-catalogo">Administrar géneros</h3>
                  <div className="campo-prestamo">
                    <label htmlFor="generoSeleccionado">Género existente</label>
                    <select
                      id="generoSeleccionado"
                      value={generoSeleccionadoId}
                      onFocus={() => activarPanelMensajes('admin-genero')}
                      onChange={(event) => {
                        activarPanelMensajes('admin-genero');
                        setGeneroSeleccionadoId(event.target.value);
                      }}
                      disabled={guardandoAutorGenero}
                    >
                      <option value="">Selecciona género</option>
                      {generosCatalogo.map((genero) => (
                        <option key={genero.idGenero} value={genero.idGenero}>{`${genero.idGenero} - ${genero.nombreGenero}`}</option>
                      ))}
                    </select>
                  </div>

                  <div className="campo-prestamo">
                    <label htmlFor="nuevoNombreGenero">Nuevo nombre</label>
                    <input
                      id="nuevoNombreGenero"
                      type="text"
                      value={nuevoNombreGenero}
                      onFocus={() => activarPanelMensajes('admin-genero')}
                      onChange={(event) => {
                        activarPanelMensajes('admin-genero');
                        setNuevoNombreGenero(event.target.value);
                      }}
                      placeholder="Escribe el nuevo nombre"
                      disabled={guardandoAutorGenero}
                    />
                  </div>

                  <div className="acciones-admin-catalogo">
                    <button className="btn btn-primary" type="button" onClick={handleRenombrarGenero} disabled={guardandoAutorGenero}>
                      Renombrar género
                    </button>
                    <button className="btn btn-danger" type="button" onClick={handleEliminarGeneroTabla} disabled={guardandoAutorGenero}>
                      Eliminar género
                    </button>
                  </div>
                </div>

              </div>
            </div>
          )}

          {seccionActiva === 'catalogo' && (
            <div className="seccion-catalogo-admin">
              <h2 className="titulo-seccion">Catalogo de libros</h2>

              <div className="catalogo-buscador">
                <span className="catalogo-icono">🔍</span>
                <input
                  type="search"
                  placeholder="Buscar por titulo, autor, genero, editorial o ISBN"
                  value={busquedaCatalogo}
                  onChange={(event) => setBusquedaCatalogo(event.target.value)}
                />
              </div>
              {cargandoCatalogo ? (
                <p>Cargando catálogo...</p>
              ) : (
                <div className="libros-grid">
                  {ordenarCatalogo(catalogoLibros, normalizarTexto(busquedaCatalogo)).map((libro) => (
                    <LibroCard
                      key={libro.idLibro}
                      libro={libro}
                      tipoAccion="catalogo"
                      acciones={[
                        {
                          label: 'Editorial',
                          tipo: 'primary',
                          icono: '✏️',
                          onClick: () => handleCambiarEditorialLibro(libro)
                        },
                        {
                          label: 'Renombrar libro',
                          tipo: 'primary',
                          icono: '📝',
                          onClick: () => handleRenombrarLibro(libro)
                        },
                        {
                          label: 'Agregar autor',
                          tipo: 'success',
                          icono: '➕',
                          onClick: () => handleAgregarAutoresLibro(libro)
                        },
                        {
                          label: 'Agregar genero',
                          tipo: 'success',
                          icono: '➕',
                          onClick: () => handleAgregarGenerosLibro(libro)
                        },
                        {
                          label: 'Quitar autor',
                          tipo: 'warning',
                          icono: '➖',
                          onClick: () => handleQuitarAutorLibro(libro)
                        },
                        {
                          label: 'Quitar genero',
                          tipo: 'warning',
                          icono: '➖',
                          onClick: () => handleQuitarGeneroLibro(libro)
                        },
                        {
                          label: 'Eliminar libro',
                          tipo: 'danger',
                          icono: '🗑️',
                          onClick: () => handleEliminarLibro(libro)
                        }
                      ]}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {seccionActiva === 'editoriales' && (
            <div className="seccion-editoriales-admin">
              <h2 className="titulo-seccion">Administrar editoriales</h2>

              <div className="grid-autores-generos">
                <form className="form-prestamo-admin" onSubmit={handleAgregarEditorialTabla}>
                  {panelMensajeActivo === 'agregar-editorial' && mensajeAutorGenero && <p className="mensaje-ok mensaje-catalogo">✅ {mensajeAutorGenero}</p>}
                  {panelMensajeActivo === 'agregar-editorial' && errorAutorGenero && <p className="mensaje-error mensaje-catalogo">⚠️ {errorAutorGenero}</p>}

                  <div className="campo-prestamo">
                    <label htmlFor="nuevaEditorial">Nueva editorial</label>
                    <input
                      id="nuevaEditorial"
                      type="text"
                      placeholder="Nombre de la editorial"
                      value={nuevaEditorial}
                      onFocus={() => activarPanelMensajes('agregar-editorial')}
                      onChange={(event) => {
                        activarPanelMensajes('agregar-editorial');
                        setNuevaEditorial(event.target.value);
                      }}
                      disabled={guardandoAutorGenero}
                      maxLength={150}
                    />
                  </div>
                  <button className="btn btn-primary" type="submit" disabled={guardandoAutorGenero}>
                    Agregar editorial
                  </button>

                  <div className="lista-catalogo-admin">
                    <h3>Editoriales existentes</h3>
                    <ul>
                      {editoriales.map((editorial) => (
                        <li key={editorial.idEditorial}>{`${editorial.idEditorial} - ${editorial.nombreEditorial}`}</li>
                      ))}
                    </ul>
                  </div>
                </form>

                <div className="form-prestamo-admin">
                  {panelMensajeActivo === 'admin-editorial' && mensajeAutorGenero && <p className="mensaje-ok mensaje-catalogo">✅ {mensajeAutorGenero}</p>}
                  {panelMensajeActivo === 'admin-editorial' && errorAutorGenero && <p className="mensaje-error mensaje-catalogo">⚠️ {errorAutorGenero}</p>}

                  <h3 className="subtitulo-catalogo">Renombrar editorial</h3>
                  <div className="campo-prestamo">
                    <label htmlFor="editorialSeleccionada">Editorial existente</label>
                    <select
                      id="editorialSeleccionada"
                      value={editorialSeleccionadaId}
                      onFocus={() => activarPanelMensajes('admin-editorial')}
                      onChange={(event) => {
                        activarPanelMensajes('admin-editorial');
                        setEditorialSeleccionadaId(event.target.value);
                      }}
                      disabled={guardandoAutorGenero}
                    >
                      <option value="">Selecciona editorial</option>
                      {editoriales.map((editorial) => (
                        <option key={editorial.idEditorial} value={editorial.idEditorial}>{`${editorial.idEditorial} - ${editorial.nombreEditorial}`}</option>
                      ))}
                    </select>
                  </div>

                  <div className="campo-prestamo">
                    <label htmlFor="nuevoNombreEditorial">Nuevo nombre</label>
                    <input
                      id="nuevoNombreEditorial"
                      type="text"
                      value={nuevoNombreEditorial}
                      onFocus={() => activarPanelMensajes('admin-editorial')}
                      onChange={(event) => {
                        activarPanelMensajes('admin-editorial');
                        setNuevoNombreEditorial(event.target.value);
                      }}
                      placeholder="Escribe el nuevo nombre"
                      disabled={guardandoAutorGenero}
                    />
                  </div>

                  <div className="acciones-admin-catalogo">
                    <button className="btn btn-primary" type="button" onClick={handleRenombrarEditorial} disabled={guardandoAutorGenero}>
                      Renombrar editorial
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PaginaAdmin;
