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
    console.log('Procedimiento: sp_sistema_login_usuario');
    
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
    console.error('Error completo en login usuario:', error);
    console.error('Mensaje:', error.message);
    console.error('Código:', error.code);
    res.status(500).json({ success: false, message: `Error en el servidor: ${error.message}` });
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
    console.log('Procedimiento: sp_sistema_login_admin');
    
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
    console.error('Error completo en login admin:', error);
    console.error('Mensaje:', error.message);
    console.error('Código:', error.code);
    res.status(500).json({ success: false, message: `Error en el servidor: ${error.message}` });
  }
};
