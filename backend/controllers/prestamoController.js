const pool = require('../conexion');

const ejecutarConFallback = async (connection, consultas) => {
  let ultimoError = null;

  for (const consulta of consultas) {
    try {
      const [rows] = await connection.query(consulta.sql, consulta.params || []);
      return rows;
    } catch (error) {
      ultimoError = error;
    }
  }

  throw ultimoError;
};

// Obtener préstamos del usuario
exports.obtenerMisPrestamos = async (req, res) => {
  const { idUsuario } = req.params;
  
  try {
    const [resultado] = await pool.query('CALL sp_usuario_historial_prestamos_usuario(?)', [
      Number(idUsuario)
    ]);
    const prestamos = Array.isArray(resultado) && Array.isArray(resultado[0])
      ? resultado[0]
      : [];
    res.json(prestamos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener préstamos' });
  }
};

// Obtener todos los préstamos (Admin)
exports.obtenerTodosPrestamos = async (req, res) => {
  try {
    const prestamos = await ejecutarConFallback(pool, [
      {
        sql: 'SELECT * FROM vw_todos_prestamos ORDER BY fechaPrestamo DESC'
      },
      {
        sql: `SELECT p.idPrestamo,
                     u.nombreUsuario AS usuario,
                     l.nombreLibro AS libro,
                     a.codigoAcervo AS ejemplar,
                     p.fechaPrestamo,
                     p.fechaVencimiento,
                     p.fechaDevolucion,
                     p.estado
              FROM Prestamo p
              LEFT JOIN Usuario u ON u.idUsuario = p.idUsuario
              LEFT JOIN Acervo a ON a.idAcervo = p.idAcervo
              LEFT JOIN Libro l ON l.idLibro = a.idLibro
              ORDER BY p.fechaPrestamo DESC`
      },
    ]);

    res.json(prestamos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener préstamos' });
  }
};

// Opciones para registrar préstamo (Admin)
exports.obtenerOpcionesPrestamo = async (req, res) => {
  try {
    const [usuariosResult] = await pool.query('CALL sp_sistema_listar_usuarios()');
    const usuariosRaw = Array.isArray(usuariosResult) && Array.isArray(usuariosResult[0])
      ? usuariosResult[0]
      : [];

    const usuarios = usuariosRaw.map((item) => ({
      id: item.idUsuario,
      matricula: item.matricula || item.idUsuario,
      nombre: item.nombreUsuario,
      correo: item.correo
    }));

    const [tiposPrestamo] = await pool.query(
      `SELECT idTipoPrestamo AS id, nombrePrestamo AS nombre, diasDuracion AS dias
       FROM TipoPrestamo
       ORDER BY diasDuracion ASC`
    );

    const [acervosDisponibles] = await pool.query(
      `SELECT a.idAcervo AS idAcervo,
              a.codigoAcervo AS codigoAcervo,
              a.idTipoPrestamo AS idTipoPrestamo,
              tp.nombrePrestamo AS nombreTipoPrestamo,
              tp.diasDuracion AS diasTipoPrestamo,
              l.nombreLibro AS tituloLibro
       FROM Acervo a
       JOIN Libro l ON l.idLibro = a.idLibro
       JOIN TipoPrestamo tp ON tp.idTipoPrestamo = a.idTipoPrestamo
       WHERE a.estado = 'Disponible'
       ORDER BY l.nombreLibro, a.codigoAcervo`
    );

    res.json({
      usuarios,
      tiposPrestamo: Array.isArray(tiposPrestamo) ? tiposPrestamo : [],
      acervosDisponibles: Array.isArray(acervosDisponibles) ? acervosDisponibles : []
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener opciones de préstamo' });
  }
};

// Obtener historial de préstamos
exports.obtenerHistorial = async (req, res) => {
  try {
    const [historial] = await pool.query(
      'SELECT * FROM vw_historial_prestamos ORDER BY fechaPrestamo DESC'
    );
    res.json(historial);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener historial' });
  }
};

// Registrar nuevo préstamo
exports.crearPrestamo = async (req, res) => {
  const { idUsuario, codigoAcervo, idAdmin } = req.body;

  if (!idUsuario || !codigoAcervo || !idAdmin) {
    return res.status(400).json({ success: false, message: 'Faltan datos obligatorios del préstamo' });
  }

  try {
    await pool.query('CALL sp_acervo_prestar_libro(?, ?, ?)', [
      Number(idUsuario),
      String(codigoAcervo),
      Number(idAdmin)
    ]);

    res.json({ success: true, message: 'Préstamo registrado exitosamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'No se pudo registrar el préstamo'
    });
  }
};

// Devolver libro
exports.devolverLibro = async (req, res) => {
  const { codigoAcervo, fechaDevolucion } = req.body;

  if (!codigoAcervo) {
    return res.status(400).json({ success: false, message: 'El código de acervo es obligatorio' });
  }
  
  try {
    if (fechaDevolucion) {
      await pool.query('CALL sp_admin_devolver_prestamo_cualquier_fecha(?, ?)', [
        String(codigoAcervo),
        fechaDevolucion
      ]);
    } else {
      await pool.query('CALL sp_admin_devolver_prestamo_libro(?)', [
        String(codigoAcervo)
      ]);
    }
    
    res.json({ success: true, message: 'Libro devuelto exitosamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'No se pudo registrar la devolución'
    });
  }
};

// Eliminar préstamo (Admin)
exports.eliminarPrestamo = async (req, res) => {
  return res.status(403).json({
    success: false,
    message: 'No está permitido borrar el historial de préstamos'
  });
};
