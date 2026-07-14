const express = require('express');
const libroController = require('../controllers/libroController');

const router = express.Router();

router.get('/editoriales', libroController.obtenerEditoriales);
router.get('/autores', libroController.obtenerAutores);
router.get('/generos', libroController.obtenerGeneros);
router.post('/editoriales', libroController.agregarEditorialTabla);
router.post('/autores', libroController.agregarAutorTabla);
router.post('/generos', libroController.agregarGeneroTabla);
router.get('/libros', libroController.obtenerLibros);
router.post('/libros', libroController.crearLibro);
router.get('/libros/:id/ejemplares', libroController.obtenerEjemplaresLibro);
router.post('/libros/:id/ejemplares', libroController.agregarEjemplarLibroExistente);
router.get('/ejemplares', libroController.listarTodosLosEjemplaresFisicos);
router.get('/ejemplares/:idAcervo', libroController.verUnEjemplarFisico);
router.put('/ejemplares/:idAcervo', libroController.modificarEjemplarFisico);
router.put('/acervos/:idAcervo/comentario', libroController.agregarComentarioAcervo);
router.put('/libros/:id/nombre', libroController.renombrarLibro);
router.post('/libros/:id/editorial', libroController.actualizarEditorialLibro);
router.post('/libros/:id/autores', libroController.agregarAutoresLibro);
router.post('/libros/:id/generos', libroController.agregarGenerosLibro);
router.post('/libros/:id/quitar-autor', libroController.quitarAutorLibro);
router.post('/libros/:id/quitar-genero', libroController.quitarGeneroLibro);
router.put('/autores/:id/nombre', libroController.renombrarAutor);
router.put('/generos/:id/nombre', libroController.renombrarGenero);
router.put('/editoriales/:id/nombre', libroController.renombrarEditorial);
router.delete('/autores/:id', libroController.eliminarAutor);
router.delete('/generos/:id', libroController.eliminarGenero);
router.delete('/libros/:id', libroController.eliminarLibro);
router.get('/libros/mas-prestados', libroController.librosMasPrestados);
router.get('/libros/:id/disponibilidad', libroController.obtenerDisponibilidad);

module.exports = router;
