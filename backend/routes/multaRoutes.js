const express = require('express');
const multaController = require('../controllers/multaController');

const router = express.Router();

router.get('/mis-multas/:idUsuario', multaController.obtenerMisMultas);
router.get('/todas-multas', multaController.obtenerTodasMultas);
router.get('/usuarios-adeudos', multaController.usuariosConAdeudos);
router.post('/pagar-multa', multaController.pagarMulta);
router.post('/cancelar-multa', multaController.cancelarMulta);

module.exports = router;
