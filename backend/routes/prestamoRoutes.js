const express = require('express');
const prestamoController = require('../controllers/prestamoController');

const router = express.Router();

router.get('/mis-prestamos/:idUsuario', prestamoController.obtenerMisPrestamos);
router.get('/todos-prestamos', prestamoController.obtenerTodosPrestamos);
router.get('/historial', prestamoController.obtenerHistorial);
router.get('/opciones-prestamo', prestamoController.obtenerOpcionesPrestamo);
router.post('/crear-prestamo', prestamoController.crearPrestamo);
router.post('/devolver-libro', prestamoController.devolverLibro);
router.post('/eliminar-prestamo', prestamoController.eliminarPrestamo);

module.exports = router;
