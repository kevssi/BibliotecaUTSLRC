const pool = require('../conexion');

// Obtener multas del usuario
exports.obtenerMisMultas = async (req, res) => {
  const { idUsuario } = req.params;
  
  try {
    const [multas] = await pool.query(
      `SELECT m.idMulta,
              l.nombreLibro,
              p.fechaPrestamo,
              p.fechaVencimiento,
              p.fechaDevolucion,
              m.diasRetraso,
              m.monto,
              m.estado,
              m.fechaGenerada
       FROM Multa m
       JOIN Prestamo p ON m.idPrestamo = p.idPrestamo
       JOIN Acervo ac ON p.idAcervo = ac.idAcervo
       JOIN Libro l ON ac.idLibro = l.idLibro
       WHERE p.idUsuario = ?
       ORDER BY m.fechaGenerada DESC`,
      [idUsuario]
    );
    res.json(multas);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener multas' });
  }
};

// Obtener todas las multas (Admin)
exports.obtenerTodasMultas = async (req, res) => {
  try {
    const [multas] = await pool.query(
      'SELECT * FROM vw_multas_detalle ORDER BY fechaGenerada DESC'
    );
    res.json(multas);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener multas' });
  }
};

// Obtener usuarios con adeudos
exports.usuariosConAdeudos = async (req, res) => {
  try {
    const [usuarios] = await pool.query(
      'SELECT * FROM vw_usuarios_con_adeudos'
    );
    res.json(usuarios);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener usuarios con adeudos' });
  }
};

// Pagar multa
exports.pagarMulta = async (req, res) => {
  const { idMulta, idAdmin } = req.body;

  if (!idMulta || !idAdmin) {
    return res.status(400).json({
      success: false,
      message: 'idMulta e idAdmin son obligatorios'
    });
  }
  
  try {
    await pool.query('CALL sp_tesoreria_pagar_multa_individual(?, ?)', [
      Number(idMulta),
      Number(idAdmin)
    ]);
    
    res.json({ success: true, message: 'Multa pagada exitosamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'No se pudo registrar el pago de la multa'
    });
  }
};

// Cancelar (condonar) multa
exports.cancelarMulta = async (req, res) => {
  const { idMulta, idAdmin } = req.body;

  if (!idMulta || !idAdmin) {
    return res.status(400).json({
      success: false,
      message: 'idMulta e idAdmin son obligatorios'
    });
  }

  try {
    await pool.query('CALL sp_admin_condonar_multa(?, ?)', [
      Number(idMulta),
      Number(idAdmin)
    ]);

    res.json({ success: true, message: 'Multa cancelada correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'No se pudo cancelar la multa'
    });
  }
};
