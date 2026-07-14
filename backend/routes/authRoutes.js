const express = require('express');
const authController = require('../controllers/authController');

const router = express.Router();

router.post('/login-usuario', authController.loginUsuario);
router.post('/login-admin', authController.loginAdmin);
router.get('/usuarios', authController.listarUsuarios);
router.get('/admins', authController.listarAdmins);
router.get('/usuarios/:idUsuario', authController.obtenerUsuarioPorId);
router.get('/admins/:idAdmin', authController.obtenerAdminPorId);
router.put('/usuarios/:idUsuario/datos', authController.adminActualizarDatosUsuario);
router.put('/usuarios/:idUsuario/contrasena', authController.adminCambiarContrasenaUsuario);
router.put('/admins/:idAdmin/contrasena', authController.adminCambiarContrasenaAdmin);
router.put('/mis-datos/:idUsuario', authController.usuarioActualizarMisDatos);
router.put('/mis-datos/:idUsuario/contrasena', authController.usuarioCambiarMiContrasena);
router.put('/mis-datos-admin/:idAdmin/contrasena', authController.adminCambiarMiContrasena);

module.exports = router;
