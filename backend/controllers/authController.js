const pool = require('../conexion');

const extraerPrimerRegistro = (rows) => {
  if (!Array.isArray(rows)) return null;

  const primerResultSet = rows.find((bloque) => Array.isArray(bloque));
  if (!primerResultSet || primerResultSet.length === 0) return null;

  const registro = primerResultSet[0];
  if (!registro || typeof registro !== 'object' || Array.isArray(registro)) return null;

  return registro;
};

// Login Usuario
exports.loginUsuario = async (req, res) => {
  const { correo, contrasena } = req.body;

  const correoLimpio = String(correo || '').trim();
  const contrasenaLimpia = String(contrasena || '').trim();

  if (!correoLimpio || !contrasenaLimpia) {
    return res.status(400).json({ success: false, message: 'Correo y contraseña son obligatorios' });
  }

  try {
    console.log('Intento de login usuario:', correoLimpio);
    
    const [rows] = await pool.query(
      'CALL sp_sistema_login_usuario(?, ?)',
      [correoLimpio, contrasenaLimpia]
    );

    console.log('Resultado del SP completo:', JSON.stringify(rows));
    console.log('Primera fila:', rows[0]);
    
    const usuario = extraerPrimerRegistro(rows);

    if (usuario && usuario.idUsuario && usuario.correo) {
      console.log('Usuario encontrado:', usuario);
      
      res.json({
        success: true,
        usuario: {
          id: usuario.idUsuario,
          nombre: usuario.nombreUsuario,
          correo: usuario.correo,
          tipo: 'usuario'
        },
        token: Buffer.from(`${usuario.idUsuario}:usuario`).toString('base64')
      });
    } else {
      console.log('No se encontró usuario con esas credenciales');
      res.status(401).json({ success: false, message: 'Credenciales inválidas' });
    }
  } catch (error) {
    console.error('Error en login usuario:', error);
    res.status(500).json({ success: false, message: 'No se pudo iniciar sesión. Intenta nuevamente.' });
  }
};

// Login Admin
exports.loginAdmin = async (req, res) => {
  const { correo, contrasena } = req.body;

  const correoLimpio = String(correo || '').trim();
  const contrasenaLimpia = String(contrasena || '').trim();

  if (!correoLimpio || !contrasenaLimpia) {
    return res.status(400).json({ success: false, message: 'Correo y contraseña son obligatorios' });
  }

  try {
    console.log('Intento de login admin:', correoLimpio);
    
    const [rows] = await pool.query(
      'CALL sp_sistema_login_admin(?, ?)',
      [correoLimpio, contrasenaLimpia]
    );

    console.log('Resultado del SP completo:', JSON.stringify(rows));
    console.log('Primera fila:', rows[0]);
    
    const admin = extraerPrimerRegistro(rows);

    if (admin && admin.idAdmin && admin.correo) {
      console.log('Admin encontrado:', admin);
      
      res.json({
        success: true,
        usuario: {
          id: admin.idAdmin,
          nombre: admin.nombreAdmin,
          correo: admin.correo,
          tipo: 'admin'
        },
        token: Buffer.from(`${admin.idAdmin}:admin`).toString('base64')
      });
    } else {
      console.log('No se encontró admin con esas credenciales');
      res.status(401).json({ success: false, message: 'Credenciales inválidas' });
    }
  } catch (error) {
    console.error('Error en login admin:', error);
    res.status(500).json({ success: false, message: 'No se pudo iniciar sesión. Intenta nuevamente.' });
  }
};

exports.listarUsuarios = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT idUsuario, nombreUsuario, direccion, correo, telefono, comentarios
       FROM Usuario
       ORDER BY nombreUsuario ASC`
    );

    res.json({ success: true, usuarios: Array.isArray(rows) ? rows : [] });
  } catch (error) {
    console.error('Error al listar usuarios:', error);
    res.status(500).json({ success: false, message: 'No se pudo cargar la lista de usuarios' });
  }
};

exports.listarAdmins = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT idAdmin, nombreAdmin, correo
       FROM Admin
       ORDER BY nombreAdmin ASC`
    );

    res.json({ success: true, admins: Array.isArray(rows) ? rows : [] });
  } catch (error) {
    console.error('Error al listar admins:', error);
    res.status(500).json({ success: false, message: 'No se pudo cargar la lista de administradores' });
  }
};

exports.obtenerUsuarioPorId = async (req, res) => {
  const idUsuario = Number(req.params?.idUsuario);

  if (Number.isNaN(idUsuario) || idUsuario <= 0) {
    return res.status(400).json({ success: false, message: 'Usuario inválido' });
  }

  try {
    const [rows] = await pool.query(
      `SELECT idUsuario, nombreUsuario, direccion, correo, telefono, comentarios
       FROM Usuario
       WHERE idUsuario = ?
       LIMIT 1`,
      [idUsuario]
    );

    if (!Array.isArray(rows) || !rows.length) {
      return res.status(404).json({ success: false, message: 'Usuario no encontrado' });
    }

    res.json({ success: true, usuario: rows[0] });
  } catch (error) {
    console.error('Error al obtener usuario:', error);
    res.status(500).json({ success: false, message: 'No se pudo cargar el usuario' });
  }
};

exports.obtenerAdminPorId = async (req, res) => {
  const idAdmin = Number(req.params?.idAdmin);

  if (Number.isNaN(idAdmin) || idAdmin <= 0) {
    return res.status(400).json({ success: false, message: 'Administrador inválido' });
  }

  try {
    const [rows] = await pool.query(
      `SELECT idAdmin, nombreAdmin, correo
       FROM Admin
       WHERE idAdmin = ?
       LIMIT 1`,
      [idAdmin]
    );

    if (!Array.isArray(rows) || !rows.length) {
      return res.status(404).json({ success: false, message: 'Administrador no encontrado' });
    }

    res.json({ success: true, admin: rows[0] });
  } catch (error) {
    console.error('Error al obtener admin:', error);
    res.status(500).json({ success: false, message: 'No se pudo cargar el administrador' });
  }
};

exports.adminActualizarDatosUsuario = async (req, res) => {
  const idUsuario = Number(req.params?.idUsuario || req.body?.idUsuario);
  const nombreUsuario = String(req.body?.nombreUsuario || '').trim();
  const direccion = String(req.body?.direccion || '').trim();
  const telefono = String(req.body?.telefono || '').trim();
  const correo = String(req.body?.correo || '').trim();
  const comentarios = String(req.body?.comentarios || '').trim();

  if (Number.isNaN(idUsuario) || idUsuario <= 0) {
    return res.status(400).json({ success: false, message: 'Usuario inválido' });
  }

  if (!nombreUsuario || !direccion || !correo) {
    return res.status(400).json({ success: false, message: 'Nombre, dirección y correo son obligatorios' });
  }

  try {
    await pool.query(
      'CALL sp_admin_actualizar_datos_usuario(?, ?, ?, ?, ?, ?)',
      [idUsuario, nombreUsuario, direccion, telefono, correo, comentarios]
    );

    res.json({ success: true, message: 'Datos del usuario actualizados correctamente' });
  } catch (error) {
    console.error('Error al actualizar datos de usuario (admin):', error);
    res.status(500).json({ success: false, message: 'No se pudieron actualizar los datos del usuario' });
  }
};

exports.adminCambiarContrasenaUsuario = async (req, res) => {
  const idUsuario = Number(req.params?.idUsuario || req.body?.idUsuario);
  const contrasenaNueva = String(req.body?.contrasenaNueva || '').trim();

  if (Number.isNaN(idUsuario) || idUsuario <= 0) {
    return res.status(400).json({ success: false, message: 'Usuario inválido' });
  }

  if (!contrasenaNueva) {
    return res.status(400).json({ success: false, message: 'Contraseña nueva obligatoria' });
  }

  try {
    await pool.query(
      'CALL sp_admin_cambiar_contrasena_de_usuario(?, ?)',
      [idUsuario, contrasenaNueva]
    );

    res.json({ success: true, message: 'Contraseña actualizada correctamente' });
  } catch (error) {
    console.error('Error al cambiar contraseña de usuario (admin):', error);
    res.status(500).json({ success: false, message: 'No se pudo cambiar la contraseña del usuario' });
  }
};

exports.adminCambiarContrasenaAdmin = async (req, res) => {
  const idAdmin = Number(req.params?.idAdmin || req.body?.idAdmin);
  const contrasenaNueva = String(req.body?.contrasenaNueva || '').trim();

  if (Number.isNaN(idAdmin) || idAdmin <= 0) {
    return res.status(400).json({ success: false, message: 'Administrador inválido' });
  }

  if (!contrasenaNueva) {
    return res.status(400).json({ success: false, message: 'Contraseña nueva obligatoria' });
  }

  try {
    const [resultado] = await pool.query(
      `UPDATE Admin
       SET contrasena = ?
       WHERE idAdmin = ?`,
      [contrasenaNueva, idAdmin]
    );

    if (!resultado?.affectedRows) {
      return res.status(404).json({ success: false, message: 'Administrador no encontrado' });
    }

    res.json({ success: true, message: 'Contraseña del administrador actualizada correctamente' });
  } catch (error) {
    console.error('Error al cambiar contraseña de admin (admin):', error);
    res.status(500).json({ success: false, message: 'No se pudo cambiar la contraseña del administrador' });
  }
};

exports.usuarioActualizarMisDatos = async (req, res) => {
  const idUsuario = Number(req.params?.idUsuario || req.body?.idUsuario);
  const contrasena = String(req.body?.contrasena || '').trim();
  const direccion = String(req.body?.direccion || '').trim();
  const telefono = String(req.body?.telefono || '').trim();
  const correo = String(req.body?.correo || '').trim();

  if (Number.isNaN(idUsuario) || idUsuario <= 0) {
    return res.status(400).json({ success: false, message: 'Usuario inválido' });
  }

  if (!contrasena || !direccion || !correo) {
    return res.status(400).json({ success: false, message: 'Contraseña, dirección y correo son obligatorios' });
  }

  try {
    await pool.query(
      'CALL sp_usuario_actualizar_datos_usuario(?, ?, ?, ?, ?)',
      [idUsuario, contrasena, direccion, telefono, correo]
    );

    res.json({ success: true, message: 'Tus datos se actualizaron correctamente' });
  } catch (error) {
    console.error('Error al actualizar datos de usuario:', error);
    res.status(500).json({ success: false, message: 'No se pudieron actualizar tus datos' });
  }
};

exports.usuarioCambiarMiContrasena = async (req, res) => {
  const idUsuario = Number(req.params?.idUsuario || req.body?.idUsuario);
  const contrasenaActual = String(req.body?.contrasenaActual || '').trim();
  const contrasenaNueva = String(req.body?.contrasenaNueva || '').trim();

  if (Number.isNaN(idUsuario) || idUsuario <= 0) {
    return res.status(400).json({ success: false, message: 'Usuario inválido' });
  }

  if (!contrasenaActual || !contrasenaNueva) {
    return res.status(400).json({ success: false, message: 'Contraseña actual y nueva son obligatorias' });
  }

  try {
    await pool.query(
      'CALL sp_usuario_cambiar_contrasena_usuario(?, ?, ?)',
      [idUsuario, contrasenaActual, contrasenaNueva]
    );

    res.json({ success: true, message: 'Tu contraseña se actualizó correctamente' });
  } catch (error) {
    console.error('Error al cambiar contraseña de usuario:', error);
    res.status(500).json({ success: false, message: 'No se pudo cambiar tu contraseña' });
  }
};

exports.adminCambiarMiContrasena = async (req, res) => {
  const idAdmin = Number(req.params?.idAdmin || req.body?.idAdmin);
  const contrasenaActual = String(req.body?.contrasenaActual || '').trim();
  const contrasenaNueva = String(req.body?.contrasenaNueva || '').trim();

  if (Number.isNaN(idAdmin) || idAdmin <= 0) {
    return res.status(400).json({ success: false, message: 'Administrador inválido' });
  }

  if (!contrasenaActual || !contrasenaNueva) {
    return res.status(400).json({ success: false, message: 'Contraseña actual y nueva son obligatorias' });
  }

  try {
    const [resultado] = await pool.query(
      `UPDATE Admin
       SET contrasena = ?
       WHERE idAdmin = ? AND contrasena = ?`,
      [contrasenaNueva, idAdmin, contrasenaActual]
    );

    if (!resultado?.affectedRows) {
      return res.status(400).json({ success: false, message: 'La contraseña actual no coincide o el administrador no existe' });
    }

    res.json({ success: true, message: 'Tu contraseña se actualizó correctamente' });
  } catch (error) {
    console.error('Error al cambiar mi contraseña de admin:', error);
    res.status(500).json({ success: false, message: 'No se pudo actualizar tu contraseña' });
  }
};
